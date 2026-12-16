## Key-value settings read from a [code].env[/code] file.
## A missing file or key is not an error: every lookup falls back to the provided default.
class_name EnvironmentConfig
extends RefCounted

const DEFAULT_PATH: String = "res://.env"
const BACKEND_URL_KEY: String = "RIWI_BACKEND_URL"

var _values: Dictionary[String, String] = {}


## Parses the file at [param path]. Returns an empty config when the file does not exist.
static func load_file(path: String = DEFAULT_PATH) -> EnvironmentConfig:
	var config: EnvironmentConfig = EnvironmentConfig.new()
	if not FileAccess.file_exists(path):
		return config
	var file: FileAccess = FileAccess.open(path, FileAccess.READ)
	if file == null:
		return config
	while not file.eof_reached():
		config._parse_line(file.get_line())
	return config


## Returns the value of [param key], or [param fallback] when it is not defined.
func get_value(key: String, fallback: String = "") -> String:
	return _values.get(key, fallback)


func _parse_line(line: String) -> void:
	var trimmed: String = line.strip_edges()
	if trimmed.is_empty() or trimmed.begins_with("#"):
		return
	var separator: int = trimmed.find("=")
	if separator <= 0:
		return
	var key: String = trimmed.substr(0, separator).strip_edges()
	var value: String = trimmed.substr(separator + 1).strip_edges().trim_prefix("\"").trim_suffix("\"")
	_values[key] = value
