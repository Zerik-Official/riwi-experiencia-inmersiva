## Developer overlay toggled with the [code]toggle_debug[/code] action (F1).
## Shows FPS, the visitor position and rotation, the UUID and the backend sync status.
class_name DebugOverlay
extends CanvasLayer

@onready var _label: Label = $Panel/Margin/Label

var _visitor: Visitor
var _session: ExperienceSession


func _ready() -> void:
	visible = false
	set_process(false)


func _unhandled_input(event: InputEvent) -> void:
	if not event.is_action_pressed(&"toggle_debug"):
		return
	visible = not visible
	set_process(visible)
	get_viewport().set_input_as_handled()
	if visible:
		_refresh()


func _process(_delta: float) -> void:
	_refresh()


## Connects the overlay to the visitor and the session it reports on.
func bind(visitor: Visitor, session: ExperienceSession) -> void:
	_visitor = visitor
	_session = session


func _refresh() -> void:
	if _visitor == null or _session == null:
		return
	var position: Vector3 = _visitor.global_position
	var yaw: float = wrapf(_visitor.rotation.y, -PI, PI)
	var room: String = _session.current_room if not _session.current_room.is_empty() else "—"
	_label.text = "\n".join([
		"FPS: %d" % Engine.get_frames_per_second(),
		"Posición: (%.2f, %.2f, %.2f)" % [position.x, position.y, position.z],
		"Rotación: %.1f° (%.3f rad)" % [rad_to_deg(yaw), yaw],
		"Cámara (inclinación): %.1f° (%.3f rad)" % [rad_to_deg(_visitor.camera_pitch), _visitor.camera_pitch],
		"Sala: %s" % room,
		"UUID: %s" % _session.visitor_uuid,
		"Conexión: %s" % _status_label(_session.connection_status),
		"Último guardado: %s" % _last_saved_label(),
	])


func _last_saved_label() -> String:
	if _session.last_saved_at <= 0.0:
		return "nunca"
	return "hace %.1f s" % (Time.get_unix_time_from_system() - _session.last_saved_at)


func _status_label(status: BackendConnection.Status) -> String:
	match status:
		BackendConnection.Status.CONNECTING:
			return "Conectando…"
		BackendConnection.Status.CONNECTED:
			return "Conectado"
		BackendConnection.Status.RETRYING:
			return "Reconectando…"
		_:
			return "Sin backend"
