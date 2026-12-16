## Orchestrates the visitor session: identity, local persistence, the backend connection and the startup flow.
##
## The flow runs as a [StateMachine]: resolve the newest saved progress, let the visitor resume or restart,
## then track the visitor. Losing the connection never interrupts the experience: progress keeps being stored
## locally and the latest snapshot is resent once the backend is reachable again.
class_name ExperienceSession
extends Node

## Emitted after a new snapshot of the visitor has been stored locally.
signal progress_captured(progress: VisitorProgress)
## Emitted when the backend connection status changes.
signal connection_status_changed(new_status: BackendConnection.Status)

const _FALLBACK_VERSION: String = "0.0.0"

## Visitor whose position and view are tracked and restored.
@export var visitor: Visitor
## Prompt used to wait for the saved progress and to ask whether to resume it.
@export var resume_prompt: ResumePrompt
## Seconds between progress samples.
@export_range(0.5, 30.0, 0.5, "suffix:s") var capture_interval: float = 2.0
## Seconds to wait for the backend answer before using the local progress.
@export_range(0.5, 10.0, 0.5, "suffix:s") var restore_timeout: float = 2.5
## Minimum distance in meters for a move to be saved.
@export_range(0.0, 5.0, 0.01, "suffix:m") var distance_tolerance: float = 0.05
## Minimum yaw or camera pitch change in radians for a turn to be saved.
@export_range(0.0, 1.0, 0.001, "suffix:rad") var rotation_tolerance: float = 0.01

var _identity: VisitorIdentity
var _experience_version: String = _FALLBACK_VERSION
var _connection: BackendConnection
var _active_state: ActiveSessionState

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
		return _active_state.last_saved_at

## Room reported in the progress snapshots; empty while no room exists.
var current_room: String:
	get:
		return VisitorProgress.NO_ROOM


func _ready() -> void:
	var storage: BrowserStorage = BrowserStorage.new()
	var store: ProgressStore = ProgressStore.new(storage)
	_identity = VisitorIdentity.load_or_create(storage)
	if _identity.is_new:
		store.clear()
	_experience_version = str(ProjectSettings.get_setting("application/config/version", _FALLBACK_VERSION))
	print("[Experience] visitor uuid=%s (%s)" % [_identity.uuid, "new" if _identity.is_new else "returning"])

	_connection = BackendConnection.new()
	_connection.name = "BackendConnection"
	_connection.status_changed.connect(_on_connection_status_changed)
	_connection.message_received.connect(_on_message_received)
	add_child(_connection)

	var context: SessionContext = SessionContext.new(visitor, _connection, store, _experience_version, store.load_progress())
	_active_state = ActiveSessionState.new(context, _identity.uuid, capture_interval, distance_tolerance, rotation_tolerance)
	_active_state.progress_captured.connect(progress_captured.emit)
	var machine: StateMachine = StateMachine.new()
	machine.name = "StartupFlow"
	add_child(machine)
	machine.add_state(ResolvingProgressState.new(context, resume_prompt, restore_timeout))
	machine.add_state(ChoosingProgressState.new(context, resume_prompt))
	machine.add_state(_active_state)

	var backend_url: String = EnvironmentConfig.resolve_backend_url()
	if backend_url.is_empty():
		print("[Experience] no backend url configured, using local storage only")
	else:
		print("[Experience] connecting to %s" % backend_url)
	_connection.open(backend_url)
	machine.start(ResolvingProgressState.STATE_NAME)


## Skips the wait of a scheduled reconnection and tries to reach the backend right away.
func retry_connection() -> void:
	_connection.retry_now()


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
		"progress_ack":
			print("[Backend] progress acknowledged stored=%s" % message.get("stored"))
		"error":
			push_warning("[Backend] rejected message: %s (%s)" % [message.get("message"), message.get("code")])
