import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const TEXTURE_URLS = {
  surface: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
  bump: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_normal_2048.jpg',
  specular: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg',
  night: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_lights_2048.png',
  clouds: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png'
};

// Magic Numbers Extracted to Constants
const GLOBE_RADIUS = 1;
const ATMOSPHERE_RADIUS = 1.15;
const ATMOSPHERE_OPACITY = 0.08;
const SPECULAR_COLOR = 0x4488aa;
const ATMOSPHERE_COLOR = 0x00aaff;

// Helper Functions
function setupSceneAndRenderers(mountRef) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 2.8;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.domElement.setAttribute('aria-label', 'Interactive 3D Earth showing real-time carbon data');
  renderer.domElement.style.outline = 'none';

  const css2DRenderer = new CSS2DRenderer();
  css2DRenderer.setSize(window.innerWidth, window.innerHeight);
  css2DRenderer.domElement.style.position = 'absolute';
  css2DRenderer.domElement.style.top = '0px';
  css2DRenderer.domElement.style.pointerEvents = 'none';

  mountRef.current.innerHTML = '';
  mountRef.current.appendChild(renderer.domElement);
  mountRef.current.appendChild(css2DRenderer.domElement);

  return { scene, camera, renderer, css2DRenderer };
}

function setupLighting(scene) {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 2.0);
  directionalLight.position.set(5, 5, 5);
  scene.add(directionalLight);
}

function createEarthMesh(surfaceMap, bumpMap, specularMap, addDisposable) {
  const sphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
  addDisposable(sphereGeo);

  const earthMat = new THREE.MeshPhongMaterial({
    map: surfaceMap,
    bumpMap: bumpMap,
    bumpScale: 0.08,
    specularMap: specularMap,
    specular: new THREE.Color(SPECULAR_COLOR)
  });
  addDisposable(earthMat);
  return new THREE.Mesh(sphereGeo, earthMat);
}

function createNightMesh(nightMap, addDisposable) {
  const nightMat = new THREE.MeshBasicMaterial({
    map: nightMap,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.8
  });
  addDisposable(nightMat);
  const nightMesh = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS + 0.001, 64, 64), nightMat);
  addDisposable(nightMesh.geometry);
  return nightMesh;
}

function createAtmosphereMesh(addDisposable) {
  const atmosMat = new THREE.MeshBasicMaterial({
    color: ATMOSPHERE_COLOR,
    transparent: true,
    opacity: ATMOSPHERE_OPACITY,
    side: THREE.BackSide
  });
  addDisposable(atmosMat);
  const atmosMesh = new THREE.Mesh(new THREE.SphereGeometry(ATMOSPHERE_RADIUS, 64, 64), atmosMat);
  addDisposable(atmosMesh.geometry);
  return atmosMesh;
}

function createOrbitalRings(scene, addDisposable, satelliteData) {
  const rings = [
    { color: 0x00F5FF, rotX: Math.PI * 0.42, rotZ: 0 },
    { color: 0x00FF88, rotX: Math.PI * 0.42, rotZ: Math.PI * 0.33 },
    { color: 0x7C3AED, rotX: Math.PI * 0.42, rotZ: Math.PI * 0.66 }
  ];

  const torusGeo = new THREE.TorusGeometry(1.6, 0.004, 16, 100);
  addDisposable(torusGeo);
  
  const satelliteGeo = new THREE.SphereGeometry(0.025, 16, 16);
  addDisposable(satelliteGeo);

  rings.forEach(ring => {
    const ringGroup = new THREE.Group();
    ringGroup.rotation.x = ring.rotX;
    ringGroup.rotation.z = ring.rotZ;

    const ringMat = new THREE.MeshBasicMaterial({ color: ring.color, transparent: true, opacity: 0.3 });
    addDisposable(ringMat);
    ringGroup.add(new THREE.Mesh(torusGeo, ringMat));

    const lineMat = new THREE.LineBasicMaterial({ color: ring.color, transparent: true, opacity: 0.8 });
    addDisposable(lineMat);
    const edges = new THREE.EdgesGeometry(torusGeo);
    addDisposable(edges);
    ringGroup.add(new THREE.LineSegments(edges, lineMat));

    const satMat = new THREE.MeshBasicMaterial({ color: ring.color });
    addDisposable(satMat);
    const satellite = new THREE.Mesh(satelliteGeo, satMat);
    ringGroup.add(satellite);

    const trailPoints = [];
    for(let i=0; i<30; i++) trailPoints.push(new THREE.Vector3(1.6, 0, 0));
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPoints);
    addDisposable(trailGeo);
    const trailLine = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({
      color: ring.color, transparent: true, opacity: 0.5
    }));
    addDisposable(trailLine.material);
    ringGroup.add(trailLine);

    scene.add(ringGroup);

    satelliteData.push({
      satellite, trailGeo, trailPoints,
      offset: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 0.5
    });
  });
}

