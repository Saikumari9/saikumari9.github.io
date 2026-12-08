import * as THREE from 'three';

const SYSTEMS = {
  video: {
    name: 'Video Recording Backend · Borg + CNS/Colossus',
    nodes: [
      { id: 'ext', label: 'Chrome Extension', layer: 'api', pos: [-4.2, 0.9, 0.7], color: 0x38bdf8, kind: 'browser' },
      { id: 'flask', label: 'Python / Flask API', layer: 'api', pos: [-1.4, 0.95, 0], color: 0x10b981, kind: 'api' },
      { id: 'gapi', label: 'Service Auth & APIs', layer: 'api', pos: [1.3, 1.55, -1.1], color: 0x818cf8, kind: 'api' },
      { id: 'cns', label: 'Object Storage (CNS)', layer: 'storage', pos: [1.5, -0.35, 1.15], color: 0x34d399, kind: 'database' },
      { id: 'anomaly', label: 'Log & Anomaly Monitor', layer: 'ops', pos: [4.2, 0.75, -0.25], color: 0xf59e0b, kind: 'terminal' },
      { id: 'borg', label: 'Cluster (Borg / K8s-eq)', layer: 'ops', pos: [0, -1.75, 0], color: 0x0ea5e9, kind: 'serverrack' },
    ],
    links: [
      ['ext', 'flask'],
      ['flask', 'gapi'],
      ['flask', 'cns'],
      ['cns', 'anomaly'],
      ['gapi', 'anomaly'],
      ['flask', 'borg'],
    ],
    logs: {
      normal: [
        '[INFO] POST /api/recording/chunk -> 202 Accepted (42ms)',
        '[INFO] Service auth & session context verified (session_ok=true)',
        '[STORAGE] Distributed object storage (CNS / GCS-eq) committed · seq=18',
        '[OBS] Container cluster (Borg / K8s-eq) health PASS · 0 escalations',
      ],
      anomaly: [
        '[WARN] Latency spike detected on distributed storage writer (410ms)',
        '[TRACE] Logged Buganizer (Jira-eq) ticket · inspecting cluster task logs · retry_queue=2',
        '[FIX] Submitted Piper (Git-eq) CL · chunk throughput normalized (38ms)',
      ],
    },
  },
  scraper: {
    name: 'Web Scraping Backend · GCP + ~4 Frontend Tools',
    nodes: [
      { id: 'sources', label: 'Target Web DOM', layer: 'storage', pos: [-4.3, -0.25, 0.6], color: 0x818cf8, kind: 'browser' },
      { id: 'bs4', label: 'BeautifulSoup + Regex', layer: 'storage', pos: [-1.55, -0.35, 0], color: 0x38bdf8, kind: 'terminal' },
      { id: 'flask', label: 'Flask REST Service', layer: 'api', pos: [1.2, 0.7, 0], color: 0x10b981, kind: 'api' },
      { id: 'ui1', label: 'Frontend Tool #1', layer: 'api', pos: [4.1, 1.85, -1.0], color: 0x34d399, kind: 'browser' },
      { id: 'ui2', label: 'Frontend Tools #2–4', layer: 'api', pos: [4.2, 0.25, 1.15], color: 0x34d399, kind: 'browser' },
      { id: 'gcp', label: 'GCP Compute Cluster', layer: 'ops', pos: [0, -1.8, 0], color: 0x0ea5e9, kind: 'serverrack' },
    ],
    links: [
      ['sources', 'bs4'],
      ['bs4', 'flask'],
      ['flask', 'ui1'],
      ['flask', 'ui2'],
      ['flask', 'gcp'],
    ],
    logs: {
      normal: [
        '[SCRAPE] BeautifulSoup DOM parsed · Regex extracted name/address/phone',
        '[API] GET /api/v1/business-entities -> 200 OK (29ms)',
        '[SYNC] Dispatched validated JSON to 4 downstream frontend tools',
        '[GCP] Service uptime nominal · zero breaking schema changes',
      ],
      anomaly: [
        '[ALERT] Regex miss on updated HTML phone block pattern (tracked in Buganizer / Jira-eq)',
        '[DEBUG] Replayed raw HTML fixture in Python test harness',
        '[DEPLOY] Submitted Piper (Git-eq) fix + verified with all 4 frontend owners (200 OK)',
      ],
    },
  },
};

