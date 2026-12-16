## Immutable snapshot of where a visitor is and where the camera points.
## Serialises to the flat field names used by the backend contract (position_x, rotation_r, camera_pitch_r, ...).
class_name VisitorProgress
extends RefCounted

## Room identifier used while the visitor is not inside any room.
const NO_ROOM: String = ""

const _REQUIRED_NUMERIC_KEYS: PackedStringArray = [
	"position_x", "position_y", "position_z", "rotation_r", "last_activity_at"
]

var _position: Vector3
var _rotation_r: float
var _camera_pitch_r: float
var _current_room: String
var _last_activity_at: float
var _experience_version: String

## Global position of the visitor.
var position: Vector3:
	get:
		return _position

## Yaw of the visitor body in radians.
var rotation_r: float:
	get:
		return _rotation_r

## Up/down angle of the camera in radians; positive looks up.
var camera_pitch_r: float:
	get:
		return _camera_pitch_r

## Identifier of the room the visitor is in, empty when there is none.
var current_room: String:
	get:
		return _current_room

## Unix time in seconds at which the snapshot was taken.
var last_activity_at: float:
	get:
		return _last_activity_at

## Version of the experience that produced the snapshot.
var experience_version: String:
	get:
		return _experience_version


func _init(
	position_value: Vector3,
	rotation_value: float,
	pitch_value: float,
	room_value: String,
	last_activity_value: float,
	version_value: String
) -> void:
	_position = position_value
	_rotation_r = rotation_value
	_camera_pitch_r = pitch_value
	_current_room = room_value
	_last_activity_at = last_activity_value
	_experience_version = version_value


## Builds a snapshot from a flat dictionary, or returns [code]null[/code] when a field is missing, mistyped or not finite.
## [code]camera_pitch_r[/code] is optional and defaults to zero so progress stored before it existed still loads.
static func from_dictionary(data: Dictionary) -> VisitorProgress:
	for key: String in _REQUIRED_NUMERIC_KEYS:
		if not _is_finite_number(data.get(key)):
			return null
	var pitch: Variant = data.get("camera_pitch_r", 0.0)
	var room: Variant = data.get("current_room", "")
	var version: Variant = data.get("experience_version", "")
	if not _is_finite_number(pitch) or not room is String or not version is String:
		return null
	return VisitorProgress.new(
		Vector3(float(data["position_x"]), float(data["position_y"]), float(data["position_z"])),
		float(data["rotation_r"]),
		float(pitch),
		room,
		float(data["last_activity_at"]),
		version
	)


## Returns the flat dictionary form used by local storage and by the backend messages.
func to_dictionary() -> Dictionary:
	return {
		"position_x": _position.x,
		"position_y": _position.y,
		"position_z": _position.z,
		"rotation_r": _rotation_r,
		"camera_pitch_r": _camera_pitch_r,
		"current_room": _current_room,
		"last_activity_at": _last_activity_at,
		"experience_version": _experience_version,
	}


## Returns [code]true[/code] when [param other] differs by more than the given distance or angle tolerance.
func differs_from(other: VisitorProgress, distance_tolerance: float, angle_tolerance: float) -> bool:
	return (
		_position.distance_to(other.position) > distance_tolerance
		or absf(angle_difference(_rotation_r, other.rotation_r)) > angle_tolerance
		or absf(_camera_pitch_r - other.camera_pitch_r) > angle_tolerance
		or _current_room != other.current_room
	)


static func _is_finite_number(value: Variant) -> bool:
	return (value is float or value is int) and is_finite(float(value))
