/* A real 3D moon for the hero. The surface is generated in code: a height map with seas and
   craters (bowl, raised rim, bright ejecta), turned into a colour map and a normal map so the
   sunlight picks out every crater. It leans toward your finger or mouse, follows the phone's
   tilt and turns faster while you scroll. */
import * as THREE from '../assets/vendor/three.module.min.js';

const host = document.querySelector('.moon');
if (host) {
  try { start(host); } catch (e) { /* no WebGL: the CSS moon stays */ }
}

function surface(W, H) {
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // seamless value noise (wraps left to right)
  const lat = new Float32Array(257 * 257).map(rnd);
  const vn = (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const g = (i, j) => lat[(((j % 256) + 256) % 256) * 257 + (((i % p) + p) % p)];
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, oct, base) => { let t = 0, amp = 0.5, f = base; for (let o = 0; o < oct; o++) { t += amp * vn(x * f, y * f, f); amp *= 0.5; f *= 2; } return t; };

  const h = new Float32Array(W * H), alb = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = y * W + x;
    const sea = Math.max(0, Math.min(1, (fbm(u, v * 0.5, 5, 3) - 0.47) * 4));
    const grain = fbm(u, v * 0.5, 4, 64) - 0.5;
    alb[i] = 0.74 - sea * 0.40 + grain * 0.06;
    h[i] = -sea * 0.4 + grain * 0.25;
  }
  // craters: many small, some medium, a few large; radius stretched with latitude so they stay round on the sphere
  const crater = (cx, cy, r, young) => {
    const latc = Math.cos(((cy / H) - 0.5) * Math.PI), rx = r / Math.max(0.25, latc);
    const ex = young ? 3.2 : 1.6;
    for (let y = Math.max(0, Math.floor(cy - r * ex)); y < Math.min(H, cy + r * ex); y++)
      for (let xx = Math.floor(cx - rx * ex); xx < cx + rx * ex; xx++) {
        const dx = (xx - cx) / rx, dy = (y - cy) / r, d = Math.sqrt(dx * dx + dy * dy);
        if (d > ex) continue;
        const i = y * W + (((xx % W) + W) % W);
        let dh = 0;
        if (d < 1) dh = -(1 - d * d) * 1.2 + (d < 0.25 && r > 10 ? (0.25 - d) * 1.6 : 0);
        dh += 0.55 * Math.exp(-(((d - 1) / 0.13) ** 2));
        if (d > 1) dh += 0.12 * Math.exp(-(d - 1) * 2.5);
        h[i] += dh * Math.min(1, r / 14) * 1.3;
        if (d < 0.95) alb[i] -= 0.03;
        if (young && d > 0.9) alb[i] += 0.16 * Math.exp(-(d - 0.9) * 1.4) * (0.6 + 0.4 * Math.sin(Math.atan2(dy, dx) * 9));
      }
  };
  const area = W / 1024;
  for (let k = 0; k < 3; k++) crater(rnd() * W, H * (0.3 + rnd() * 0.4), (16 + rnd() * 10) * area, true);
  for (let k = 0; k < 12; k++) crater(rnd() * W, H * (0.12 + rnd() * 0.76), (12 + rnd() * 22) * area, false);
  for (let k = 0; k < 110; k++) crater(rnd() * W, H * (0.08 + rnd() * 0.84), (3 + rnd() * 8) * area, false);
  for (let k = 0; k < 1400; k++) crater(rnd() * W, H * (0.05 + rnd() * 0.9), (0.8 + rnd() * 2.2) * area, false);

  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const cc = mk(), nc = mk(), cg = cc.getContext('2d'), ng = nc.getContext('2d');
  const ci = cg.createImageData(W, H), ni = ng.createImageData(W, H);
  const str = 7 * area;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, o = i * 4;
    const a = Math.max(0, Math.min(1, alb[i]));
    ci.data[o] = a * 236; ci.data[o + 1] = a * 234; ci.data[o + 2] = a * 228; ci.data[o + 3] = 255;
    const l = h[y * W + ((x - 1 + W) % W)], r = h[y * W + ((x + 1) % W)];
    const t = h[Math.max(0, y - 1) * W + x], b = h[Math.min(H - 1, y + 1) * W + x];
    let nx = (l - r) * str, ny = (b - t) * str, nz = 1; const n = Math.hypot(nx, ny, nz);
    ni.data[o] = (nx / n * 0.5 + 0.5) * 255; ni.data[o + 1] = (ny / n * 0.5 + 0.5) * 255; ni.data[o + 2] = (nz / n * 0.5 + 0.5) * 255; ni.data[o + 3] = 255;
  }
  cg.putImageData(ci, 0, 0); ng.putImageData(ni, 0, 0);
  const map = new THREE.CanvasTexture(cc); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const nmap = new THREE.CanvasTexture(nc); nmap.anisotropy = 4;
  return { map, nmap };
}