function createScreenTexture(kind, accentHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 24);

  // Window control dots
  ['#ef4444', '#f59e0b', '#10b981'].forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(14 + idx * 14, 12, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '600 13px "JetBrains Mono", monospace';
  if (kind === 'browser') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(62, 5, 180, 14);
    ctx.fillStyle = accentHex;
    ctx.fillRect(14, 38, 92, 52);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(116, 38, 126, 22);
    ctx.fillRect(116, 68, 126, 22);
    ctx.fillRect(14, 102, 228, 40);
  } else {
    // Code / Terminal lines
    const lines = [
      { w: 150, col: '#38bdf8' },
      { w: 195, col: '#34d399' },
      { w: 120, col: '#818cf8' },
      { w: 175, col: accentHex },
      { w: 140, col: '#94a3b8' },
    ];
    lines.forEach((l, i) => {
      ctx.fillStyle = l.col;
      ctx.fillRect(16, 40 + i * 22, l.w, 8);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloatingLabel(text, colorHex = '#38bdf8') {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 70;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(7, 10, 18, 0.92)';
  ctx.beginPath();
  ctx.roundRect(6, 8, 348, 54, 14);
  ctx.fill();
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 180, 35);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.15, 0.42, 1);
  return sprite;
}

/**
 * Builds software-specific composite 3D hardware & software models.
 */
function buildSoftwareNodeMesh(node, col, highlighted) {
  const group = new THREE.Group();
  const hexStr = '#' + col.toString(16).padStart(6, '0');
  const opacity = highlighted ? 0.95 : 0.28;

  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.65,
    transparent: true,
    opacity,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: new THREE.Color(col),
    emissiveIntensity: highlighted ? 0.45 : 0.08,
    roughness: 0.25,
    metalness: 0.4,
    transparent: true,
    opacity,
  });

  if (node.kind === 'serverrack') {
    // 3-blade 3D Server Rack Cluster with LED strips
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.22, 3.3), chassisMat);
      blade.position.y = -0.26 + b * 0.28;
      group.add(blade);

      const led = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 0.06), accentMat);
      led.position.set(0, -0.26 + b * 0.28, 1.66);
      group.add(led);

      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(6.4, 0.22, 3.3)),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: highlighted ? 0.45 : 0.14 })
      );
      blade.add(edge);
    }
  } else if (node.kind === 'database') {
    // 3D Stacked Database Platter Cylinders
    for (let d = 0; d < 3; d++) {
      const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.24, 24), chassisMat);
      platter.position.y = -0.32 + d * 0.34;
      group.add(platter);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.03, 10, 28), accentMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.32 + d * 0.34;
      group.add(ring);
    }
  } else if (node.kind === 'browser' || node.kind === 'terminal') {
    // 3D Floating Screen / Code Window Monitor
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.02, 0.12), chassisMat);
    group.add(frame);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 0.88),
      new THREE.MeshBasicMaterial({ map: createScreenTexture(node.kind, hexStr), transparent: true, opacity })
    );
    screen.position.z = 0.065;
    group.add(screen);
    const backScreen = screen.clone();
    backScreen.rotation.y = Math.PI;
    backScreen.position.z = -0.065;
    group.add(backScreen);

    const rim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.55, 1.02, 0.12)),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: highlighted ? 0.75 : 0.2 })
    );
    frame.add(rim);
  } else {
    // 3D Python / Flask Microservice API Pod (hexagonal server core + glowing port rings)
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.85, 6), chassisMat);
    group.add(core);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 6), accentMat);
    topCap.position.y = 0.46;
    group.add(topCap);
    const midBand = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.035, 8, 6), accentMat);
    midBand.rotation.x = Math.PI / 2;
    group.add(midBand);
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.62, 0.62, 0.85, 6)),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: highlighted ? 0.65 : 0.2 })
    );
    core.add(wire);
  }

  return group;
}

/**
 * Interactive 3D Backend Service Topology & Live Request Simulator.
 */
