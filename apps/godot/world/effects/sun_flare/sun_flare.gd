## Lens flare drawn over the screen while the visitor looks towards the sun: a glow and a starburst on the sun and
## a chain of aperture-shaped ghosts mirrored through the middle of the screen. It fades out when a building,
## the visitor or the horizon hides the sun.
class_name SunFlare
extends CanvasLayer

## Light whose direction places the sun on the screen.
@export var sun: DirectionalLight3D
## Overall strength of the flare.
@export_range(0.0, 2.0, 0.01) var intensity: float = 1.0
## How fast the flare appears and disappears, in full fades per second.
@export_range(0.5, 20.0, 0.1) var fade_speed: float = 6.0
## Distance of the ray that checks whether something stands between the camera and the sun.
@export_range(10.0, 2000.0, 1.0, "suffix:m") var occlusion_distance: float = 600.0
## Physics layers that hide the sun.
@export_flags_3d_physics var occlusion_mask: int = 1

const _SCREEN_MARGIN: float = 0.15
const _HORIZON_FADE: float = 0.12

var _visibility: float = 0.0
var _occluded: bool = true

@onready var _overlay: ColorRect = $Overlay
@onready var _material: ShaderMaterial = _overlay.material as ShaderMaterial


func _ready() -> void:
	_overlay.visible = false


func _physics_process(_delta: float) -> void:
	var camera: Camera3D = get_viewport().get_camera_3d()
	if camera == null or sun == null:
		_occluded = true
		return
	var origin: Vector3 = camera.global_position
	var query := PhysicsRayQueryParameters3D.create(origin, origin + _sun_direction() * occlusion_distance,
		occlusion_mask, _bodies_holding(camera))
	_occluded = not camera.get_world_3d().direct_space_state.intersect_ray(query).is_empty()


func _process(delta: float) -> void:
	_visibility = move_toward(_visibility, _target_visibility(), fade_speed * delta)
	_overlay.visible = _visibility > 0.001
	if _overlay.visible:
		_material.set_shader_parameter("visibility", _visibility * intensity)


func _target_visibility() -> float:
	var camera: Camera3D = get_viewport().get_camera_3d()
	if camera == null or sun == null or not sun.visible or sun.light_energy <= 0.0 or _occluded:
		return 0.0
	var to_sun: Vector3 = _sun_direction()
	var far_point: Vector3 = camera.global_position + to_sun * occlusion_distance
	if to_sun.y <= 0.0 or camera.is_position_behind(far_point):
		return 0.0
	var size: Vector2 = get_viewport().get_visible_rect().size
	var uv: Vector2 = camera.unproject_position(far_point) / size
	_material.set_shader_parameter("sun_position", uv)
	_material.set_shader_parameter("aspect", size.x / size.y)
	var outside: float = maxf(maxf(-uv.x, uv.x - 1.0), maxf(-uv.y, uv.y - 1.0))
	var on_screen: float = 1.0 - clampf(outside / _SCREEN_MARGIN, 0.0, 1.0)
	return on_screen * smoothstep(0.0, _HORIZON_FADE, to_sun.y)


func _sun_direction() -> Vector3:
	return sun.global_transform.basis.z.normalized()


func _bodies_holding(camera: Camera3D) -> Array[RID]:
	var bodies: Array[RID] = []
	var node: Node = camera
	while node != null:
		if node is CollisionObject3D:
			bodies.append((node as CollisionObject3D).get_rid())
		node = node.get_parent()
	return bodies
