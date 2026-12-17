## Full-screen touch area that turns drags starting inside its active region into camera look input.
## Touches that begin outside the region or inside a blocked rectangle (joystick, buttons) are ignored.
class_name TouchLookArea
extends Control

## Emitted with the drag delta of the look finger in screen pixels.
signal look_dragged(drag: Vector2)

var _active_region: Rect2 = Rect2()
var _blocked_regions: Array[Rect2] = []
var _touch_index: int = -1
var _last_position: Vector2 = Vector2.ZERO


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE


## Sets the screen rectangle where a look drag may start.
func set_active_region(region: Rect2) -> void:
	_active_region = region


## Sets screen rectangles, such as on-screen buttons, where a look drag must not start.
func set_blocked_regions(regions: Array[Rect2]) -> void:
	_blocked_regions = regions


func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		var touch: InputEventScreenTouch = event
		if touch.pressed and _touch_index == -1 and _can_start_at(touch.position):
			_touch_index = touch.index
			_last_position = touch.position
		elif not touch.pressed and touch.index == _touch_index:
			_touch_index = -1
	elif event is InputEventScreenDrag:
		var drag: InputEventScreenDrag = event
		if drag.index == _touch_index:
			look_dragged.emit(_screen_delta(drag.position))


## Delta of the tracked finger since its last event, in screen pixels.
## The web platform computes [member InputEventScreenDrag.relative] against the previous position of whichever finger
## came first in the browser event, not of the same finger. With the joystick and the look finger moving together the
## relative then points from one finger to the other and the camera jumps, so the delta is tracked here per finger.
func _screen_delta(point: Vector2) -> Vector2:
	var delta: Vector2 = point - _last_position
	_last_position = point
	return get_viewport().get_final_transform().basis_xform(delta)


func _can_start_at(point: Vector2) -> bool:
	if not _active_region.has_point(point):
		return false
	return _blocked_regions.all(func(blocked: Rect2) -> bool: return not blocked.has_point(point))