export function initSystems3D({ canvas, onLog }) {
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
  const camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.1, 100);

  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  const key = new THREE.DirectionalLight(0xe0f2fe, 1.6);
  key.position.set(5, 8, 7);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x10b981, 1.3);
  rim.position.set(-6, 3, -5);
  scene.add(rim);

  const floorGrid = new THREE.GridHelper(14, 22, 0x0ea5e9, 0x1e293b);
  floorGrid.position.y = -2.35;
  floorGrid.material.transparent = true;
  floorGrid.material.opacity = 0.45;
  scene.add(floorGrid);

  const root = new THREE.Group();
  scene.add(root);

  let currentSys = 'video';
  let activeLayer = 'all';
  let autoOrbit = true;
  let anomalyMode = false;

  let theta = 0.35;
  let phi = 1.08;
  let dist = 11.4;
  let tTheta = theta;
  let tPhi = phi;

  const animatedGroups = [];
  const packets = [];

  function buildScene() {
    while (root.children.length > 0) {
      root.remove(root.children[0]);
    }
    animatedGroups.length = 0;
    packets.length = 0;

    const spec = SYSTEMS[currentSys];

    spec.nodes.forEach((n) => {
      const highlighted = activeLayer === 'all' || n.layer === activeLayer;
      const col = anomalyMode && n.layer === 'ops' ? 0xf59e0b : n.color;

      const modelGroup = buildSoftwareNodeMesh(n, col, highlighted);
      modelGroup.position.set(...n.pos);
      modelGroup.userData = { kind: n.kind };
      root.add(modelGroup);

      if (n.kind !== 'serverrack') {
        animatedGroups.push(modelGroup);
      }

      const hexStr = '#' + col.toString(16).padStart(6, '0');
      const sprite = createFloatingLabel(n.label, hexStr);
      sprite.position.set(n.pos[0], n.pos[1] + (n.kind === 'serverrack' ? 0.72 : 1.0), n.pos[2]);
      sprite.material.opacity = highlighted ? 1 : 0.35;
      root.add(sprite);
    });

    spec.links.forEach(([fromId, toId], i) => {
      const a = new THREE.Vector3(...spec.nodes.find((x) => x.id === fromId).pos);
      const b = new THREE.Vector3(...spec.nodes.find((x) => x.id === toId).pos);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      mid.y += 0.45;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);

      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: anomalyMode ? 0xf59e0b : 0x38bdf8,
        transparent: true,
        opacity: 0.42,
      });
      root.add(new THREE.Mesh(tubeGeo, tubeMat));

      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: anomalyMode ? 0xfbbf24 : 0x34d399 })
      );
      pkt.userData = { curve, offset: i * 0.22, speed: 0.35 };
      root.add(pkt);
      packets.push(pkt);
    });
  }

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const w = Math.max(rect.width, 300);
    const h = Math.max(rect.height, 360);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  buildScene();

  let dragging = false;
  let prev = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    prev = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture?.(e.pointerId);
  });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging) return;
      tTheta -= (e.clientX - prev.x) * 0.008;
      tPhi = THREE.MathUtils.clamp(tPhi - (e.clientY - prev.y) * 0.006, 0.35, 1.45);
      prev = { x: e.clientX, y: e.clientY };
    },
    { passive: true }
  );
  window.addEventListener('pointerup', () => {
    dragging = false;
  });
  window.addEventListener('resize', resize);

  let burstBoost = 0;
  let rafId = 0;
  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (autoOrbit && !dragging && !prefersReducedMotion) {
      tTheta += 0.0028;
    }

    theta += (tTheta - theta) * 0.08;
    phi += (tPhi - phi) * 0.08;

    camera.position.x = dist * Math.sin(phi) * Math.sin(theta);
    camera.position.y = dist * Math.cos(phi) + 0.3;
    camera.position.z = dist * Math.sin(phi) * Math.cos(theta);
    camera.lookAt(0, 0.1, 0);

    burstBoost *= 0.96;

    animatedGroups.forEach((grp, idx) => {
      if (!prefersReducedMotion) {
        if (grp.userData.kind === 'api' || grp.userData.kind === 'database') {
          grp.rotation.y = t * 0.32 + idx;
        } else {
          grp.rotation.y = Math.sin(t * 0.6 + idx) * 0.25;
        }
      }
    });

    packets.forEach((p) => {
      const u = (t * (p.userData.speed + burstBoost) + p.userData.offset) % 1;
      p.position.copy(p.userData.curve.getPoint(u));
    });

    renderer.render(scene, camera);
  }
  animate();

  return {
    setSystem(key) {
      if (!SYSTEMS[key]) return;
      currentSys = key;
      anomalyMode = false;
      buildScene();
      if (onLog) onLog(SYSTEMS[key].logs.normal);
    },
    setLayer(layer) {
      activeLayer = layer;
      buildScene();
    },
    setAutoOrbit(val) {
      autoOrbit = Boolean(val);
    },
    triggerBurst() {
      anomalyMode = false;
      burstBoost = 1.45;
      buildScene();
      if (onLog) onLog(SYSTEMS[currentSys].logs.normal);
    },
    triggerAnomaly() {
      anomalyMode = true;
      burstBoost = 0.6;
      buildScene();
      if (onLog) onLog(SYSTEMS[currentSys].logs.anomaly);
    },
    resetCamera() {
      tTheta = 0.35;
      tPhi = 1.08;
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
