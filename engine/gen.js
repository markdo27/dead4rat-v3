// ===========================================================================
// DEAD4RAT - GENERATIVE SCENES (001 Terminal Decay)
//
// 8 contemporary brutalist / sculptural ray-marched SDF generators with real
// surface normals, Fresnel rim lighting, studio specular and crisp iso-contour
// detailing. Monochrome-first by default (SATURATION = 0); raising SATURATION
// introduces clean duotone / spectral tint driven by PALETTE.
//
// Uniforms available to scene bodies:
//   u_time, u_transient (0-1 beat envelope), ABnd (selected audio band 0-1)
//   u_genSpeed u_genWarp u_genDensity u_genIter u_genColor1 u_genColor2
// ===========================================================================

const GEN_PARAMS = [
    { k: 'speed', label: 'Speed', min: 0, max: 3, step: 0.01, def: 1.0 },
    { k: 'zoom', label: 'Zoom', min: 0.25, max: 3, step: 0.01, def: 1.2 },
    { k: 'warp', label: 'Warp', min: 0, max: 2, step: 0.01, def: 0.85 },
    { k: 'density', label: 'Density', min: 0.2, max: 3, step: 0.01, def: 1.0 },
    { k: 'iterations', label: 'Detail', min: 0, max: 1, step: 0.01, def: 0.5 },
    { k: 'colorA', label: 'Palette', min: 0, max: 1, step: 0.01, def: 0.0 },
    { k: 'colorB', label: 'Color', min: 0, max: 1, step: 0.01, def: 0.0 },
    { k: 'rotateX', label: 'Tilt X', min: 0, max: 6.28, step: 0.01, def: 0 },
    { k: 'rotateY', label: 'Tilt Y', min: 0, max: 6.28, step: 0.01, def: 0 },
    { k: 'rotateZ', label: 'Roll', min: 0, max: 6.28, step: 0.01, def: 0 },
];

const GEN_GROUPS = ['ARCHITECTURE', 'SCULPTURE'];

