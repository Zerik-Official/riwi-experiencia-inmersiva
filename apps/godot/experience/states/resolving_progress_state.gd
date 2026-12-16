## Freezes the visitor and waits for the backend to report the stored progress, then picks the newest progress
## between the backend and local storage as the candidate to resume.
## Without a configured backend, or when it does not answer in time, the local progress is used.
class_name ResolvingProgressState
extends State

const STATE_NAME: StringName = &"resolving"

var _context: SessionContext
var _prompt: ResumePrompt
var _timeout_seconds: float
var _timer: SceneTreeTimer = null


func _init(context: SessionContext, prompt: ResumePrompt, timeout_seconds: float) -> void:
	name = STATE_NAME
	_context = context
	_prompt = prompt
	_timeout_seconds = timeout_seconds


func enter() -> void:
	_context.visitor.process_mode = Node.PROCESS_MODE_DISABLED
	if _context.connection.status == BackendConnection.Status.DISABLED:
		_finish(null)
		return
	_prompt.show_loading()
	_context.connection.message_received.connect(_on_message_received)
	_timer = get_tree().create_timer(_timeout_seconds)
	_timer.timeout.connect(_on_timeout)


func exit() -> void:
	if _context.connection.message_received.is_connected(_on_message_received):
		_context.connection.message_received.disconnect(_on_message_received)
	if _timer != null and _timer.timeout.is_connected(_on_timeout):
		_timer.timeout.disconnect(_on_timeout)
	_timer = null


func _on_message_received(message: Dictionary) -> void:
	if message.get("type") != "session":
		return
	var raw_progress: Variant = message.get("progress")
	var server_progress: VisitorProgress = null
	if raw_progress is Dictionary:
		server_progress = VisitorProgress.from_dictionary(raw_progress)
	_finish(server_progress)


func _on_timeout() -> void:
	print("[Experience] backend did not answer in time, using local progress")
	_finish(null)


func _finish(server_progress: VisitorProgress) -> void:
	var local_progress: VisitorProgress = _context.local_progress
	if server_progress != null and (local_progress == null or server_progress.last_activity_at > local_progress.last_activity_at):
		_context.candidate_progress = server_progress
		_context.candidate_source = "server"
	elif local_progress != null:
		_context.candidate_progress = local_progress
		_context.candidate_source = "local"
	else:
		_context.candidate_progress = null
		_context.candidate_source = "none"
	transition_requested.emit(ChoosingProgressState.STATE_NAME)
