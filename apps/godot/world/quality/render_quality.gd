## Chooses how much work the renderer is given on the current device and applies it to the world.
##
## The sky shader reads the time and the sun direction, so its radiance map is redrawn every frame, and the glow and
## the lens flare add full-screen passes. Some mobile GPUs lose the WebGL context under that load, or crash while they
## compile the sky shader. Touch devices therefore start in [constant Tier.MEDIUM]. After a context loss the page stores
## [constant LOW_QUALITY_KEY] and the next load uses [constant Tier.LOW], which drops the sky shader altogether. The tier
## can also be forced with the [code]quality[/code] query parameter of the page URL ([code]low[/code],
## [code]medium[/code] or [code]high[/code]).
class_name RenderQuality
extends RefCounted

## Rendering profiles, from the richest to the lightest.
enum Tier { HIGH, MEDIUM, LOW }

## Storage key that the page sets to [code]"1"[/code] after a WebGL context loss.
const LOW_QUALITY_KEY: String = "riwi_low_quality"

const _QUALITY_QUERY: String = "new URLSearchParams(window.location.search).get('quality') || ''"
const _FLAT_SKY_COLOR: Color = Color(0.62, 0.78, 0.95)
const _FLAT_AMBIENT_COLOR: Color = Color(0.56, 0.62, 0.72)
const _FLAT_AMBIENT_ENERGY: float = 0.9
const _FLAT_SUN_ENERGY: float = 1.4

## Profile chosen for this device.
var tier: Tier


func _init(storage: BrowserStorage) -> void:
	tier = _detect(storage)


## Lightens [param world] for the chosen [member tier]. The richest tier changes nothing. The lightest tier
## replaces [param sky] with a flat sky colour and keeps [param sun] as the only light.
func apply(world: Node3D, sky: Sky3D, sun: DirectionalLight3D, flare: SunFlare) -> void:
	if tier == Tier.HIGH:
		return
	flare.visible = false
	flare.set_physics_process(false)
	if tier == Tier.LOW:
		_replace_sky(world, sky, sun)
		return
	var environment: Environment = sky.environment
	environment.glow_enabled = false
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	environment.sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL
	environment.sky.radiance_size = Sky.RADIANCE_SIZE_32


func _replace_sky(world: Node3D, sky: Sky3D, sun: DirectionalLight3D) -> void:
	var environment: Environment = Environment.new()
	environment.background_mode = Environment.BG_COLOR
	environment.background_color = _FLAT_SKY_COLOR
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = _FLAT_AMBIENT_COLOR
	environment.ambient_light_energy = _FLAT_AMBIENT_ENERGY
	environment.tonemap_mode = Environment.TONE_MAPPER_AGX
	var flat_sky: WorldEnvironment = WorldEnvironment.new()
	flat_sky.environment = environment
	sun.reparent(world)
	sun.light_energy = _FLAT_SUN_ENERGY
	sun.shadow_enabled = false
	world.remove_child(sky)
	sky.queue_free()
	world.add_child(flat_sky)


func _detect(storage: BrowserStorage) -> Tier:
	match _forced_name():
		"high":
			return Tier.HIGH
		"medium":
			return Tier.MEDIUM
		"low":
			return Tier.LOW
	if storage.get_item(LOW_QUALITY_KEY) == "1":
		return Tier.LOW
	if OS.has_feature("web") and DisplayServer.is_touchscreen_available():
		return Tier.MEDIUM
	return Tier.HIGH


func _forced_name() -> String:
	if not OS.has_feature("web"):
		return ""
	return str(JavaScriptBridge.eval(_QUALITY_QUERY, true)).to_lower()
