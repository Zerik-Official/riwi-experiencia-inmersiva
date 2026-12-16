## Base class of the states owned by a [StateMachine].
## A state never switches states directly: it emits [signal transition_requested] and the machine performs the switch.
class_name State
extends Node

## Emitted to ask the owning machine to switch to the state named [param next_state].
signal transition_requested(next_state: StringName)


## Called when the machine switches to this state.
func enter() -> void:
	pass


## Called when the machine leaves this state.
func exit() -> void:
	pass
