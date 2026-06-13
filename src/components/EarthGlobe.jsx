import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const TEXTURE_URLS = {
  surface: 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
  bump: 'https://unpkg.com/three-globe/example/img/earth-topology.png',
  specular: 'https://unpkg.com/three-globe/example/img/earth-water.png',
  night: 'https://unpkg.com/three-globe/example/img/earth-night.jpg',
  clouds: 'https://unpkg.com/three-globe/example/img/earth-clouds.png'
};

export default function EarthGlobe() {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!mountRef.current) return;

    let animationFrameId;
    let isDisposed = false;

    // --- Scene Setup ---
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 2.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(420, 420);
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Earth showing real-time carbon data');
    renderer.domElement.style.outline = 'none';

    const css2DRenderer = new CSS2DRenderer();
    css2DRenderer.setSize(420, 420);
    css2DRenderer.domElement.style.position = 'absolute';
    css2DRenderer.domElement.style.top = '0px';
    css2DRenderer.domElement.style.pointerEvents = 'none';

    // Cleanup and Mount
    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);
    mountRef.current.appendChild(css2DRenderer.domElement);

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.8);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    // --- Geometries & Materials Storage for Cleanup ---
    const disposables = {
      geometries: [],
      materials: [],
      textures: []
    };

    const addDisposable = (obj) => {
      if (obj.isGeometry) disposables.geometries.push(obj);
      if (obj.isMaterial) disposables.materials.push(obj);
      if (obj.isTexture) disposables.textures.push(obj);
    };

    // Load Textures
    const textureLoader = new THREE.TextureLoader();
    const loadTexture = (url) => {
      return new Promise((resolve) => {
        textureLoader.load(url, (texture) => {
          addDisposable(texture);
          resolve(texture);
        });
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

      // --- Earth Sphere ---
      const sphereGeo = new THREE.SphereGeometry(1, 64, 64);
      addDisposable(sphereGeo);

      const earthMat = new THREE.MeshPhongMaterial({
        map: surfaceMap,
        bumpMap: bumpMap,
        bumpScale: 0.08,
        specularMap: specularMap,
        specular: new THREE.Color(0x4488aa)
      });
      addDisposable(earthMat);
      const earthMesh = new THREE.Mesh(sphereGeo, earthMat);
      earthGroup.add(earthMesh);

      // --- Night Side ---
      const nightMat = new THREE.MeshBasicMaterial({
        map: nightMap,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.8
      });
      addDisposable(nightMat);
      const nightMesh = new THREE.Mesh(new THREE.SphereGeometry(1.001, 64, 64), nightMat);
      addDisposable(nightMesh.geometry);
      earthGroup.add(nightMesh);

      // --- Clouds ---
      const cloudsMat = new THREE.MeshPhongMaterial({
        map: cloudsMap,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      addDisposable(cloudsMat);
      const cloudsMesh = new THREE.Mesh(new THREE.SphereGeometry(1.02, 64, 64), cloudsMat);
      addDisposable(cloudsMesh.geometry);
      earthGroup.add(cloudsMesh);

      // --- Atmosphere Glow ---
      const atmosMat = new THREE.MeshBasicMaterial({
        color: 0x00aaff,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide
      });
      addDisposable(atmosMat);
      const atmosMesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 64, 64), atmosMat);
      addDisposable(atmosMesh.geometry);
      earthGroup.add(atmosMesh);

      // --- Orbital Rings & Satellites ---
      const rings = [
        { color: 0x00F5FF, rotX: Math.PI * 0.42, rotZ: 0 },
        { color: 0x00FF88, rotX: Math.PI * 0.42, rotZ: Math.PI * 0.33 },
        { color: 0x7C3AED, rotX: Math.PI * 0.42, rotZ: Math.PI * 0.66 }
      ];

      const torusGeo = new THREE.TorusGeometry(1.6, 0.004, 16, 100);
      addDisposable(torusGeo);
      
      const satelliteGeo = new THREE.SphereGeometry(0.025, 16, 16);
      addDisposable(satelliteGeo);

      const satelliteData = [];

      rings.forEach(ring => {
        const ringGroup = new THREE.Group();
        ringGroup.rotation.x = ring.rotX;
        ringGroup.rotation.z = ring.rotZ;

        // Ring Mesh
        const ringMat = new THREE.MeshBasicMaterial({ color: ring.color, transparent: true, opacity: 0.3 });
        addDisposable(ringMat);
        const ringMesh = new THREE.Mesh(torusGeo, ringMat);
        ringGroup.add(ringMesh);

        // Crisp Edges
        const lineMat = new THREE.LineBasicMaterial({ color: ring.color, transparent: true, opacity: 0.8 });
        addDisposable(lineMat);
        const edges = new THREE.EdgesGeometry(torusGeo);
        addDisposable(edges);
        const line = new THREE.LineSegments(edges, lineMat);
        ringGroup.add(line);

        // Satellite
        const satMat = new THREE.MeshBasicMaterial({ color: ring.color });
        addDisposable(satMat);
        const satellite = new THREE.Mesh(satelliteGeo, satMat);
        ringGroup.add(satellite);

        // Trail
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
          satellite,
          trailGeo,
          trailPoints,
          offset: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 0.5
        });
      });

      // --- Data Tag Overlays (CSS2D) ---
      const createLabel = (text, color, lat, lon) => {
        const div = document.createElement('div');
        div.textContent = text;
        div.style.background = 'rgba(0,0,0,0.7)';
        div.style.border = `1px solid ${color}`;
        div.style.color = color;
        div.style.fontFamily = 'JetBrains Mono, monospace';
        div.style.fontSize = '11px';
        div.style.padding = '4px 10px';
        div.style.borderRadius = '4px';
        div.style.whiteSpace = 'nowrap';
        div.style.backdropFilter = 'blur(4px)';

        const label = new CSS2DObject(div);
        
        // Convert lat/lon to 3D Cartesian coordinates
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);
        const r = 1.05; // Slightly above surface

        label.position.set(
          -(r * Math.sin(phi) * Math.cos(theta)),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.sin(theta)
        );

        return { label, div };
      };

      const labels = [
        createLabel('CO₂ 424ppm', '#00F5FF', 50, 10), // Europe
        createLabel('+2.1°C', '#fbbf24', 30, 100), // Asia
        createLabel('Global Risk: High', '#ef4444', 40, -100) // Americas
      ];

      labels.forEach(({ label }) => earthGroup.add(label));

      // --- Interaction ---
      let isDragging = false;
      let previousMousePosition = { x: 0, y: 0 };
      let targetRotation = { x: 0, y: 0 };
      let isHovering = false;

      const handleMouseDown = (e) => {
        isDragging = true;
      };

      const handleMouseMove = (e) => {
        if (isDragging) {
          const deltaMove = {
            x: e.offsetX - previousMousePosition.x,
            y: e.offsetY - previousMousePosition.y
          };

          targetRotation.y += deltaMove.x * 0.005;
          targetRotation.x += deltaMove.y * 0.005;

          // Clamp vertical rotation
          targetRotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, targetRotation.x));
        }
        previousMousePosition = { x: e.offsetX, y: e.offsetY };
      };

      const handleMouseUp = () => {
        isDragging = false;
      };

      const handleMouseEnter = () => { isHovering = true; };
      const handleMouseLeave = () => { 
        isHovering = false;
        isDragging = false; 
      };

      renderer.domElement.addEventListener('mousedown', handleMouseDown);
      renderer.domElement.addEventListener('mousemove', handleMouseMove);
      renderer.domElement.addEventListener('mouseup', handleMouseUp);
      renderer.domElement.addEventListener('mouseenter', handleMouseEnter);
      renderer.domElement.addEventListener('mouseleave', handleMouseLeave);
      css2DRenderer.domElement.addEventListener('mousedown', handleMouseDown);
      css2DRenderer.domElement.addEventListener('mousemove', handleMouseMove);
      css2DRenderer.domElement.addEventListener('mouseup', handleMouseUp);

      // --- Animation Loop ---
      const clock = new THREE.Clock();
      
      // Check prefers-reduced-motion
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const animate = () => {
        if (isDisposed) return;
        animationFrameId = requestAnimationFrame(animate);

        const time = clock.getElapsedTime();

        if (!prefersReducedMotion) {
          // Independent Rotations
          const rotSpeed = isHovering && !isDragging ? 0.0018 * 0.4 : 0.0018;
          
          if (!isDragging) {
            targetRotation.y += rotSpeed;
            // slowly return X to 0 if not dragging
            targetRotation.x += (0 - targetRotation.x) * 0.05;
          }

          // Smoothly lerp to target
          earthGroup.rotation.y += (targetRotation.y - earthGroup.rotation.y) * 0.1;
          earthGroup.rotation.x += (targetRotation.x - earthGroup.rotation.x) * 0.1;

          cloudsMesh.rotation.y += 0.0003;

          // Update Satellites
          satelliteData.forEach(data => {
            const t = time * data.speed + data.offset;
            const x = Math.cos(t) * 1.6;
            const y = Math.sin(t) * 1.6;
            
            data.satellite.position.set(x, y, 0);

            // Update trail
            data.trailPoints.pop();
            data.trailPoints.unshift(new THREE.Vector3(x, y, 0));
            data.trailGeo.setFromPoints(data.trailPoints);
          });

          // Bob labels
          labels.forEach(({ div }, i) => {
            const offset = Math.sin(time * 2 + i) * 3;
            div.style.transform = `translateY(${offset}px)`;
          });
        } else {
          // If reduced motion, just set rotation to a good viewing angle
          earthGroup.rotation.y = targetRotation.y;
          earthGroup.rotation.x = targetRotation.x;
        }

        renderer.render(scene, camera);
        css2DRenderer.render(scene, camera);
      };

      animate();

      // Clean up event listeners on unmount (closure scope)
      disposables.cleanupEvents = () => {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        renderer.domElement.removeEventListener('mouseup', handleMouseUp);
        renderer.domElement.removeEventListener('mouseenter', handleMouseEnter);
        renderer.domElement.removeEventListener('mouseleave', handleMouseLeave);
        css2DRenderer.domElement.removeEventListener('mousedown', handleMouseDown);
        css2DRenderer.domElement.removeEventListener('mousemove', handleMouseMove);
        css2DRenderer.domElement.removeEventListener('mouseup', handleMouseUp);
      };
    });

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);
      
      if (disposables.cleanupEvents) disposables.cleanupEvents();
      
      disposables.geometries.forEach(g => g.dispose());
      disposables.materials.forEach(m => m.dispose());
      disposables.textures.forEach(t => t.dispose());
      
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: 420, height: 420, margin: '40px auto 60px' }}>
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
      <div ref={mountRef} style={{ width: '100%', height: '100%', position: 'relative' }} />
    </div>
  );
}
