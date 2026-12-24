// The slats: one instanced box per slat, one draw call. World units are CSS pixels at z = 0, so a pose can be read
// straight from an element's rect. Each slat has a front and a back that can carry a slice of any picture (a "cell").
import {
  BoxGeometry, CanvasTexture, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer,
} from 'three';

const DISTANCE = 1700; // camera to z = 0, in px: long enough that the slats read as an object, not a fisheye

const vertex = /* glsl */`
  attribute vec3 iPos; attribute vec4 iQuat; attribute vec3 iSize; attribute vec2 iSlope;
  attribute vec4 iTint; attribute vec4 iFace;
  varying vec4 vTint; varying vec3 vN; varying vec2 vUv2; varying float vCell; varying float vFlat;
  vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
  void main() {
    vec3 p = position * iSize;
    p.y += position.x * (position.y > 0.0 ? iSlope.x : iSlope.y);
    vN = turn(iQuat, normal);
    float back = step(normal.z, -0.5);
    float lx = position.x + 0.5;
    vUv2 = vec2(iFace.z + iFace.w * mix(lx, 1.0 - lx, back), position.y + 0.5);
    vCell = mix(iFace.x, iFace.y, back);
    vFlat = 1.0 - abs(normal.z);
    vTint = iTint;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(turn(iQuat, p) + iPos, 1.0);
  }`;

const fragment = (cells) => /* glsl */`
  uniform sampler2D uTex[${cells}]; uniform vec3 uEdge;
  varying vec4 vTint; varying vec3 vN; varying vec2 vUv2; varying float vCell; varying float vFlat;
  vec3 cell(int c, vec2 uv) {
    ${Array.from({ length: cells }, (_, i) => `if (c == ${i}) return texture2D(uTex[${i}], uv).rgb;`).join('\n    ')}
    return vec3(0.0);
  }
  void main() {
    vec3 col = vTint.rgb;
    if (vTint.a > 0.001 && vFlat < 0.5) { int c = int(vCell + 0.5); col = mix(col, cell(c, vUv2), vTint.a); }
    // Facing the reader a slat is exactly its token colour; turned away it drifts to the edge tone.
    float light = dot(normalize(vN), vec3(-0.46, 0.22, 0.86)) - 0.86;
    float turned = 1.0 - abs(normalize(vN).z);
    col = mix(col, uEdge, max(vFlat * 0.46, turned * 0.42 * (1.0 - vTint.a)));
    col *= clamp(1.0 + light * 0.75, 0.55, 1.2);
    gl_FragColor = vec4(col, 1.0);
  }`;

export function createBars(canvas, total, cells) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = LinearSRGBColorSpace; // colours arrive as sRGB tokens and must leave untouched
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 50, 6000);
  camera.position.z = DISTANCE;

  const box = new BoxGeometry(1, 1, 1);
  const geo = new InstancedBufferGeometry();
  geo.index = box.index;
  geo.setAttribute('position', box.attributes.position);
  geo.setAttribute('normal', box.attributes.normal);
  geo.instanceCount = total;
  const attr = (name, size) => {
    const a = new InstancedBufferAttribute(new Float32Array(total * size), size).setUsage(DynamicDrawUsage);
    geo.setAttribute(name, a);
    return a;
  };
  const a = { pos: attr('iPos', 3), quat: attr('iQuat', 4), size: attr('iSize', 3), slope: attr('iSlope', 2), tint: attr('iTint', 4), face: attr('iFace', 4) };

  const textures = cells.map((c) => {
    const t = new CanvasTexture(c);
    t.colorSpace = NoColorSpace;
    t.minFilter = LinearFilter;
    t.generateMipmaps = false;
    return t;
  });
  const material = new ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment(cells.length),
    uniforms: { uTex: { value: textures }, uEdge: { value: [0.5, 0.5, 0.5] } },
  });
  const mesh = new Mesh(geo, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  return {
    a,
    resize(w, h) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = (2 * Math.atan(h / 2 / DISTANCE) * 180) / Math.PI;
      camera.updateProjectionMatrix();
    },
    edge(rgb) { material.uniforms.uEdge.value = rgb; },
    refresh(i) { textures[i].needsUpdate = true; },
    draw() {
      for (const k in a) a[k].needsUpdate = true;
      renderer.render(scene, camera);
    },
  };
}
