import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Ultra-realistic cinematic Earth globe for the splash screen.
 * Uses separate textures for surface, topography (bump), oceans (specular),
 * night lights, and a separate cloud layer for depth and realism.
 */

const TEXTURE_URLS = {
  surface: 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
  bump: 'https://unpkg.com/three-globe/example/img/earth-topology.png',
  specular: 'https://unpkg.com/three-globe/example/img/earth-water.png',
  night: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_lights_2048.png',
  clouds: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png',
};

export default function SplashGlobe() {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    let animationFrameId;
    let isDisposed = false;

    const scene = new THREE.Scene();

    // Camera positioned to frame the globe in the upper-center
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    // Lowering the camera (negative Y) pushes the globe HIGHER on the screen
    camera.position.set(0, -0.4, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.outline = 'none';

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Realistic Lighting — soft ambient + directional sun
    scene.add(new THREE.AmbientLight(0x223344, 0.2));
    const sun = new THREE.DirectionalLight(0xffeedd, 2.0); // Brighter sun for realistic contrast
    sun.position.set(5, 3, 5);
    scene.add(sun);

    const disposables = { geometries: [], materials: [], textures: [] };
    const track = (obj) => {
      if (obj.isBufferGeometry) disposables.geometries.push(obj);
      if (obj.isMaterial) disposables.materials.push(obj);
      if (obj.isTexture) disposables.textures.push(obj);
    };

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const load = (url) => new Promise((res, rej) => {
      loader.load(url, (t) => { track(t); res(t); }, undefined, rej);
    });

    Promise.all([
      load(TEXTURE_URLS.surface),
      load(TEXTURE_URLS.bump),
      load(TEXTURE_URLS.specular),
      load(TEXTURE_URLS.night),
      load(TEXTURE_URLS.clouds),
    ]).then(([surfaceMap, bumpMap, specularMap, nightMap, cloudsMap]) => {
      if (isDisposed) return;
      setLoading(false);

      const earthGroup = new THREE.Group();
      // Realistic Earth tilt
      earthGroup.rotation.z = 23.5 * Math.PI / 180;
      scene.add(earthGroup);

      // --- Main Earth Solid ---
      const geo = new THREE.SphereGeometry(1, 64, 64);
      track(geo);
      const mat = new THREE.MeshPhongMaterial({
        map: surfaceMap,
        bumpMap: bumpMap,
        bumpScale: 0.015, // Subtle raised landmasses
        specularMap: specularMap,
        specular: new THREE.Color(0x334455), // Ocean reflections
        shininess: 25,
      });
      track(mat);
      earthGroup.add(new THREE.Mesh(geo, mat));

      // --- Cloud Layer (Separate floating layer for depth) ---
      const cloudGeo = new THREE.SphereGeometry(1.006, 64, 64);
      track(cloudGeo);
      const cloudMat = new THREE.MeshPhongMaterial({
        map: cloudsMap,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      track(cloudMat);
      const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
      earthGroup.add(cloudMesh);

      // --- Night Lights Layer ---
      const nightGeo = new THREE.SphereGeometry(1.002, 64, 64);
      track(nightGeo);
      const nightMat = new THREE.MeshBasicMaterial({
        map: nightMap,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.6,
      });
      track(nightMat);
      earthGroup.add(new THREE.Mesh(nightGeo, nightMat));

      // --- Outer Atmosphere glow ---
      const atmosGeo = new THREE.SphereGeometry(1.15, 64, 64);
      track(atmosGeo);
      const atmosMat = new THREE.MeshBasicMaterial({
        color: 0x4488ff,
        transparent: true,
        opacity: 0.04,
        side: THREE.BackSide,
      });
      track(atmosMat);
      earthGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

      // --- Thin Edge Rim glow ---
      const rimGeo = new THREE.SphereGeometry(1.03, 64, 64);
      track(rimGeo);
      const rimMat = new THREE.MeshBasicMaterial({
        color: 0x66aaff,
        transparent: true,
        opacity: 0.03,
        side: THREE.BackSide,
      });
      track(rimMat);
      earthGroup.add(new THREE.Mesh(rimGeo, rimMat));

      // --- Interaction ---
      let isDragging = false;
      let prevX = 0;
      let prevY = 0;
      let targetRot = { x: 0, y: 0 };
      let hovering = false;

      const onDown = () => { isDragging = true; };
      const onMove = (e) => {
        if (isDragging) {
          targetRot.y += (e.offsetX - prevX) * 0.005;
          targetRot.x += (e.offsetY - prevY) * 0.005;
          targetRot.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetRot.x));
        }
        prevX = e.offsetX;
        prevY = e.offsetY;
      };
      const onUp = () => { isDragging = false; };
      const onEnter = () => { hovering = true; };
      const onLeave = () => { hovering = false; isDragging = false; };

      const el = renderer.domElement;
      el.addEventListener('mousedown', onDown);
      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseup', onUp);
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);

      // --- Animation ---
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const animate = () => {
        if (isDisposed) return;
        animationFrameId = requestAnimationFrame(animate);

        if (!prefersReducedMotion) {
          const speed = hovering && !isDragging ? 0.0005 : 0.001;
          if (!isDragging) {
            targetRot.y += speed;
            targetRot.x += (0 - targetRot.x) * 0.05;
          }
          earthGroup.rotation.y += (targetRot.y - earthGroup.rotation.y) * 0.08;
          earthGroup.rotation.x += (targetRot.x - earthGroup.rotation.x) * 0.08;
          
          // Make clouds slowly rotate independently over the surface
          cloudMesh.rotation.y += 0.0002;
        }

        renderer.render(scene, camera);
      };
      animate();

      disposables.cleanup = () => {
        el.removeEventListener('mousedown', onDown);
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseup', onUp);
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      };
    }).catch((err) => {
      console.error('SplashGlobe texture loading error:', err);
      if (!isDisposed) { setHasError(true); setLoading(false); }
    });

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (disposables.cleanup) disposables.cleanup();
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      pointerEvents: 'none',
    }}>
      {hasError ? (
        <div style={{
          position: 'absolute',
          top: '10%', left: '50%',
          transform: 'translateX(-50%)',
          width: '400px', height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, #00F5FF 0%, #020817 80%)',
          boxShadow: 'inset -20px -20px 40px rgba(0,0,0,0.8), 0 0 60px rgba(0, 245, 255, 0.3)',
        }} />
      ) : (
        <>
          {loading && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{
                width: 40, height: 40,
                borderRadius: '50%',
                background: 'rgba(0, 245, 255, 0.5)',
                boxShadow: '0 0 20px #00F5FF',
                animation: 'pulse-sphere 1.5s infinite',
              }} />
            </div>
          )}
          <div ref={mountRef} style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            pointerEvents: 'auto',
          }} />
        </>
      )}
    </div>
  );
}
