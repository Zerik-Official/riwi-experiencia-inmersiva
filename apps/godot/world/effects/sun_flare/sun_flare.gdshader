// Screen-space lens flare: glow and starburst on the sun, and polygonal ghosts along the line from the sun
// through the middle of the screen, as a camera aperture draws them.
shader_type canvas_item;
render_mode blend_add, unshaded;

uniform vec2 sun_position = vec2(0.5);
uniform float aspect = 1.7778;
uniform float visibility = 0.0;
uniform int aperture_sides = 6;
uniform float aperture_rotation = 0.35;

float aperture(vec2 p, float radius) {
	float sector = TAU / float(aperture_sides);
	float angle = atan(p.y, p.x) + aperture_rotation;
	return cos(floor(0.5 + angle / sector) * sector - angle) * length(p) - radius;
}

vec3 ghost(vec2 uv, vec2 centre, float radius, vec3 tint) {
	float d = aperture((uv - centre) * vec2(aspect, 1.0), radius);
	float fill = 1.0 - smoothstep(-radius * 0.25, 0.0, d);
	float rim = 1.0 - smoothstep(0.0, radius * 0.12, abs(d));
	return tint * (fill * 0.22 + rim * 0.18);
}

void fragment() {
	vec2 to_centre = vec2(0.5) - sun_position;
	vec2 p = (UV - sun_position) * vec2(aspect, 1.0);
	float r = length(p);
	float angle = atan(p.y, p.x);
	vec3 colour = vec3(1.0, 0.86, 0.62) * (exp(-r * 8.0) * 0.45 + exp(-r * 45.0) * 0.7);
	colour += vec3(1.0, 0.92, 0.78) * pow(abs(cos(angle * 3.0)), 80.0) * exp(-r * 5.0) * 0.35;
	colour += vec3(0.62, 0.76, 1.0) * exp(-abs(p.y) * 140.0) * exp(-abs(p.x) * 2.5) * 0.2;
	colour += ghost(UV, sun_position + to_centre * 0.45, 0.03, vec3(0.45, 0.85, 0.55));
	colour += ghost(UV, sun_position + to_centre * 1.2, 0.055, vec3(0.95, 0.62, 0.32));
	colour += ghost(UV, sun_position + to_centre * 1.55, 0.022, vec3(0.5, 0.62, 1.0));
	colour += ghost(UV, sun_position + to_centre * 2.0, 0.085, vec3(0.72, 0.48, 0.92));
	colour += ghost(UV, sun_position + to_centre * 2.5, 0.04, vec3(0.42, 0.9, 0.92));
	COLOR = vec4(colour * visibility, 1.0);
}
