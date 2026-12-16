## WebSocket client that keeps a connection to the backend alive.
## When the connection drops it retries with exponential backoff and never raises the failure to the visitor.
class_name BackendConnection
extends Node

enum Status {
	## No backend URL was configured; the connection is never attempted.
	DISABLED,
	CONNECTING,
	CONNECTED,
	## The connection is down and a new attempt is scheduled.
	RETRYING,
}

## Emitted whenever [member status] changes.
signal status_changed(new_status: Status)
## Emitted for every JSON object received from the backend.
signal message_received(message: Dictionary)

const _INITIAL_RETRY_DELAY: float = 1.0
const _MAX_RETRY_DELAY: float = 15.0
const _CONNECT_TIMEOUT: float = 5.0

var _url: String = ""
var _peer: WebSocketPeer = null
var _status: Status = Status.DISABLED
var _retry_delay: float = _INITIAL_RETRY_DELAY
var _retry_countdown: float = 0.0
var _connecting_elapsed: float = 0.0

## Current connection status.
var status: Status:
	get:
		return _status


func _process(delta: float) -> void:
	if _peer == null:
		_tick_retry(delta)
		return
	_peer.poll()
	match _peer.get_ready_state():
		WebSocketPeer.STATE_CONNECTING:
			_check_connect_timeout(delta)
		WebSocketPeer.STATE_OPEN:
			_mark_open()
			_read_packets()
		WebSocketPeer.STATE_CLOSED:
			_handle_closed()


func _exit_tree() -> void:
	if _peer != null:
		_peer.close()


## Starts connecting to [param url]. An empty URL leaves the connection [constant Status.DISABLED].
func open(url: String) -> void:
	_url = url
	if _url.is_empty():
		_set_status(Status.DISABLED)
		return
	_begin_connect()


## Skips the wait of a scheduled retry and reconnects right away. Does nothing unless a retry is pending.
func retry_now() -> void:
	if _status == Status.RETRYING:
		_retry_countdown = 0.0


## Sends [param message] as JSON. Returns [code]false[/code] when the connection is not open, so the caller can resend later.
func send_message(message: Dictionary) -> bool:
	if _status != Status.CONNECTED:
		return false
	return _peer.send_text(JSON.stringify(message)) == OK


func _begin_connect() -> void:
	_connecting_elapsed = 0.0
	_peer = WebSocketPeer.new()
	_set_status(Status.CONNECTING)
	if _peer.connect_to_url(_url) != OK:
		_schedule_retry()


func _check_connect_timeout(delta: float) -> void:
	_connecting_elapsed += delta
	if _connecting_elapsed < _CONNECT_TIMEOUT:
		return
	print("[Backend] connection attempt timed out")
	_peer.close()
	_schedule_retry()


func _mark_open() -> void:
	if _status == Status.CONNECTED:
		return
	_retry_delay = _INITIAL_RETRY_DELAY
	_set_status(Status.CONNECTED)


func _read_packets() -> void:
	while _peer != null and _peer.get_available_packet_count() > 0:
		var parsed: Variant = JSON.parse_string(_peer.get_packet().get_string_from_utf8())
		if parsed is Dictionary:
			message_received.emit(parsed)


func _handle_closed() -> void:
	print("[Backend] connection closed (code %d)" % _peer.get_close_code())
	_schedule_retry()


func _schedule_retry() -> void:
	_peer = null
	_retry_countdown = _retry_delay
	_retry_delay = minf(_retry_delay * 2.0, _MAX_RETRY_DELAY)
	_set_status(Status.RETRYING)


func _tick_retry(delta: float) -> void:
	if _status != Status.RETRYING:
		return
	_retry_countdown -= delta
	if _retry_countdown <= 0.0:
		_begin_connect()


func _set_status(new_status: Status) -> void:
	if new_status == _status:
		return
	_status = new_status
	status_changed.emit(new_status)
