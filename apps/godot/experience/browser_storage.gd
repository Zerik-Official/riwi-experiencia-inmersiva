## Text key-value storage backed by the browser [code]localStorage[/code] on web exports.
## Other platforms keep the same keys in a [ConfigFile] under [code]user://[/code] so the flow can be tested from the editor.
class_name BrowserStorage
extends RefCounted

const _FALLBACK_PATH: String = "user://local_storage.cfg"
const _SECTION: String = "local_storage"

var _is_web: bool = OS.has_feature("web")
var _local_storage: JavaScriptObject = null


func _init() -> void:
	if _is_web:
		_local_storage = JavaScriptBridge.get_interface("localStorage")


## Returns the text stored under [param key], or an empty string when it is missing.
func get_item(key: String) -> String:
	if _is_web:
		if _local_storage == null:
			return ""
		var value: Variant = _local_storage.getItem(key)
		return "" if value == null else str(value)
	return str(_load_fallback().get_value(_SECTION, key, ""))


## Stores [param value] under [param key], replacing any previous value.
func set_item(key: String, value: String) -> void:
	if _is_web:
		if _local_storage != null:
			_local_storage.setItem(key, value)
		return
	var config: ConfigFile = _load_fallback()
	config.set_value(_SECTION, key, value)
	config.save(_FALLBACK_PATH)


## Removes [param key] and its value.
func remove_item(key: String) -> void:
	if _is_web:
		if _local_storage != null:
			_local_storage.removeItem(key)
		return
	var config: ConfigFile = _load_fallback()
	if config.has_section_key(_SECTION, key):
		config.erase_section_key(_SECTION, key)
		config.save(_FALLBACK_PATH)


func _load_fallback() -> ConfigFile:
	var config: ConfigFile = ConfigFile.new()
	config.load(_FALLBACK_PATH)
	return config