function start(host) {
  const canvas = document.createElement('canvas');
  canvas.className = 'moon__gl';
  host.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 0, 7.6);

  const small = innerWidth < 700;
  const { map, nmap } = surface(small ? 768 : 1024, small ? 384 : 512);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1, 128, 96),
    new THREE.MeshStandardMaterial({ map, normalMap: nmap, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.95, metalness: 0 })
  );
  moon.rotation.y = 2.2;
  const pivot = new THREE.Group(); pivot.add(moon); scene.add(pivot);

  // soft glow around the limb (fresnel, additive), in the site's teal
  const glow = new THREE.Mesh(new THREE.SphereGeometry(1.18, 64, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(0x5eead4) }, k: { value: 0.9 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f = pow(max(0., -dot(n, v)) * 1.5, 2.2); gl_FragColor = vec4(c * f * k, f * k); }'
  }));
  scene.add(glow);

  // light: a hard sun from the upper left, a faint cool earthshine on the night side
  const sun = new THREE.DirectionalLight(0xfff6e8, 3.4); sun.position.set(-4.2, 1.6, 2.4); scene.add(sun);
  scene.add(new THREE.HemisphereLight(0x9fe8dc, 0x000000, 0.07));

  // one thin orbit line and a tiny satellite
  const orbit = new THREE.Group(); orbit.rotation.set(1.25, 0.2, -0.35); scene.add(orbit);
  const pts = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7)); }
  const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.28 }));
  orbit.add(ring);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), new THREE.MeshBasicMaterial({ color: 0xe8fffb }));
  orbit.add(sat);

  const size = () => {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);
  host.classList.add('is-3d');

  // input: pointer, touch and phone tilt all aim the same target
  const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  const point = (cx, cy) => { aim.x = (cx / innerWidth - 0.5) * 2; aim.y = (cy / innerHeight - 0.5) * 2; };
  addEventListener('pointermove', (e) => point(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', (e) => point(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; aim.x = Math.max(-1, Math.min(1, e.gamma / 30)); aim.y = Math.max(-1, Math.min(1, (e.beta - 40) / 30)); });
  let spin = 0, lastY = scrollY, onScreen = true;
  new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; }).observe(host);

  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!onScreen || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const dy = scrollY - lastY; lastY = scrollY;
    spin += (Math.min(Math.abs(dy), 80) * 0.004 - spin) * 0.08;
    cur.x += (aim.x - cur.x) * 0.05; cur.y += (aim.y - cur.y) * 0.05;
    moon.rotation.y += dt * (0.06 + spin * 5);
    pivot.rotation.x = 0.12 + cur.y * 0.25; pivot.rotation.z = -cur.x * 0.08;
    orbit.rotation.x = 1.25 + cur.y * 0.15; orbit.rotation.z = -0.35 - cur.x * 0.12;
    const a = t * 0.6; sat.position.set(Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7);
    sun.position.x = -4.2 + cur.x * 1.2; sun.position.y = 1.6 - cur.y * 0.8;
    renderer.render(scene, cam);
  };
  loop();
}
