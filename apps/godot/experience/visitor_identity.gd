## Anonymous visitor identifier: a random UUID v4 persisted in [BrowserStorage].
## It never encodes personal data and is the only identifier shared with the backend.
class_name VisitorIdentity
extends RefCounted

const STORAGE_KEY: String = "riwi_visitor_uuid"
const _UUID_V4_PATTERN: String = "^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$"

var _uuid: String
var _is_new: bool

## The UUID v4 in lowercase canonical form.
var uuid: String:
	get:
		return _uuid

## [code]true[/code] when the UUID was generated during this load instead of being read from storage.
var is_new: bool:
	get:
		return _is_new


func _init(uuid_value: String, is_new_value: bool) -> void:
	_uuid = uuid_value
	_is_new = is_new_value


## Returns the stored identity when it holds a valid UUID v4, otherwise generates and stores a new one.
static func load_or_create(storage: BrowserStorage) -> VisitorIdentity:
	var stored: String = storage.get_item(STORAGE_KEY).to_lower()
	if is_valid_uuid(stored):
		return VisitorIdentity.new(stored, false)
	var generated: String = _generate_uuid_v4()
	storage.set_item(STORAGE_KEY, generated)
	return VisitorIdentity.new(generated, true)


## Returns [code]true[/code] when [param value] is a lowercase UUID v4 in canonical form.
static func is_valid_uuid(value: String) -> bool:
	var pattern: RegEx = RegEx.create_from_string(_UUID_V4_PATTERN)
	return pattern.search(value) != null


static func _generate_uuid_v4() -> String:
	var bytes: PackedByteArray = Crypto.new().generate_random_bytes(16)
	bytes[6] = (bytes[6] & 0x0f) | 0x40
	bytes[8] = (bytes[8] & 0x3f) | 0x80
	var hex: String = bytes.hex_encode()
	return "%s-%s-%s-%s-%s" % [
		hex.substr(0, 8), hex.substr(8, 4), hex.substr(12, 4), hex.substr(16, 4), hex.substr(20, 12)
	]
