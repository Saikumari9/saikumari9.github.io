import * as THREE from 'three';

const STACK_SKILLS = [
  { name: 'Python', cat: 'lang', color: '#38bdf8' },
  { name: 'Flask', cat: 'backend', color: '#34d399' },
  { name: 'REST APIs', cat: 'backend', color: '#34d399' },
  { name: 'K8s-eq (Borg)', cat: 'infra', color: '#818cf8' },
  { name: 'GCP', cat: 'infra', color: '#818cf8' },
  { name: 'Object Storage', cat: 'infra', color: '#818cf8' },
  { name: 'BeautifulSoup', cat: 'backend', color: '#34d399' },
  { name: 'Regex', cat: 'backend', color: '#34d399' },
  { name: 'Linux', cat: 'ops', color: '#fbbf24' },
  { name: 'Shell', cat: 'ops', color: '#fbbf24' },
  { name: 'Git-eq (Piper)', cat: 'ops', color: '#fbbf24' },
  { name: 'Jira-eq (Buganizer)', cat: 'ops', color: '#fbbf24' },
  { name: 'Log Analysis', cat: 'ops', color: '#fbbf24' },
  { name: 'MySQL', cat: 'data', color: '#22d3ee' },
  { name: 'Java', cat: 'lang', color: '#38bdf8' },
  { name: 'Spring Boot', cat: 'data', color: '#22d3ee' },
  { name: 'AI & Prompting', cat: 'ai', color: '#c084fc' },
  { name: 'AI Agents', cat: 'ai', color: '#c084fc' },
  { name: 'Generative AI', cat: 'ai', color: '#c084fc' },
  { name: 'Scikit-learn', cat: 'ai', color: '#c084fc' },
];

function createSkillSprite(text, colorHex, active) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = active ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 23, 42, 0.5)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 48, 24);
  ctx.fill();

  ctx.strokeStyle = active ? colorHex : 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = active ? 2.5 : 1.5;
  ctx.stroke();

  ctx.fillStyle = active ? '#f8fafc' : '#64748b';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.75, 0.44, 1);
  return sprite;
}

function createCodeCubeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = '#34d399';
  ctx.font = '700 84px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('</>', 128, 124);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Interactive 3D Tech Stack Orbital Sphere with a central 3D </> Code Cube.
 */
export function initStackSphere({ canvas }) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return null;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 0, 9.2);

  const sphereGroup = new THREE.Group();
  scene.add(sphereGroup);

  // Central 3D Code Cube (</>)
  const cubeGeo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
  const cubeMat = new THREE.MeshBasicMaterial({
    map: createCodeCubeTexture(),
    transparent: true,
    opacity: 0.9,
  });
  const codeCube = new THREE.Mesh(cubeGeo, cubeMat);
  sphereGroup.add(codeCube);

  // Subtle orbital ring
  const ringGeo = new THREE.TorusGeometry(3.25, 0.015, 8, 64);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.28 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.4;
  sphereGroup.add(ring);

  const skillNodes = [];
  let activeCat = 'all';

  function buildNodes() {
    skillNodes.forEach((n) => sphereGroup.remove(n.sprite));
    skillNodes.length = 0;

    const radius = 3.2;
    const total = STACK_SKILLS.length;

    STACK_SKILLS.forEach((item, idx) => {
      const phi = Math.acos(1 - (2 * (idx + 0.5)) / total);
      const theta = Math.PI * (1 + Math.sqrt(5)) * idx;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);

      const isActive = activeCat === 'all' || item.cat === activeCat;
      const sprite = createSkillSprite(item.name, item.color, isActive);
      sprite.position.set(x, y, z);
      sphereGroup.add(sprite);
      skillNodes.push({ sprite, item });
    });
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(rect.width, 280);
    const h = Math.max(rect.height, 340);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  buildNodes();

  let dragging = false;
  let prev = { x: 0, y: 0 };
  let velX = 0.004;
  let velY = 0.0015;

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    prev = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      velX = dx * 0.004;
      velY = dy * 0.004;
      sphereGroup.rotation.y += dx * 0.008;
      sphereGroup.rotation.x += dy * 0.008;
      prev = { x: e.clientX, y: e.clientY };
    },
    { passive: true }
  );
  window.addEventListener('pointerup', () => {
    dragging = false;
  });
  window.addEventListener('resize', resize);

  let rafId = 0;
  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!dragging && !prefersReducedMotion) {
      sphereGroup.rotation.y += velX;
      sphereGroup.rotation.x += velY;
      velX += (0.0035 - velX) * 0.02;
      velY += (0.001 - velY) * 0.02;
      codeCube.rotation.y -= 0.005;
      codeCube.rotation.x += 0.002;
    }
    renderer.render(scene, camera);
  }
  animate();

  return {
    highlightCategory(cat) {
      if (activeCat === cat) return;
      activeCat = cat;
      buildNodes();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
