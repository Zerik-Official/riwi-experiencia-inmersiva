## Main level: the streets around the RIWI Barranquilla campus with the visitor, touch controls and progress sync.
extends Node3D

@onready var _visitor: Visitor = $Visitor
@onready var _touch_controls: TouchControls = $TouchControls
@onready var _session: ExperienceSession = $ExperienceSession
@onready var _debug_overlay: DebugOverlay = $DebugOverlay
@onready var _connection_indicator: ConnectionIndicator = $ConnectionIndicator


func _ready() -> void:
	_touch_controls.look_dragged.connect(_visitor.apply_touch_look)
	_debug_overlay.bind(_visitor, _session)
	_connection_indicator.bind(_session)
