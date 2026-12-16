## Small non-blocking notice shown while the backend is unreachable, with a button to retry right away.
class_name ConnectionIndicator
extends CanvasLayer

## Emitted when the visitor asks to reconnect without waiting for the next scheduled attempt.
signal retry_requested

@onready var _retry_button: Button = $Panel/Margin/Row/RetryButton


func _ready() -> void:
	visible = false
	_retry_button.pressed.connect(retry_requested.emit)


## Follows the connection status of [param session]. The notice appears when a retry becomes pending and stays
## until the connection is established again.
func bind(session: ExperienceSession) -> void:
	session.connection_status_changed.connect(_on_connection_status_changed)
	retry_requested.connect(session.retry_connection)


func _on_connection_status_changed(new_status: BackendConnection.Status) -> void:
	var is_retrying: bool = new_status == BackendConnection.Status.RETRYING
	var is_reconnecting: bool = visible and new_status == BackendConnection.Status.CONNECTING
	visible = is_retrying or is_reconnecting
