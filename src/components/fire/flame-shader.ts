export const vertex = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * Fire as layered noise that climbs. A gas-blue root, a white-hot core, then
 * yellow, orange and deep red, with sparks breaking away above it.
 */
export const fragment = `
precision mediump float;
uniform vec2 u_size;
uniform float u_time;
uniform float u_heat;
uniform float u_focus;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_size;
  float aspect = u_size.x / u_size.y;
  float x = (uv.x - 0.5) * aspect;
  float y = uv.y;
  float t = u_time;

  vec2 q = vec2(x * 1.9, y * 1.25 - t * 0.75);
  float bend = fbm(q + vec2(0.0, -t * 0.25)) - 0.5;
  float n = fbm(vec2(x * 3.1 + bend * 1.5, y * 1.9 - t * 1.35));

  float reach = u_heat * (1.0 - u_focus * pow(abs(uv.x - 0.5) * 2.0, 1.7));
  float body = reach - y * 1.12 + (n - 0.5) * (0.75 + y * 0.75);
  float f = clamp(body * 1.7, 0.0, 1.0);

  vec3 c = mix(vec3(0.30, 0.03, 0.01), vec3(0.93, 0.22, 0.03), smoothstep(0.05, 0.40, f));
  c = mix(c, vec3(1.0, 0.60, 0.12), smoothstep(0.38, 0.70, f));
  c = mix(c, vec3(1.0, 0.90, 0.58), smoothstep(0.72, 1.0, f));
  float a = smoothstep(0.0, 0.26, f);

  float lick = 0.018 + 0.05 * noise(vec2(x * 9.0, t * 1.6));
  float root = smoothstep(lick, lick * 0.2, y) * a * smoothstep(0.25, 0.75, noise(vec2(x * 4.0 + 5.0, t * 0.5)));
  c = mix(c, vec3(0.22, 0.42, 1.0), root * 0.7);

  for (int i = 0; i < 2; i++) {
    float s = 11.0 + float(i) * 8.0;
    vec2 g = vec2(x * s + sin(y * 5.0 + t + float(i)) * 0.7, y * s - t * (2.6 + float(i)));
    vec2 id = floor(g);
    float r = hash(id + float(i) * 7.0);
    vec2 o = fract(g) - 0.5 - (vec2(hash(id + 3.1), hash(id + 9.7)) - 0.5) * 0.6;
    float spark = smoothstep(0.11, 0.0, length(o)) * step(0.955, r) * smoothstep(reach + 0.75, reach * 0.4, y) * step(0.05, reach);
    c = mix(c, vec3(1.0, 0.66, 0.25), spark);
    a = max(a, spark);
  }
  a *= smoothstep(1.0, 0.86, y);
  gl_FragColor = vec4(c * a, a);
}`;