const GEN_DEFS = [
    {
        key: 'MONOLITH', group: 'ARCHITECTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 0.35,
        glsl: `
            p.z -= u_time * u_genSpeed * 2.8 + ABnd * 1.4 * u_genWarp;
            p.xy *= rot(sin(u_time * 0.12) * 0.14 * u_genWarp);
            float cell = 3.2 / max(0.35, u_genDensity);
            vec2 id = floor((p.xz + cell * 0.5) / cell);
            float hRand = rand(id);
            vec3 q = p;
            q.xz = mod(p.xz + cell * 0.5, cell) - cell * 0.5;
            float lift = (sin(hRand * 6.283 + u_time * 1.1) * 0.65 + ABnd * 1.15 * u_genWarp) * (0.5 + u_genIter);
            float pillar = sdBox(q - vec3(0.0, -1.6 + lift, 0.0), vec3(cell * 0.26, 2.2, cell * 0.26));
            float beam = sdBox(vec3(q.x, mod(p.y + 1.8, 3.6) - 1.8, q.z), vec3(cell * 0.48, 0.07 + u_genIter * 0.05, 0.08));
            float flr = p.y + 1.9;
            return min(min(pillar, beam), flr);`,
    },
    {
        key: 'TOPO CONTOUR', group: 'ARCHITECTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 1.0,
        glsl: `
            p.yz *= rot(0.55);
            p.z -= u_time * u_genSpeed * 1.8;
            float f = 0.42 * u_genDensity;
            float n1 = snoise(p.xz * f + vec2(0.0, u_time * 0.12));
            float n2 = snoise(p.xz * f * 2.15 + vec2(4.2, -u_time * 0.18)) * 0.5;
            float n3 = snoise(p.xz * f * 4.3 + vec2(-2.7, u_time * 0.22)) * 0.25 * u_genIter;
            float ridge = abs(n1 - 0.5) * 2.0;
            float h = (n1 + n2 + n3 - 0.72) * (1.7 + u_genWarp * 1.2) + ridge * ABnd * 1.1 * u_genWarp;
            return (p.y + 0.85 - h) * 0.58;`,
    },
    {
        key: 'DOT MATRIX', group: 'ARCHITECTURE', fog: [0.0, 0.0, 0.0], steps: 60, contour: 0.2,
        glsl: `
            p.z -= u_time * u_genSpeed * 3.2;
            p.xy *= rot(p.z * 0.03 * u_genWarp + u_time * 0.05);
            float cell = 1.15 / max(0.35, u_genDensity);
            vec3 id = floor((p + cell * 0.5) / cell);
            vec3 q = mod(p + cell * 0.5, cell) - cell * 0.5;
            float wave = 0.5 + 0.5 * sin(id.z * 0.55 - u_time * 2.4 + length(id.xy) * 0.7);
            float pulse = wave * (0.45 + 0.55 * u_genIter) + ABnd * 0.45 * u_genWarp;
            float rad = cell * (0.09 + 0.19 * clamp(pulse, 0.0, 1.2));
            float node = mix(length(q) - rad, sdBox(q, vec3(rad * 0.88)), u_genIter);
            float corridor = 0.9 - length(p.xy);
            return max(node, corridor);`,
    },
    {
        key: 'BRUTAL GRID', group: 'ARCHITECTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 0.45,
        glsl: `
            p.z -= u_time * u_genSpeed * 4.2 + ABnd * 2.2 * u_genWarp;
            p.xy *= rot(p.z * 0.045 * u_genWarp + sin(u_time * 0.25) * 0.2);
            float cell = 2.6 / max(0.35, u_genDensity);
            vec3 q = mod(p + cell * 0.5, cell) - cell * 0.5;
            float r = (0.045 + 0.055 * u_genIter + ABnd * 0.06 * u_genWarp) * (cell * 0.42);
            float bX = max(abs(q.y), abs(q.z)) - r;
            float bY = max(abs(q.x), abs(q.z)) - r;
            float bZ = max(abs(q.x), abs(q.y)) - r;
            float joint = sdBox(q, vec3(r * 2.1));
            return min(min(bX, min(bY, bZ)), joint);`,
    },
    {
        key: 'LIQUID CHROME', group: 'SCULPTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 0.0, chrome: 1.0,
        glsl: `
            p.xz *= rot(u_time * 0.35 * u_genSpeed);
            p.yz *= rot(u_time * 0.22 * u_genSpeed);
            float sc = 1.0 / max(0.35, u_genDensity);
            vec3 q = p * sc;
            float t1 = u_time * 1.1;
            float rBase = 0.72 + ABnd * 0.28 * u_genWarp;
            float d = length(q) - rBase;
            vec3 c1 = vec3(sin(t1 * 1.1), cos(t1 * 0.8), sin(t1 * 0.6)) * (0.78 + 0.25 * u_genWarp);
            vec3 c2 = vec3(cos(t1 * 0.9), sin(t1 * 1.3), -cos(t1 * 0.7)) * (0.72 + 0.22 * u_genWarp);
            vec3 c3 = vec3(-sin(t1 * 0.7), -cos(t1 * 1.1), sin(t1 * 1.2)) * (0.65 + 0.3 * u_genWarp);
            d = smin(d, length(q - c1) - (0.46 + 0.14 * u_genIter), 0.55);
            d = smin(d, length(q - c2) - (0.42 + 0.16 * ABnd * u_genWarp), 0.55);
            d = smin(d, length(q - c3) - (0.38 + 0.14 * u_genIter), 0.5);
            float ripple = sin(q.x * 5.0 + t1) * sin(q.y * 5.0 - t1) * sin(q.z * 5.0) * 0.06 * u_genIter * u_genWarp;
            return (d + ripple) / sc;`,
    },
    {
        key: 'GYROID', group: 'SCULPTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 0.3, chrome: 0.6,
        glsl: `
            p.z -= u_time * u_genSpeed * 2.2;
            p.xy *= rot(u_time * 0.09 + ABnd * u_genWarp * 0.22);
            float freq = (1.1 + u_genDensity * 0.95) * 2.4;
            vec3 gp = p * freq;
            float g1 = sin(gp.x) * cos(gp.y) + sin(gp.y) * cos(gp.z) + sin(gp.z) * cos(gp.x);
            float g2 = sin(gp.x * 2.0) * cos(gp.y * 2.0) + sin(gp.y * 2.0) * cos(gp.z * 2.0) + sin(gp.z * 2.0) * cos(gp.x * 2.0);
            float wall = 0.12 + ABnd * 0.24 * u_genWarp;
            return (abs(g1 + g2 * 0.38 * u_genIter) - wall) / (freq * 1.85);`,
    },
    {
        key: 'KINETIC RIBBON', group: 'SCULPTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 0.5, chrome: 0.5,
        glsl: `
            p.xz *= rot(u_time * 0.28 * u_genSpeed);
            p.xy *= rot(u_time * 0.16 * u_genSpeed);
            float major = 1.25 / max(0.4, u_genDensity * 0.85);
            float a = atan(p.z, p.x);
            vec2 tq = vec2(length(p.xz) - major, p.y);
            float twist = a * (1.5 + floor(u_genIter * 4.0) * 0.5) + u_time * 0.9 + ABnd * 0.8 * u_genWarp;
            tq *= rot(twist);
            float w = 0.42 + ABnd * 0.22 * u_genWarp;
            float th = 0.035 + 0.025 * u_genIter;
            float d1 = max(abs(tq.x) - w, abs(tq.y) - th);
            vec2 tq2 = vec2(length(p.xz) - major * 0.58, p.y);
            tq2 *= rot(-twist * 1.5);
            float d2 = max(abs(tq2.x) - w * 0.55, abs(tq2.y) - th);
            return min(d1, d2) * 0.65;`,
    },
    {
        key: 'WAVE FIELD', group: 'SCULPTURE', fog: [0.0, 0.0, 0.0], steps: 64, contour: 0.9,
        glsl: `
            p.yz *= rot(0.68);
            p.z -= u_time * u_genSpeed * 1.6;
            float f = 1.55 * u_genDensity;
            float r = length(p.xz);
            float w1 = sin(p.x * f + u_time * 1.4) * cos(p.z * f - u_time * 1.1);
            float w2 = cos(r * f * 1.25 - u_time * 2.1) * (0.65 + ABnd * 0.9 * u_genWarp);
            float w3 = sin((p.x * 0.7 - p.z * 0.7) * f * 2.2 + u_time * 1.8) * 0.35 * u_genIter;
            float h = (w1 * 0.45 + w2 * 0.55 + w3) * (0.42 + 0.45 * u_genWarp);
            return (p.y + 0.45 - h) * 0.6;`,
    },
];

