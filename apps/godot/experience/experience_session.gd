## Orchestrates the visitor session: identity, local persistence and backend sync of the visitor progress.
##
## At startup it restores the newest progress between [BrowserStorage] and the backend, then samples the
## visitor periodically. Losing the connection never interrupts the experience: progress keeps being
## stored locally and the latest snapshot is resent once the backend is reachable again.
class_name ExperienceSession
extends Node

## Emitted when the starting position has been resolved. [param source] is "server", "local" or "none".
signal progress_restored(progress: VisitorProgress, source: String)
## Emitted after a new snapshot of the visitor has been stored locally.
signal progress_captured(progress: VisitorProgress)
## Emitted when the backend connection status changes.
signal connection_status_changed(new_status: BackendConnection.Status)

const _NO_ROOM: String = ""
const _FALLBACK_VERSION: String = "0.0.0"

## Visitor whose position and rotation are tracked and restored.
@export var visitor: Visitor
## Seconds between progress samples.
@export_range(0.5, 30.0, 0.5, "suffix:s") var capture_interval: float = 2.0
## Seconds to wait for the backend answer before starting from the local progress.
@export_range(0.5, 10.0, 0.5, "suffix:s") var restore_timeout: float = 2.5
## Minimum distance in meters for a move to be saved.
@export_range(0.0, 5.0, 0.01, "suffix:m") var distance_tolerance: float = 0.05
## Minimum yaw or camera pitch change in radians for a turn to be saved.
@export_range(0.0, 1.0, 0.001, "suffix:rad") var rotation_tolerance: float = 0.01

var _identity: VisitorIdentity
var _store: ProgressStore
var _connection: BackendConnection
var _experience_version: String = _FALLBACK_VERSION
var _local_progress: VisitorProgress = null
var _last_captured: VisitorProgress = null
var _restore_resolved: bool = false
var _last_saved_at: float = 0.0

## UUID of the current visitor.
var visitor_uuid: String:
	get:
		return _identity.uuid

## Current backend connection status.
var connection_status: BackendConnection.Status:
	get:
		return _connection.status

## Unix time of the last local save, or zero when nothing was saved yet.
var last_saved_at: float:
	get:
		return _last_saved_at

## Room reported in the progress snapshots; empty while no room exists.
var current_room: String:
	get:
		return _NO_ROOM


func _ready() -> void:
	var storage: BrowserStorage = BrowserStorage.new()
	_store = ProgressStore.new(storage)
	_identity = VisitorIdentity.load_or_create(storage)
	if _identity.is_new:
		_store.clear()
	_local_progress = _store.load_progress()
	_experience_version = str(ProjectSettings.get_setting("application/config/version", _FALLBACK_VERSION))
	print("[Experience] visitor uuid=%s (%s)" % [_identity.uuid, "new" if _identity.is_new else "returning"])
	_connection = BackendConnection.new()
	_connection.name = "BackendConnection"
	_connection.status_changed.connect(_on_connection_status_changed)
	_connection.message_received.connect(_on_message_received)
	add_child(_connection)
	var backend_url: String = EnvironmentConfig.load_file().get_value(EnvironmentConfig.BACKEND_URL_KEY)
	if backend_url.is_empty():
		print("[Experience] no backend url configured, using local storage only")
		_resolve_restore(_local_progress, "local")
		return
	print("[Experience] connecting to %s" % backend_url)
	visitor.process_mode = Node.PROCESS_MODE_DISABLED
	_connection.open(backend_url)
	get_tree().create_timer(restore_timeout).timeout.connect(_on_restore_timeout)


func _on_restore_timeout() -> void:
	if _restore_resolved:
		return
	print("[Experience] backend did not answer in time, starting from local progress")
	_resolve_restore(_local_progress, "local")


func _on_connection_status_changed(new_status: BackendConnection.Status) -> void:
	print("[Backend] status=%s" % BackendConnection.Status.keys()[new_status])
	if new_status == BackendConnection.Status.CONNECTED:
		_connection.send_message({
			"type": "hello",
			"uuid": _identity.uuid,
			"experience_version": _experience_version,
		})
	connection_status_changed.emit(new_status)


func _on_message_received(message: Dictionary) -> void:
	match message.get("type"):
		"session":
			_handle_session(message)
		"progress_ack":
			print("[Backend] progress acknowledged stored=%s" % message.get("stored"))
		"error":
			push_warning("[Backend] rejected message: %s (%s)" % [message.get("message"), message.get("code")])


func _handle_session(message: Dictionary) -> void:
	if _restore_resolved:
		_send_progress(_last_captured)
		return
	var raw_progress: Variant = message.get("progress")
	var server_progress: VisitorProgress = null
	if raw_progress is Dictionary:
		server_progress = VisitorProgress.from_dictionary(raw_progress)
	if server_progress != null and (_local_progress == null or server_progress.last_activity_at > _local_progress.last_activity_at):
		_store.save_progress(server_progress)
		_resolve_restore(server_progress, "server")
	else:
		_resolve_restore(_local_progress, "local")


func _resolve_restore(progress: VisitorProgress, source: String) -> void:
	_restore_resolved = true
	visitor.process_mode = Node.PROCESS_MODE_INHERIT
	if progress == null:
		source = "none"
	else:
		visitor.place_at(progress.position, progress.rotation_r, progress.camera_pitch_r)
		_last_captured = progress
		print("[Experience] restored from %s position=%s rotation_r=%.3f camera_pitch_r=%.3f" % [
			source, progress.position, progress.rotation_r, progress.camera_pitch_r
		])
		if source == "local":
			_send_progress(progress)
	_start_capture_timer()
	progress_restored.emit(progress, source)


func _start_capture_timer() -> void:
	var timer: Timer = Timer.new()
	timer.name = "CaptureTimer"
	timer.wait_time = capture_interval
	timer.timeout.connect(_capture)
	add_child(timer)
	timer.start()


func _capture() -> void:
	var snapshot: VisitorProgress = VisitorProgress.new(
		visitor.global_position,
		wrapf(visitor.rotation.y, -PI, PI),
		visitor.camera_pitch,
		_NO_ROOM,
		Time.get_unix_time_from_system(),
		_experience_version
	)
	if _last_captured != null and not snapshot.differs_from(_last_captured, distance_tolerance, rotation_tolerance):
		return
	_last_captured = snapshot
	_store.save_progress(snapshot)
	_last_saved_at = snapshot.last_activity_at
	print("[Experience] progress saved position=%s rotation_r=%.3f camera_pitch_r=%.3f room='%s'" % [
		snapshot.position, snapshot.rotation_r, snapshot.camera_pitch_r, snapshot.current_room
	])
	_send_progress(snapshot)
	progress_captured.emit(snapshot)


func _send_progress(progress: VisitorProgress) -> void:
	if progress == null:
		return
	var message: Dictionary = progress.to_dictionary()
	message["type"] = "progress"
	message["uuid"] = _identity.uuid
	_connection.send_message(message)
