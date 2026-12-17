## Chooses how much work the renderer is given on the current device and applies it to the world.
##
## The sky shader reads the time and the sun direction, so its radiance map is redrawn every frame, and the glow and
## the lens flare add full-screen passes. Mobile GPUs lose the WebGL context under that load. Touch devices therefore
## start in [constant Tier.MEDIUM]. After a context loss the page stores [constant LOW_QUALITY_KEY] and the next load
## uses [constant Tier.LOW]. The tier can also be forced with the [code]quality[/code] query parameter of the page URL
## ([code]low[/code], [code]medium[/code] or [code]high[/code]).
class_name RenderQuality
extends RefCounted

## Rendering profiles, from the richest to the lightest.
enum Tier { HIGH, MEDIUM, LOW }

## Storage key that the page sets to [code]"1"[/code] after a WebGL context loss.
const LOW_QUALITY_KEY: String = "riwi_low_quality"

const _QUALITY_QUERY: String = "new URLSearchParams(window.location.search).get('quality') || ''"

## Profile chosen for this device.
var tier: Tier


func _init(storage: BrowserStorage) -> void:
	tier = _detect(storage)


## Lightens the world for the chosen [member tier]. The richest tier changes nothing.
func apply(sky: Sky3D, sun: DirectionalLight3D, flare: SunFlare) -> void:
	if tier == Tier.HIGH:
		return
	var environment: Environment = sky.environment
	environment.glow_enabled = false
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	environment.sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL
	environment.sky.radiance_size = Sky.RADIANCE_SIZE_32
	flare.visible = false
	flare.set_physics_process(false)
	if tier == Tier.LOW:
		sky.clouds_enabled = false
		sun.shadow_enabled = false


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