const GEN_BY_KEY = Object.fromEntries(GEN_DEFS.map(d => [d.key, d]));

const GEN_COMMON = `
float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
float snoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rand(i), rand(i + vec2(1.0, 0.0)), f.x), mix(rand(i + vec2(0.0, 1.0)), rand(i + 1.0), f.x), f.y);
}
mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float sdBox(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
vec3 hueTint(float h) {
    return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
}
`;

// Assemble the fragment shader for one scene: sharp SDF ray-march + tetrahedron
// surface normal + Fresnel rim + studio specular + optional iso-contour etch.
function genFragmentSource(def) {
    const contourAmt = (def.contour || 0).toFixed(2);
    const chromeAmt = (def.chrome || 0).toFixed(2);
    return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time, u_transient, u_genBand, u_level;
uniform float u_genSpeed, u_genScale, u_genWarp, u_genDensity, u_genIter, u_genColor1, u_genColor2;
uniform float u_genRotX, u_genRotY, u_genRotZ;
uniform vec3 u_fog;
${GEN_COMMON}
float mapGen(vec3 p) {
    float ABnd = u_genBand;
    p.yz *= rot(u_genRotX);
    p.xz *= rot(u_genRotY);
    p.xy *= rot(u_genRotZ);
    ${def.glsl}
}
vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0028, -0.0028);
    return normalize(
        e.xyy * mapGen(p + e.xyy) +
        e.yyx * mapGen(p + e.yyx) +
        e.yxy * mapGen(p + e.yxy) +
        e.xxx * mapGen(p + e.xxx)
    );
}
void main() {
    vec2 uv = v_uv * 2.0 - 1.0;
    uv.x *= u_res.x / max(1.0, u_res.y);
    vec3 ro = vec3(0.0, 0.0, -3.6);
    vec3 rd = normalize(vec3(uv, max(0.25, u_genScale)));
    const float MAX_DIST = 26.0;
    const int MAX_STEPS = ${def.steps || 64};

    float t = 0.01;
    bool hit = false;
    int steps = 0;
    for (int i = 0; i < MAX_STEPS; i++) {
        steps = i;
        float d = mapGen(ro + rd * t);
        if (d < 0.0035 + t * 0.0012) { hit = true; break; }
        t += max(d * 0.9, 0.004);
        if (t > MAX_DIST) break;
    }

    vec3 col = vec3(0.0);
    if (hit) {
        vec3 pos = ro + rd * t;
        vec3 n = calcNormal(pos);
        vec3 v = -rd;

        vec3 l1 = normalize(vec3(0.65, 0.85, -0.55));
        vec3 l2 = normalize(vec3(-0.75, -0.35, -0.45));
        float diff1 = max(dot(n, l1), 0.0);
        float diff2 = max(dot(n, l2), 0.0);
        float spec = pow(max(dot(n, normalize(l1 + v)), 0.0), 36.0);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        float ao = 1.0 - clamp(float(steps) / float(MAX_STEPS), 0.0, 0.78);
        float fade = exp(-t * 0.085);

        // High-contrast monochrome studio shading
        float baseTone = (0.07 + diff1 * 0.62 + diff2 * 0.18) * ao;
        float rimTone = fresnel * (0.68 + u_transient * 0.45);
        float chromeEnv = ${chromeAmt} * (0.45 + 0.55 * sin(reflect(rd, n).y * 7.5 + reflect(rd, n).x * 3.5));
        float lum = mix(baseTone, chromeEnv * ao + spec * 0.95, ${chromeAmt} * 0.65) + rimTone + spec * 0.55;

        // Crisp topographic / architectural iso-contour lines
        float cAmt = ${contourAmt};
        if (cAmt > 0.01) {
            float cFreq = 4.0 + u_genIter * 8.0;
            float lineY = abs(fract(pos.y * cFreq + 0.5) - 0.5);
            float lineZ = abs(fract(pos.z * (cFreq * 0.35) + 0.5) - 0.5);
            float iso = max(smoothstep(0.065, 0.015, lineY), smoothstep(0.05, 0.012, lineZ) * 0.45);
            lum = mix(lum, max(lum * 0.35, iso * (0.95 + u_transient * 0.3)), cAmt * 0.72);
        }

        // Crisp high-contrast tone curve
        lum = smoothstep(0.02, 1.05, lum) * fade;
        vec3 mono = vec3(lum);

        // Optional clean duotone tint when Color (colorB) > 0
        vec3 accent = hueTint(fract(u_genColor1 + fresnel * 0.18 + t * 0.015));
        vec3 tinted = mix(mono * mix(vec3(1.0), accent * 1.15, 0.7), vec3(1.0), spec * 0.6);
        col = mix(mono, tinted, clamp(u_genColor2, 0.0, 1.0));
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0) * u_level, 1.0);
}`;
}

window.D4R = Object.assign(window.D4R || {}, {
    GEN_PARAMS, GEN_GROUPS, GEN_DEFS, GEN_BY_KEY, genFragmentSource,
});
