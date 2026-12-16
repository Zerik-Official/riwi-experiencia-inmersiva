## Persists the latest [VisitorProgress] in [BrowserStorage] so it survives page reloads without a backend.
class_name ProgressStore
extends RefCounted

const STORAGE_KEY: String = "riwi_visitor_progress"

var _storage: BrowserStorage


func _init(storage: BrowserStorage) -> void:
	_storage = storage


## Returns the stored progress, or [code]null[/code] when none exists or it is corrupted.
func load_progress() -> VisitorProgress:
	var raw: String = _storage.get_item(STORAGE_KEY)
	if raw.is_empty():
		return null
	var parsed: Variant = JSON.parse_string(raw)
	if parsed is Dictionary:
		return VisitorProgress.from_dictionary(parsed)
	return null


## Replaces the stored progress with [param progress].
func save_progress(progress: VisitorProgress) -> void:
	_storage.set_item(STORAGE_KEY, JSON.stringify(progress.to_dictionary()))


## Deletes the stored progress.
func clear() -> void:
	_storage.remove_item(STORAGE_KEY)
