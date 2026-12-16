"""Publish the heavy files of a Godot Web export to Cloudflare R2.

Cloudflare Pages rejects any file above 25 MiB, and the engine binary and the
game package exceed it. This tool keeps the light files of the export for
Pages and moves the heavy ones to an R2 bucket under content-hashed names, so
an unchanged file is never uploaded twice and a changed one never overwrites a
URL that browsers have cached.

Commands:
    prepare  Split an export, write the Pages redirects and a release manifest.
    upload   Upload the objects that are missing from the bucket, then the manifest.
    prune    Delete objects that no recent release references.

The bucket layout under the prefix (``game`` by default) is:
    objects/<sha256>.<ext>              immutable heavy files
    releases/<channel>/<stamp>-<sha>.json   one manifest per deployment
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sys
from dataclasses import asdict, dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

HEAVY_CONTENT_TYPES: dict[str, str] = {
    ".wasm": "application/wasm",
    ".pck": "application/octet-stream",
}
PAGES_FILE_LIMIT_BYTES = 25 * 1024 * 1024
PAGES_FILE_MARGIN_BYTES = 1024 * 1024
IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable"
HASH_CHUNK_BYTES = 1024 * 1024
DELETE_BATCH_SIZE = 1000


@dataclass(frozen=True)
class HeavyObject:
    """A heavy export file that is served from the bucket instead of Pages.

    Attributes:
        path: Path of the file inside the export, as the engine requests it.
        key: Object key in the bucket.
        sha256: Hex digest of the file contents.
        bytes: Size of the file in bytes.
        content_type: Media type stored with the object.
        source: Location of the file on disk, used only while uploading.
    """

    path: str
    key: str
    sha256: str
    bytes: int
    content_type: str
    source: str


def sha256_of(file_path: Path) -> str:
    """Return the hex SHA-256 digest of a file, read in chunks."""
    digest = hashlib.sha256()
    with file_path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(HASH_CHUNK_BYTES), b""):
            digest.update(chunk)
    return digest.hexdigest()


def is_heavy(file_path: Path) -> bool:
    """Tell whether a file must be served from the bucket instead of Pages."""
    if file_path.suffix in HEAVY_CONTENT_TYPES:
        return True
    return file_path.stat().st_size > PAGES_FILE_LIMIT_BYTES - PAGES_FILE_MARGIN_BYTES


def prepare(
    export_dir: Path,
    site_dir: Path,
    redirects_file: Path,
    cdn_base_url: str,
    prefix: str,
    channel: str,
    git_sha: str,
    manifest_path: Path,
) -> dict[str, Any]:
    """Split a Godot Web export into Pages files and bucket objects.

    Light files are copied to ``site_dir``, which is emptied first. A file is
    heavy when its extension is ``.wasm`` or ``.pck``, or when it is too close to
    the Pages limit to stay there. For every heavy file a redirect to its hashed CDN URL is written to ``redirects_file``,
    so the engine keeps requesting ``index.wasm`` and ``index.pck`` from the
    same origin and the browser follows the redirect to the CDN.

    Returns:
        The release manifest, which is also written to ``manifest_path``.

    Raises:
        FileNotFoundError: If the export has no ``index.html``.
    """
    if not (export_dir / "index.html").is_file():
        raise FileNotFoundError(f"{export_dir} has no index.html")

    if site_dir.exists():
        shutil.rmtree(site_dir)
    site_dir.mkdir(parents=True)

    objects: list[HeavyObject] = []
    for file_path in sorted(p for p in export_dir.rglob("*") if p.is_file()):
        relative = file_path.relative_to(export_dir)
        if is_heavy(file_path):
            digest = sha256_of(file_path)
            suffix = file_path.suffix
            objects.append(
                HeavyObject(
                    path=relative.as_posix(),
                    key=f"{prefix}/objects/{digest}{suffix}",
                    sha256=digest,
                    bytes=file_path.stat().st_size,
                    content_type=HEAVY_CONTENT_TYPES.get(suffix, "application/octet-stream"),
                    source=str(file_path),
                )
            )
            continue
        target = site_dir / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(file_path, target)

    base = cdn_base_url.rstrip("/")
    redirects = [f"/godot/{item.path} {base}/{item.key} 302" for item in objects]
    redirects_file.parent.mkdir(parents=True, exist_ok=True)
    redirects_file.write_text("\n".join(redirects) + "\n", encoding="utf-8", newline="\n")

    manifest = {
        "git_sha": git_sha,
        "channel": channel,
        "built_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "cdn_base_url": base,
        "objects": [asdict(item) for item in objects],
    }
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")
    return manifest


def create_client(endpoint_url: str) -> Any:
    """Create an S3 client for R2 from the ``R2_*`` environment variables.

    Checksums are only calculated when an operation requires them, because R2
    does not accept the additional checksums that recent SDKs send by default.
    """
    import boto3
    from botocore.config import Config

    return boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
        config=Config(
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
        ),
    )


def object_exists(client: Any, bucket: str, key: str) -> bool:
    """Tell whether an object exists in the bucket."""
    from botocore.exceptions import ClientError

    try:
        client.head_object(Bucket=bucket, Key=key)
    except ClientError as error:
        if error.response["Error"]["Code"] in {"404", "NoSuchKey", "NotFound"}:
            return False
        raise
    return True


def upload(client: Any, bucket: str, prefix: str, manifest_path: Path) -> dict[str, int]:
    """Upload the objects of a manifest that the bucket does not have yet.

    The release manifest is uploaded last, so a release is never listed before
    all of its objects exist.

    Returns:
        Counts of ``uploaded`` and ``skipped`` objects and the uploaded bytes.
    """
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    uploaded = skipped = uploaded_bytes = 0
    for item in manifest["objects"]:
        if object_exists(client, bucket, item["key"]):
            skipped += 1
            continue
        client.upload_file(
            item["source"],
            bucket,
            item["key"],
            ExtraArgs={
                "ContentType": item["content_type"],
                "CacheControl": IMMUTABLE_CACHE_CONTROL,
            },
        )
        uploaded += 1
        uploaded_bytes += item["bytes"]

    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    release_key = f"{prefix}/releases/{manifest['channel']}/{stamp}-{manifest['git_sha'][:12]}.json"
    public_manifest = {**manifest, "objects": [{**o, "source": ""} for o in manifest["objects"]]}
    client.put_object(
        Bucket=bucket,
        Key=release_key,
        Body=json.dumps(public_manifest, indent=2).encode("utf-8"),
        ContentType="application/json",
        CacheControl="no-store",
    )
    return {"uploaded": uploaded, "skipped": skipped, "uploaded_bytes": uploaded_bytes}


def list_keys(client: Any, bucket: str, prefix: str) -> list[dict[str, Any]]:
    """List every object under a prefix, following pagination."""
    items: list[dict[str, Any]] = []
    paginator = client.get_paginator("list_objects_v2")
    for page in paginator.paginate(Bucket=bucket, Prefix=prefix):
        items.extend(page.get("Contents", []))
    return items


def delete_keys(client: Any, bucket: str, keys: list[str]) -> None:
    """Delete objects in batches."""
    for start in range(0, len(keys), DELETE_BATCH_SIZE):
        batch = keys[start : start + DELETE_BATCH_SIZE]
        client.delete_objects(
            Bucket=bucket,
            Delete={"Objects": [{"Key": key} for key in batch], "Quiet": True},
        )


def prune(
    client: Any,
    bucket: str,
    prefix: str,
    keep: int,
    min_age_days: int,
    now: datetime | None = None,
    dry_run: bool = False,
) -> dict[str, list[str]]:
    """Delete bucket objects that no recent release needs.

    The newest ``keep`` releases of every channel are retained, and so is every
    object they reference. Channels are independent, so a burst of deployments
    on one branch cannot remove what another branch still serves. Objects
    younger than ``min_age_days`` are never deleted, which protects browsers
    that still run an older page and uploads that are in progress.

    Returns:
        The keys that were (or, in a dry run, would be) deleted, by kind.
    """
    now = now or datetime.now(timezone.utc)
    cutoff = now - timedelta(days=min_age_days)
    releases = list_keys(client, bucket, f"{prefix}/releases/")

    by_channel: dict[str, list[str]] = {}
    for item in releases:
        channel = item["Key"].split("/")[2]
        by_channel.setdefault(channel, []).append(item["Key"])

    retained_releases: set[str] = set()
    for keys in by_channel.values():
        retained_releases.update(sorted(keys, reverse=True)[:keep])
    if not retained_releases:
        return {"releases": [], "objects": []}

    referenced: set[str] = set()
    for key in retained_releases:
        body = client.get_object(Bucket=bucket, Key=key)["Body"].read()
        referenced.update(entry["key"] for entry in json.loads(body)["objects"])

    old_releases = [
        item["Key"]
        for item in releases
        if item["Key"] not in retained_releases and item["LastModified"] < cutoff
    ]
    stale_objects = [
        item["Key"]
        for item in list_keys(client, bucket, f"{prefix}/objects/")
        if item["Key"] not in referenced and item["LastModified"] < cutoff
    ]
    if not dry_run:
        delete_keys(client, bucket, old_releases)
        delete_keys(client, bucket, stale_objects)
    return {"releases": old_releases, "objects": stale_objects}


def build_parser() -> argparse.ArgumentParser:
    """Build the command line parser."""
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    commands = parser.add_subparsers(dest="command", required=True)

    prepare_parser = commands.add_parser("prepare", help="split an export and write the manifest")
    prepare_parser.add_argument("--export-dir", type=Path, required=True)
    prepare_parser.add_argument("--site-dir", type=Path, required=True)
    prepare_parser.add_argument("--redirects-file", type=Path, required=True)
    prepare_parser.add_argument("--cdn-base-url", required=True)
    prepare_parser.add_argument("--prefix", default="game")
    prepare_parser.add_argument("--channel", required=True)
    prepare_parser.add_argument("--git-sha", required=True)
    prepare_parser.add_argument("--manifest", type=Path, required=True)

    for name, help_text in (("upload", "upload missing objects"), ("prune", "delete unreferenced objects")):
        sub = commands.add_parser(name, help=help_text)
        sub.add_argument("--bucket", required=True)
        sub.add_argument("--endpoint-url", required=True)
        sub.add_argument("--prefix", default="game")
        if name == "upload":
            sub.add_argument("--manifest", type=Path, required=True)
        else:
            sub.add_argument("--keep", type=int, default=5)
            sub.add_argument("--min-age-days", type=int, default=7)
            sub.add_argument("--dry-run", action="store_true")
    return parser


def main(argv: list[str] | None = None) -> int:
    """Run the command line interface and return the process exit code."""
    args = build_parser().parse_args(argv)
    if args.command == "prepare":
        manifest = prepare(
            args.export_dir,
            args.site_dir,
            args.redirects_file,
            args.cdn_base_url,
            args.prefix,
            args.channel,
            args.git_sha,
            args.manifest,
        )
        total = sum(item["bytes"] for item in manifest["objects"])
        print(f"prepared {len(manifest['objects'])} heavy objects ({total} bytes)")
    elif args.command == "upload":
        result = upload(create_client(args.endpoint_url), args.bucket, args.prefix, args.manifest)
        print(json.dumps(result))
    else:
        result = prune(
            create_client(args.endpoint_url),
            args.bucket,
            args.prefix,
            args.keep,
            args.min_age_days,
            dry_run=args.dry_run,
        )
        label = "would delete" if args.dry_run else "deleted"
        print(f"{label} {len(result['objects'])} objects and {len(result['releases'])} releases")
    return 0


if __name__ == "__main__":
    sys.exit(main())
