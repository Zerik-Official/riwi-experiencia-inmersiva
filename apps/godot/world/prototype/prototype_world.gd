## Prototype level used to validate visitor movement, touch controls and lighting before the campus models.
extends Node3D

@onready var _visitor: Visitor = $Visitor
@onready var _touch_controls: TouchControls = $TouchControls


func _ready() -> void:
	_touch_controls.look_dragged.connect(_visitor.apply_touch_look)
