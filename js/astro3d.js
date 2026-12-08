/* The astronaut as a real 3D model. One fixed canvas follows the page: big beside the headline,
   then (on computers) it flies beside the projects and turns a full circle for each new mission,
   with the rim light taking that project's colour. It leans toward the mouse or the phone's tilt.
   If WebGL or the model fails, the photo astronauts stay. */
import * as THREE from '../assets/vendor/three.module.min.js';
import { GLTFLoader } from '../assets/vendor/GLTFLoader.js';
import { RoomEnvironment } from '../assets/vendor/RoomEnvironment.js';

const root = document.documentElement;
const rtl = root.dir === 'rtl';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MODEL = 'img/3d/astronaut.glb';
const FACE = -Math.PI / 2;          // yaw that turns the model to face the camera
const TONES = { luna: 0x5eead4, parking: 0xe9b872, rasid: 0x86efac, bahar: 0x60a5fa, bawsala: 0xf59e0b };

let gl;
try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
if (gl && window.gsap && window.ScrollTrigger) start();

function start() {
  const canvas = gl.domElement; canvas.className = 'astro3d'; canvas.setAttribute('aria-hidden', 'true');
  gl.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 0, 10);

  // warm low sun from the upper left, a teal rim from behind, a faint cool fill
  const key = new THREE.DirectionalLight(0xfff1dc, 2.6); key.position.set(-4, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5eead4, 3.2); rim.position.set(4, 2, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x8b7cff, 1.0); rim2.position.set(-4, -1, -4); scene.add(rim2);
  scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x1a1410, 0.35));

  // pivot: position on screen. spin: turns. body: centred model
  const pivot = new THREE.Group(), spin = new THREE.Group(), body = new THREE.Group();
  pivot.add(spin); spin.add(body); scene.add(pivot);

  new GLTFLoader().load(MODEL, (g) => {
    const m = g.scene;
    m.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; if (o.material) o.material.envMapIntensity = 1; } });
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    m.position.sub(c); body.add(m); body.scale.setScalar(2 / size.y); body.rotation.y = FACE;
    document.body.appendChild(canvas);
    root.classList.add('astro3d-on');
    run();
  }, undefined, () => {});

  // where he is: fx/fy are fractions of the half screen (+x = the side away from the text)
  const S = { fx: 0.5, fy: 0, s: 1, turn: 0 };            // scroll-driven place
  const I = { op: 0, dx: 0, dy: 0, roll: 0 };              // the entrance
  const V = { vis: 1, spin: 0, bob: 0 };                     // leaving, mission turns
  const side = rtl ? -1 : 1;

  function run() {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      // arrives out of the dark after the loader
      gsap.fromTo(I, { op: 0, dx: 0.35, dy: 0.3, roll: 0.5 }, { op: 1, dx: 0, dy: 0, roll: 0, duration: reduce ? 0.01 : 2.6, delay: 0.6, ease: 'power3.out' });
      // hero -> beside the projects
      gsap.fromTo(S, { fx: 0.56, fy: -0.06, s: 1.55, turn: 0 }, { fx: 0.74, fy: 0.08, s: 0.95, turn: Math.PI * 0.35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', endTrigger: '#work', end: 'top 30%', scrub: 1 } });
      // one full turn and a new rim colour for each mission
      const cards = [...document.querySelectorAll('.proj')];
      const tone = (c) => TONES[((c.querySelector('.proj__art') || {}).getAttribute?.('src') || '').match(/art\/(\w+)\.webp/)?.[1]] || 0x5eead4;
      let cur = 0;
      const go = (i) => {
        if (i === cur) return; const dir = i > cur ? 1 : -1; cur = i;
        gsap.to(V, { spin: `+=${dir * Math.PI * 2}`, duration: reduce ? 0.01 : 1.4, ease: 'expo.inOut' });
        gsap.fromTo(V, { bob: dir * 0.12 }, { bob: 0, duration: 1.6, ease: 'elastic.out(1,.5)', overwrite: 'auto' });
        const col = new THREE.Color(i >= 0 ? tone(cards[i]) : 0x5eead4);
        gsap.to(rim.color, { r: col.r, g: col.g, b: col.b, duration: 1.2 });
      };
      cards.forEach((c, i) => ScrollTrigger.create({ trigger: c, start: 'top 62%', onEnter: () => go(i), onLeaveBack: () => go(i - 1) }));
      // leaves after the last project
      gsap.fromTo(V, { vis: 1 }, { vis: 0, ease: 'none', scrollTrigger: { trigger: cards[cards.length - 1] || '#work', start: 'bottom 55%', end: 'bottom 15%', scrub: 1 } });
      return () => gsap.killTweensOf([S, I, V]);
    });
    mm.add('(max-width: 900px)', () => {
      gsap.fromTo(I, { op: 0, dx: 0.3, dy: 0.2, roll: 0.4 }, { op: 1, dx: 0, dy: 0, roll: 0, duration: reduce ? 0.01 : 2.2, delay: 0.6, ease: 'power3.out' });
      gsap.fromTo(S, { fx: 0.5, fy: -0.47, s: 0.62, turn: 0 }, { fx: 0.6, fy: -1.3, s: 0.5, turn: Math.PI, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
      gsap.fromTo(V, { vis: 1 }, { vis: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '60% top', end: 'bottom top', scrub: 1 } });
      return () => gsap.killTweensOf([S, I, V]);
    });

    // pointer and phone tilt
    const lean = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; } }, { passive: true });
    addEventListener('deviceorientation', (e) => { if (e.gamma != null) { aim.x = Math.max(-1, Math.min(1, e.gamma / 30)) * 0.5; aim.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 0.5; } });

    const size = () => { gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    const halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 10;
    const clock = new THREE.Clock();
    let shown = true;
    document.addEventListener('visibilitychange', () => { shown = !document.hidden; });

    gl.setAnimationLoop(() => {
      const t = clock.getElapsedTime();
      const op = I.op * V.vis;
      canvas.style.opacity = op.toFixed(3);
      if (!shown || op < 0.01) return;
      lean.x += (aim.x - lean.x) * 0.05; lean.y += (aim.y - lean.y) * 0.05;
      const halfW = halfH * cam.aspect;
      const drift = reduce ? 0 : 1;
      pivot.position.set(side * (S.fx + I.dx) * halfW, -(S.fy + I.dy + V.bob) * halfH + Math.sin(t * 0.7) * 0.08 * drift, 0);
      pivot.scale.setScalar(S.s);
      // floating: slow sway and roll, plus the scroll turn and the lean
      spin.rotation.set(
        0.12 + Math.sin(t * 0.5) * 0.06 * drift + lean.y * 0.5,
        side * (-0.5 + S.turn + V.spin) + Math.sin(t * 0.35) * 0.25 * drift + lean.x * 0.9,
        side * (-0.18 + I.roll) + Math.sin(t * 0.6) * 0.05 * drift
      );
      gl.render(scene, cam);
    });
  }
}