function createDataLabels(earthGroup) {
  const createLabel = (text, color, lat, lon) => {
    const div = document.createElement('div');
    div.textContent = text;
    div.style.background = 'rgba(2, 8, 23, 0.6)';
    div.style.border = `1px solid ${color}40`;
    div.style.color = color;
    div.style.font = '11px "JetBrains Mono", monospace';
    div.style.padding = '4px 12px';
    div.style.borderRadius = '4px';
    div.style.whiteSpace = 'nowrap';
    div.style.backdropFilter = 'blur(4px)';

    const label = new CSS2DObject(div);
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const r = 1.05;

    label.position.set(
      -(r * Math.sin(phi) * Math.cos(theta)),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );

    return { label, div };
  };

  const labels = [
    createLabel('CO₂ 424ppm', '#00F5FF', 10, 70), // Mid-Right
    createLabel('+2.1°C', '#fbbf24', 10, -70), // Mid-Left
    createLabel('Global Risk: High', '#ef4444', 55, 0) // Upper-Center
  ];

  labels.forEach(({ label }) => earthGroup.add(label));
}

export default function EarthGlobe() {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    let animationFrameId;
    let isDisposed = false;

    const { scene, camera, renderer, css2DRenderer } = setupSceneAndRenderers(mountRef);
    setupLighting(scene);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      css2DRenderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const disposables = {
      geometries: [], materials: [], textures: []
    };

    const addDisposable = (obj) => {
      if (obj.isGeometry) disposables.geometries.push(obj);
      if (obj.isMaterial) disposables.materials.push(obj);
      if (obj.isTexture) disposables.textures.push(obj);
    };

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');
    const loadTexture = (url) => {
      return new Promise((resolve, reject) => {
        textureLoader.load(
          url,
          (texture) => { addDisposable(texture); resolve(texture); },
          undefined,
          (err) => reject(err)
        );
      });
    };

    Promise.all([
      loadTexture(TEXTURE_URLS.surface),
      loadTexture(TEXTURE_URLS.bump),
      loadTexture(TEXTURE_URLS.specular),
      loadTexture(TEXTURE_URLS.night),
      loadTexture(TEXTURE_URLS.clouds)
    ]).then(([surfaceMap, bumpMap, specularMap, nightMap, cloudsMap]) => {
      if (isDisposed) return;
      setLoading(false);

      const earthGroup = new THREE.Group();
      scene.add(earthGroup);

      earthGroup.add(createEarthMesh(surfaceMap, bumpMap, specularMap, addDisposable));
      earthGroup.add(createNightMesh(nightMap, addDisposable));
      earthGroup.add(createAtmosphereMesh(addDisposable));

      const satelliteData = [];
      createOrbitalRings(scene, addDisposable, satelliteData);
      createDataLabels(earthGroup);

      // --- Interaction ---
      let isDragging = false;
      let previousMousePosition = { x: 0, y: 0 };
      let targetRotation = { x: 0, y: 0 };
      let isHovering = false;

      const handleMouseDown = (e) => { isDragging = true; };
      const handleMouseMove = (e) => {
        if (isDragging) {
          targetRotation.y += (e.offsetX - previousMousePosition.x) * 0.005;
          targetRotation.x += (e.offsetY - previousMousePosition.y) * 0.005;
          targetRotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, targetRotation.x));
        }
        previousMousePosition = { x: e.offsetX, y: e.offsetY };
      };
      const handleMouseUp = () => { isDragging = false; };
      const handleMouseEnter = () => { isHovering = true; };
      const handleMouseLeave = () => { isHovering = false; isDragging = false; };

      renderer.domElement.addEventListener('mousedown', handleMouseDown);
      renderer.domElement.addEventListener('mousemove', handleMouseMove);
      renderer.domElement.addEventListener('mouseup', handleMouseUp);
      renderer.domElement.addEventListener('mouseenter', handleMouseEnter);
      renderer.domElement.addEventListener('mouseleave', handleMouseLeave);

      // --- Animation Loop ---
      const clock = new THREE.Clock();
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const animate = () => {
        if (isDisposed) return;
        animationFrameId = requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        if (!prefersReducedMotion) {
          const rotSpeed = isHovering && !isDragging ? 0.0018 * 0.4 : 0.0018;
          if (!isDragging) {
            targetRotation.y += rotSpeed;
            targetRotation.x += (0 - targetRotation.x) * 0.05;
          }
          earthGroup.rotation.y += (targetRotation.y - earthGroup.rotation.y) * 0.1;
          earthGroup.rotation.x += (targetRotation.x - earthGroup.rotation.x) * 0.1;

          satelliteData.forEach(data => {
            const t = time * data.speed + data.offset;
            const x = Math.cos(t) * 1.6;
            const y = Math.sin(t) * 1.6;
            data.satellite.position.set(x, y, 0);
            data.trailPoints.pop();
            data.trailPoints.unshift(new THREE.Vector3(x, y, 0));
            data.trailGeo.setFromPoints(data.trailPoints);
          });
        } else {
          earthGroup.rotation.y = targetRotation.y;
          earthGroup.rotation.x = targetRotation.x;
        }

        renderer.render(scene, camera);
        css2DRenderer.render(scene, camera);
      };

      animate();

      disposables.cleanupEvents = () => {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        renderer.domElement.removeEventListener('mouseup', handleMouseUp);
        renderer.domElement.removeEventListener('mouseenter', handleMouseEnter);
        renderer.domElement.removeEventListener('mouseleave', handleMouseLeave);
      };
    }).catch(err => {
      console.error('Error loading 3D Earth dependencies:', err);
      if (!isDisposed) {
        setHasError(true);
        setLoading(false);
      }
    });

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (disposables.cleanupEvents) disposables.cleanupEvents();
      disposables.geometries.forEach(g => g.dispose());
      disposables.materials.forEach(m => m.dispose());
      disposables.textures.forEach(t => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      pointerEvents: 'none'
    }}>
      {hasError ? (
        <div style={{
          position: 'absolute', inset: '40px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, #00F5FF 0%, #020817 80%)',
          boxShadow: 'inset -20px -20px 40px rgba(0,0,0,0.8), 0 0 40px rgba(0, 245, 255, 0.4)'
        }}>
          <div style={{
            position: 'absolute', inset: '-100px',
            background: 'repeating-radial-gradient(rgba(0, 245, 255, 0.1) 0, rgba(0, 245, 255, 0.2) 20px, transparent 20px, transparent 40px)',
            animation: 'earthRotate 20s linear infinite',
            opacity: 0.5,
            borderRadius: '50%'
          }} />
        </div>
      ) : (
        <>
          {loading && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{
                width: 40, height: 40,
                borderRadius: '50%',
                background: 'rgba(0, 245, 255, 0.5)',
                boxShadow: '0 0 20px #00F5FF',
                animation: 'pulse-sphere 1.5s infinite'
              }} />
            </div>
          )}
          <div ref={mountRef} style={{ width: '100%', height: '100%', position: 'relative', pointerEvents: 'auto' }} />
        </>
      )}
    </div>
  );
}

