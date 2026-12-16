## Runs one [State] at a time and switches between the states registered with [method add_state].
## States are looked up by their node name.
class_name StateMachine
extends Node

## Emitted after the machine has switched to the state named [param state_name], before its [method State.enter].
signal state_changed(state_name: StringName)

var _states: Dictionary[StringName, State] = {}
var _current: State = null

## Name of the running state, or an empty name before [method start].
var current_state_name: StringName:
	get:
		return &"" if _current == null else _current.name


## Registers [param state] as a child and listens to its transition requests.
func add_state(state: State) -> void:
	_states[state.name] = state
	state.transition_requested.connect(transition_to)
	add_child(state)


## Enters the state named [param initial_state].
func start(initial_state: StringName) -> void:
	transition_to(initial_state)


## Leaves the running state and enters the state named [param next_state].
func transition_to(next_state: StringName) -> void:
	var next: State = _states.get(next_state)
	if next == null:
		push_error("Unknown state '%s'" % next_state)
		return
	if _current != null:
		_current.exit()
	_current = next
	state_changed.emit(next_state)
	next.enter()
