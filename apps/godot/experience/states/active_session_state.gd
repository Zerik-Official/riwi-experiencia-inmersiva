## Runs the experience: places the visitor at the chosen start, then samples the visitor periodically,
## stores every change locally and sends it to the backend.
## While the backend is unreachable progress is only stored locally; the latest snapshot is resent when
## the backend answers a new [code]hello[/code].
class_name ActiveSessionState
extends State

const STATE_NAME: StringName = &"active"

## Emitted after a new snapshot of the visitor has been stored locally.
signal progress_captured(progress: VisitorProgress)

var _context: SessionContext
var _visitor_uuid: String
var _capture_interval: float
var _distance_tolerance: float
var _angle_tolerance: float
var _timer: Timer = null
var _last_captured: VisitorProgress = null
var _last_saved_at: float = 0.0

## Unix time of the last local save, or zero when nothing was saved yet.
var last_saved_at: float:
	get:
		return _last_saved_at


func _init(
	context: SessionContext,
	visitor_uuid: String,
	capture_interval: float,
	distance_tolerance: float,
	angle_tolerance: float
) -> void:
	name = STATE_NAME
	_context = context
	_visitor_uuid = visitor_uuid
	_capture_interval = capture_interval
	_distance_tolerance = distance_tolerance
	_angle_tolerance = angle_tolerance


func enter() -> void:
	var visitor: Visitor = _context.visitor
	var start: VisitorProgress = _context.start_progress
	visitor.process_mode = Node.PROCESS_MODE_INHERIT
	if start != null:
		visitor.place_at(start.position, start.rotation_r, start.camera_pitch_r)
		_last_captured = start
		print("[Experience] restored from %s position=%s rotation_r=%.3f camera_pitch_r=%.3f" % [
			_context.candidate_source, start.position, start.rotation_r, start.camera_pitch_r
		])
		_send_progress(start)
	_context.connection.message_received.connect(_on_message_received)
	if _timer == null:
		_timer = Timer.new()
		_timer.name = "CaptureTimer"
		_timer.wait_time = _capture_interval
		_timer.timeout.connect(_capture)
		add_child(_timer)
	_timer.start()
	if start == null:
		_capture()


func exit() -> void:
	_timer.stop()
	if _context.connection.message_received.is_connected(_on_message_received):
		_context.connection.message_received.disconnect(_on_message_received)


func _on_message_received(message: Dictionary) -> void:
	if message.get("type") == "session":
		_send_progress(_last_captured)


func _capture() -> void:
	var visitor: Visitor = _context.visitor
	var snapshot: VisitorProgress = VisitorProgress.new(
		visitor.global_position,
		wrapf(visitor.rotation.y, -PI, PI),
		visitor.camera_pitch,
		VisitorProgress.NO_ROOM,
		Time.get_unix_time_from_system(),
		_context.experience_version
	)
	if _last_captured != null and not snapshot.differs_from(_last_captured, _distance_tolerance, _angle_tolerance):
		return
	_last_captured = snapshot
	_context.progress_store.save_progress(snapshot)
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
	message["uuid"] = _visitor_uuid
	_context.connection.send_message(message)
