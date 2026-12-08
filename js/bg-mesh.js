import * as THREE from 'three';

/**
 * Interactive 3D Contour Tide Ocean of Particles (Three.js GLSL Shader).
 * Renders rolling Gerstner-like wave contours on a pure #000000 background
 * with cursor parallax, pointer swell, and click-triggered wave ripples.
 */
export function initBackgroundMesh(canvas) {
  if (!canvas) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return null;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 4.4, 14.5);
  camera.lookAt(0, -0.35, -6.0);

  // Dense contour grid of ocean particles
  const cols = 152;
  const rows = 104;
  const total = cols * rows;
  const positions = new Float32Array(total * 3);
  const seeds = new Float32Array(total);

  const spanX = 52;
  const spanZ = 38;
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const vz = (r / (rows - 1)) * spanZ - 26.0;
    for (let c = 0; c < cols; c++) {
      const vx = ((c / (cols - 1)) - 0.5) * spanX;
      // Subtle jitter along contour rows prevents rigid moire grid artifacts
      const jx = (Math.sin(r * 12.9898 + c * 78.233) * 0.5) * 0.14;
      const jz = (Math.cos(r * 39.346 + c * 11.135) * 0.5) * 0.14;
      positions[idx * 3] = vx + jx;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = vz + jz;
      seeds[idx] = (Math.sin(c * 0.37 + r * 0.91) + 1.0) * 0.5;
      idx++;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, -4) },
    uPointerActive: { value: 0 },
    uRippleOrigin: { value: new THREE.Vector2(0, -4) },
    uRippleAge: { value: 99.0 },
    uPixelRatio: { value: pixelRatio },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uPointerActive;
      uniform vec2 uRippleOrigin;
      uniform float uRippleAge;
      uniform float uPixelRatio;

      varying float vFoam;
      varying float vDepthFade;
      varying float vRipple;
      varying float vSeed;

      void main() {
        vec3 pos = position;
        float t = uTime * 0.85;

        // Multi-directional Gerstner-inspired swells & contour choppiness
        float p1 = pos.x * 0.24 + pos.z * 0.18 + t * 1.15;
        float p2 = pos.x * -0.15 + pos.z * 0.31 - t * 0.92;
        float p3 = pos.x * 0.42 + pos.z * 0.48 + t * 1.55;
        float p4 = (pos.x * 0.11 - pos.z * 0.22) + t * 0.65;

        float h1 = sin(p1) * 0.68;
        float h2 = sin(p2) * 0.44;
        float h3 = sin(p3) * 0.22;
        float h4 = cos(p4) * 0.36;

        // Choppiness pinches peaks into crisp contour wave crests
        pos.x += (cos(p1) * 0.26 + cos(p2) * -0.14);
        pos.z += (cos(p1) * 0.22 + cos(p3) * 0.12);
        float waveY = h1 + h2 + h3 + h4;

        // Smooth interactive cursor swell
        float dPtr = length(pos.xz - uPointer);
        float swell = exp(-(dPtr * dPtr) / 14.0) * 1.05 * uPointerActive;

        // Click-triggered expanding ocean ripple ring
        float dRip = length(pos.xz - uRippleOrigin);
        float waveFront = uRippleAge * 8.5;
        float ringMask = exp(-abs(dRip - waveFront) * 0.55) * exp(-uRippleAge * 0.72);
        float ripple = sin(dRip * 2.2 - uRippleAge * 10.5) * 0.9 * ringMask;

        pos.y += waveY + swell + ripple - 1.35;

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPos;

        float normCrest = clamp((waveY + 1.1) / 2.3, 0.0, 1.0);
        vFoam = pow(normCrest, 1.6) + clamp(swell * 0.65, 0.0, 0.6);
        vRipple = clamp(ringMask * 1.25, 0.0, 1.0);
        vSeed = aSeed;

        // Horizon distance fog fading cleanly into pure #000000 black
        float farFade = smoothstep(-26.0, -7.5, pos.z);
        float nearFade = smoothstep(13.5, 6.5, pos.z);
        vDepthFade = farFade * nearFade;

        float sz = (22.0 + vFoam * 13.0 + vRipple * 10.0) * uPixelRatio / max(2.2, -mvPos.z);
        gl_PointSize = clamp(sz, 1.4, 5.2);
      }
    `,
    fragmentShader: `
      varying float vFoam;
      varying float vDepthFade;
      varying float vRipple;
      varying float vSeed;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        // Soft glowing particle halo
        float core = smoothstep(0.5, 0.06, d);
        float alpha = core * (0.24 + vFoam * 0.5 + vRipple * 0.35) * vDepthFade;

        vec3 deepTide = vec3(0.04, 0.24, 0.38);
        vec3 cyanCrest = vec3(0.22, 0.74, 0.97);
        vec3 emeraldWave = vec3(0.20, 0.83, 0.60);
        vec3 foamWhite = vec3(0.86, 0.96, 1.0);

        vec3 col = mix(deepTide, cyanCrest, clamp(vFoam * 0.95, 0.0, 1.0));
        col = mix(col, emeraldWave, clamp(vSeed * 0.38 * vFoam + vRipple * 0.6, 0.0, 0.75));
        col = mix(col, foamWhite, smoothstep(0.82, 1.35, vFoam + vRipple * 0.5) * 0.65);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
      }
    `,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // Project pointer onto y=0 ocean plane for accurate swell & ripple placement
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const oceanPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.35);
  const hitPoint = new THREE.Vector3();

  let targetCamX = 0;
  let targetCamY = 4.4;
  let targetPtrActive = 0;
  let lastClickTime = -999;

  const projectToOcean = (clientX, clientY) => {
    ndc.x = (clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.ray.intersectPlane(oceanPlane, hitPoint)) {
      uniforms.uPointer.value.set(
        Math.max(-24, Math.min(24, hitPoint.x)),
        Math.max(-24, Math.min(10, hitPoint.z))
      );
      targetPtrActive = 1.0;
    }
  };

  const onMove = (e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    targetCamX = nx * 2.1;
    targetCamY = 4.4 - ny * 0.9;
    projectToOcean(e.clientX, e.clientY);
  };

  const onDown = (e) => {
    projectToOcean(e.clientX, e.clientY);
    uniforms.uRippleOrigin.value.copy(uniforms.uPointer.value);
    lastClickTime = clock.getElapsedTime();
  };

  const onLeave = () => {
    targetPtrActive = 0;
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('mouseleave', onLeave);

  const onResize = () => {
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    uniforms.uPixelRatio.value = pr;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  window.addEventListener('resize', onResize);

  let rafId = 0;
  const clock = new THREE.Clock();

  function animate() {
    rafId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      uniforms.uTime.value = t;
      uniforms.uPointerActive.value += (targetPtrActive - uniforms.uPointerActive.value) * 0.08;
      uniforms.uRippleAge.value = lastClickTime >= 0 ? Math.min(99.0, t - lastClickTime) : 99.0;

      camera.position.x += (targetCamX - camera.position.x) * 0.045;
      camera.position.y += (targetCamY - camera.position.y) * 0.045;
      camera.lookAt(camera.position.x * 0.25, -0.35, -6.0);
    }

    renderer.render(scene, camera);
  }
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    document.removeEventListener('mouseleave', onLeave);
    window.removeEventListener('resize', onResize);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
