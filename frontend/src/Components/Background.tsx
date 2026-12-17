import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const MAX_TRAILS = 128;

const VignetteAberrationShader = {
  uniforms: {
    tDiffuse: { value: null },
    shiftAmount: { value: 0.0028 },
    vignetteRadius: { value: 0.38 },
    vignetteSoftness: { value: 0.42 },
    uEdgeTint: { value: new THREE.Color("#e8edff") },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float shiftAmount;
    uniform float vignetteRadius;
    uniform float vignetteSoftness;
    uniform vec3 uEdgeTint;
    varying vec2 vUv;

    void main() {
      vec2 center = vec2(0.5);
      float dist = distance(vUv, center);
      float horzQuadrant = sign(vUv.x - center.x);
      float vertQuadrant = sign(vUv.y - center.y);

      float vignetteFactor = smoothstep(vignetteRadius, vignetteRadius + vignetteSoftness, dist);
      float currentShift = shiftAmount * vignetteFactor;

      float r = texture2D(tDiffuse, vUv + vec2(currentShift * horzQuadrant, currentShift * vertQuadrant)).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - vec2(currentShift * horzQuadrant, currentShift * vertQuadrant)).b;

      vec3 rgb = vec3(r, g, b);
      gl_FragColor = vec4(mix(rgb, rgb * uEdgeTint, vignetteFactor * 0.45), 1.0);
    }
  `,
};

function injectWaveVertexShader(shader: string): string {
  return shader
    .replace(
      "#include <common>",
      `#include <common>
      varying float vHeight;
      varying vec2 vWorldXZ;
      attribute vec2 aOffset;
      uniform sampler2D uTrailTexture;
      uniform int       uTrailCount;
      uniform float     uWaveSpeed;
      uniform float     uWaveFreq;
      uniform float     uWaveWidth;
      uniform float     uFadeTime;
      uniform float     uAmplitude;
      uniform float     uJitter;
      uniform float     uMaxHeight;

      vec2 hash2( vec2 p ) {
        p = vec2( dot( p, vec2( 127.1, 311.7 ) ), dot( p, vec2( 269.5, 183.3 ) ) );
        return fract( sin( p ) * 43758.5453123 ) - 0.5;
      }`
    )
    .replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>

      vHeight = 0.0;
      vWorldXZ = aOffset;

      if ( position.y > 0.0 ) {
        vec2 jitter  = hash2( aOffset ) * uJitter;
        vec2 worldXZ = aOffset + jitter;
        float waveHeight  = 0.0;
        float totalWeight = 0.0;

        for ( int i = 0; i < uTrailCount; i++ ) {
          vec4 td = texture2D( uTrailTexture, vec2( ( float(i) + 0.5 ) / 128.0, 0.5 ) );
          float dist      = length( worldXZ - td.rg );
          float wavefront = uWaveSpeed * td.b;
          float relDist   = dist - wavefront;

          float window = exp( -( relDist * relDist ) / ( uWaveWidth * uWaveWidth ) );
          float fade   = exp( -td.b / uFadeTime );
          float atten  = 1.0 / ( 1.0 + dist * 0.1 );
          float weight = fade * window * atten * td.a;

          waveHeight  += weight * cos( uWaveFreq * relDist );
          totalWeight += weight;
        }

        waveHeight /= max( totalWeight, 1.0 );

        float displacement = clamp( waveHeight * uAmplitude, -uMaxHeight, uMaxHeight );
        transformed.y += displacement;
        vHeight = displacement;
      }`
    );
}

export interface WaveGridBackgroundProps {
  children?: React.ReactNode;
  className?: string;
  gridSize?: number;
  colorBase?: string;
  colorHigh?: string;
  colorAccent?: string;
  keyLightColor?: string;
  fillLightColor?: string;
  vignetteTint?: string;
  waveAmplitude?: number;
  waveSpeed?: number;
  waveFrequency?: number;
  waveWidth?: number;
  waveMaxHeight?: number;
  waveJitter?: number;
  autoAnimate?: boolean;
  vignette?: boolean;
}

interface TrailPoint {
  x: number;
  z: number;
  age: number;
  distDelta: number;
}

export function WaveGridBackground({
  children,
  className = "",
  gridSize = 40,
  colorBase = "#eef3ff",
  colorHigh = "#6382ff",
  colorAccent = "#ff9b71",
  keyLightColor = "#ffffff",
  fillLightColor = "#ffd8c7",
  vignetteTint = "#e8edff",
  waveAmplitude = 0.42,
  waveSpeed = 6,
  waveFrequency = 1.2,
  waveWidth = 3,
  waveMaxHeight = 0.42,
  waveJitter = 0.2,
  autoAnimate = true,
  vignette = true,
}: WaveGridBackgroundProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile" | "small-mobile">(() => {
    if (typeof window === "undefined") return "desktop";
    if (window.matchMedia("(max-width: 480px)").matches) return "small-mobile";
    if (window.matchMedia("(max-width: 768px)").matches) return "mobile";
    return "desktop";
  });

  useEffect(() => {
    const smallMq = window.matchMedia("(max-width: 480px)");
    const mobileMq = window.matchMedia("(max-width: 768px)");
    const syncViewportMode = () => {
      if (smallMq.matches) setViewportMode("small-mobile");
      else if (mobileMq.matches) setViewportMode("mobile");
      else setViewportMode("desktop");
    };
    syncViewportMode();
    smallMq.addEventListener("change", syncViewportMode);
    mobileMq.addEventListener("change", syncViewportMode);
    return () => {
      smallMq.removeEventListener("change", syncViewportMode);
      mobileMq.removeEventListener("change", syncViewportMode);
    };
  }, []);

  const livePropsRef = useRef({
    colorBase,
    colorHigh,
    colorAccent,
    keyLightColor,
    fillLightColor,
    vignetteTint,
    waveAmplitude,
    waveSpeed,
    waveFrequency,
    waveWidth,
    waveMaxHeight,
    waveJitter,
    autoAnimate,
  });

  useEffect(() => {
    livePropsRef.current = {
      colorBase,
      colorHigh,
      colorAccent,
      keyLightColor,
      fillLightColor,
      vignetteTint,
      waveAmplitude,
      waveSpeed,
      waveFrequency,
      waveWidth,
      waveMaxHeight,
      waveJitter,
      autoAnimate,
    };
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    const isMobile = viewportMode !== "desktop";
    const isSmallMobile = viewportMode === "small-mobile";
    const isMobileOrTouch = isMobile || isTouchDevice;
    const effectiveGridSize = isSmallMobile
      ? Math.min(gridSize, 22)
      : isMobileOrTouch
        ? Math.min(gridSize, 26)
        : gridSize;
    const boxSize = 0.8;
    const spacing = 0.815;
    const gridBounds = effectiveGridSize * spacing;
    const useShadows = !isMobileOrTouch && !prefersReducedMotion;
    const useComposer = !isMobileOrTouch && !prefersReducedMotion;

    const getSize = () => ({
      width: container.clientWidth || 1,
      height: container.clientHeight || 1,
      pixelRatio: Math.min(window.devicePixelRatio || 1, isMobileOrTouch ? 1.5 : 2),
    });

    let size = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#dfe8ff");

    const maxTiltX = isMobile ? Math.PI * 0.015 : Math.PI * 0.025;
    const maxTiltY = isMobile ? Math.PI * 0.02 : Math.PI * 0.04;
    const targetLook = new THREE.Vector2(0, 0);
    const currentLook = new THREE.Vector2(0, 0);

    const cameraFov = isSmallMobile ? 46 : isMobile ? 43 : 40;
    const camera = new THREE.PerspectiveCamera(cameraFov, size.width / size.height, 0.1, 500);
    let camDist = 12;

    const colorUniforms = {
      uColorBase: { value: new THREE.Color(colorBase) },
      uColorHigh: { value: new THREE.Color(colorHigh) },
      uColorAccent: { value: new THREE.Color(colorAccent) },
      uHalfBounds: { value: gridBounds * 0.5 },
    };

    const updateCameraDistance = () => {
      const halfFovV = THREE.MathUtils.degToRad(camera.fov) / 2;
      const halfFovH = Math.atan(Math.tan(halfFovV) * camera.aspect);
      const halfBounds = gridBounds / 2;
      camDist = Math.min(halfBounds / Math.tan(halfFovV), halfBounds / Math.tan(halfFovH)) * 0.9 + 1.5;
      const visibleHalfW = camDist * Math.tan(halfFovH);
      colorUniforms.uHalfBounds.value = Math.min(halfBounds, Math.max(visibleHalfW, halfBounds * 0.35));
    };

    const updateCameraTransform = (lx: number, ly: number) => {
      const pitch = ly * maxTiltX;
      const yaw = lx * maxTiltY;
      camera.position.set(
        -camDist * Math.cos(pitch) * Math.sin(yaw),
        camDist * Math.cos(pitch) * Math.cos(yaw),
        camDist * Math.sin(pitch)
      );
      camera.up.set(0, 0, -1);
      camera.lookAt(0, 0, 0);
    };

    updateCameraDistance();
    updateCameraTransform(0, 0);
    scene.add(camera);

    const ambientLight = new THREE.AmbientLight("#eef3ff", 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(keyLightColor, 2.15);
    keyLight.position.set(-18, 14, 8);
    keyLight.castShadow = useShadows;
    if (useShadows) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.radius = 6;
      keyLight.shadow.camera.near = 0.1;
      keyLight.shadow.camera.far = 60;
    }
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 22;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.bias = 1e-4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(fillLightColor, 1.15);
    fillLight.position.set(16, 8, -4);
    scene.add(fillLight);

    const trailData = new Float32Array(MAX_TRAILS * 4);
    const trailTexture = new THREE.DataTexture(
      trailData,
      MAX_TRAILS,
      1,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    trailTexture.needsUpdate = true;

    const waveUniforms = {
      uTrailTexture: { value: trailTexture },
      uTrailCount: { value: 0 },
      uFadeTime: { value: 2 },
      uWaveSpeed: { value: waveSpeed },
      uWaveFreq: { value: waveFrequency },
      uWaveWidth: { value: waveWidth },
      uAmplitude: { value: waveAmplitude },
      uJitter: { value: waveJitter },
      uMaxHeight: { value: waveMaxHeight },
    };

    const trails: TrailPoint[] = [];
    let lastHit: { x: number; z: number } | null = null;
    let idleTimer = 0;
    let autoSpawnTimer = 0;
    let isAutoMode = true;

    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(gridBounds, gridBounds),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, visible: false })
    );
    hitPlane.rotation.x = -Math.PI / 2;
    hitPlane.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const resetPointer = () => {
      targetLook.set(0, 0);
      lastHit = null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      if (
        !rect.width ||
        !rect.height ||
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        resetPointer();
        return;
      }

      pointerNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      targetLook.copy(pointerNdc);
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObject(hitPlane);
      if (hits.length === 0) return;

      const { x, z } = hits[0].point;
      let distDelta = 0;
      if (lastHit) {
        const dx = x - lastHit.x;
        const dz = z - lastHit.z;
        distDelta = Math.sqrt(dx * dx + dz * dz);
        if (distDelta < 0.12) return;
      }

      if (trails.length >= MAX_TRAILS) trails.shift();
      trails.push({ x, z, age: 0, distDelta });
      lastHit = { x, z };
      idleTimer = 0;
      isAutoMode = false;
      autoSpawnTimer = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", resetPointer);

    const spawnAmbientRipple = () => {
      const x = (Math.random() * 0.6 - 0.3) * gridBounds;
      const z = (Math.random() * 0.6 - 0.3) * gridBounds;
      const strength = 0.8 + Math.random() * 0.25;
      if (trails.length >= MAX_TRAILS) trails.shift();
      trails.push({ x, z, age: 0, distDelta: strength });
    };

    spawnAmbientRipple();
    spawnAmbientRipple();

    const updateTrails = (dt: number) => {
      for (let i = trails.length - 1; i >= 0; i--) {
        trails[i].age += dt;
        if (trails[i].age > 8) trails.splice(i, 1);
      }

      idleTimer += dt;
      if (idleTimer >= 2.5 && !isAutoMode && livePropsRef.current.autoAnimate) {
        isAutoMode = true;
        autoSpawnTimer = 0;
      }

      if (isAutoMode && livePropsRef.current.autoAnimate) {
        autoSpawnTimer += dt;
        if (autoSpawnTimer >= 1.35) {
          spawnAmbientRipple();
          autoSpawnTimer = 0;
        }
      }

      const count = Math.min(trails.length, MAX_TRAILS);
      if (count > 0 || waveUniforms.uTrailCount.value > 0) {
        for (let i = 0; i < count; i++) {
          const offset = i * 4;
          trailData[offset] = trails[i].x;
          trailData[offset + 1] = trails[i].z;
          trailData[offset + 2] = trails[i].age;
          trailData[offset + 3] = trails[i].distDelta;
        }
        trailTexture.needsUpdate = true;
        waveUniforms.uTrailCount.value = count;
      }
    };

    const instanceCount = effectiveGridSize * effectiveGridSize;
    const geometry = new THREE.BoxGeometry(boxSize, 3, boxSize);
    const offsetAttr = new THREE.InstancedBufferAttribute(new Float32Array(instanceCount * 2), 2);
    geometry.setAttribute("aOffset", offsetAttr);

    const material = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      shininess: 35,
      specular: new THREE.Color("#ffffff"),
    });

    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, waveUniforms, colorUniforms);
      shader.vertexShader = injectWaveVertexShader(shader.vertexShader);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying float vHeight;
          varying vec2 vWorldXZ;
          uniform vec3  uColorBase;
          uniform vec3  uColorHigh;
          uniform vec3  uColorAccent;
          uniform float uMaxHeight;
          uniform float uHalfBounds;`
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float t = clamp( vHeight / uMaxHeight, 0.0, 1.0 );
          // Blend periwinkle-blue peaks on the left with warm coral-peach peaks toward the right
          float horizontalMix = smoothstep( -uHalfBounds * 0.45, uHalfBounds * 0.65, vWorldXZ.x );
          vec3 peakColor = mix( uColorHigh, uColorAccent, horizontalMix );
          // Subtle base tint shift across the grid from ice-blue to soft blush
          vec3 baseTint = mix( uColorBase, vec3(0.985, 0.945, 0.935), horizontalMix * 0.65 );
          diffuseColor.rgb = mix( baseTint, peakColor, pow( t, 0.85 ) );`
        );
    };

    const depthMaterial = new THREE.MeshDepthMaterial();
    depthMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, waveUniforms);
      shader.vertexShader = injectWaveVertexShader(shader.vertexShader);
    };

    const mesh = new THREE.InstancedMesh(geometry, material, instanceCount);
    if (useShadows) {
      mesh.customDepthMaterial = depthMaterial;
    }
    mesh.castShadow = useShadows;
    mesh.receiveShadow = useShadows;
    scene.add(mesh);

    const dummy = new THREE.Object3D();
    const halfSpan = ((effectiveGridSize - 1) * spacing) / 2;
    for (let ix = 0; ix < effectiveGridSize; ix++) {
      for (let iz = 0; iz < effectiveGridSize; iz++) {
        const index = ix * effectiveGridSize + iz;
        const x = ix * spacing - halfSpan;
        const z = iz * spacing - halfSpan;
        dummy.position.set(x, 0, z);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        offsetAttr.setXY(index, x, z);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    offsetAttr.needsUpdate = true;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobileOrTouch,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = useShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor("#dfe8ff");
    renderer.setSize(size.width, size.height);
    renderer.setPixelRatio(size.pixelRatio);

    const composer = useComposer ? new EffectComposer(renderer) : null;
    const vignettePass = new ShaderPass(VignetteAberrationShader);
    if (vignettePass.uniforms.uEdgeTint) {
      vignettePass.uniforms.uEdgeTint.value.set(vignetteTint);
    }
    if (composer) {
      composer.addPass(new RenderPass(scene, camera));
      if (vignette) {
        composer.addPass(vignettePass);
      }
      composer.addPass(new OutputPass());
      composer.setSize(size.width, size.height);
      composer.setPixelRatio(size.pixelRatio);
    }

    const handleResize = () => {
      const next = getSize();
      if (
        Math.abs(next.width - size.width) < 2 &&
        Math.abs(next.height - size.height) < 2 &&
        next.pixelRatio === size.pixelRatio
      ) {
        return;
      }
      size = next;
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
      updateCameraDistance();
      updateCameraTransform(currentLook.x, currentLook.y);
      renderer.setSize(size.width, size.height);
      renderer.setPixelRatio(size.pixelRatio);
      if (composer) {
        composer.setSize(size.width, size.height);
        composer.setPixelRatio(size.pixelRatio);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let isDisposed = false;
    let isInViewport = true;
    let lastFrameTime = 0;
    const frameInterval = isMobileOrTouch ? 1000 / 30 : 0;

    const renderFrame = (timestamp = performance.now()) => {
      if (isDisposed || !isInViewport || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(renderFrame);
      if (frameInterval > 0 && timestamp - lastFrameTime < frameInterval) {
        return;
      }
      lastFrameTime = timestamp;

      const dt = Math.min(clock.getDelta(), 0.05);
      const props = livePropsRef.current;

      waveUniforms.uWaveSpeed.value = props.waveSpeed;
      waveUniforms.uWaveFreq.value = props.waveFrequency;
      waveUniforms.uWaveWidth.value = props.waveWidth;
      waveUniforms.uAmplitude.value = props.waveAmplitude;
      waveUniforms.uJitter.value = props.waveJitter;
      waveUniforms.uMaxHeight.value = props.waveMaxHeight;

      colorUniforms.uColorBase.value.set(props.colorBase);
      colorUniforms.uColorHigh.value.set(props.colorHigh);
      colorUniforms.uColorAccent.value.set(props.colorAccent);

      keyLight.color.set(props.keyLightColor);
      fillLight.color.set(props.fillLightColor);
      if (vignettePass.uniforms.uEdgeTint) {
        vignettePass.uniforms.uEdgeTint.value.set(props.vignetteTint);
      }

      updateTrails(dt);

      currentLook.x += (targetLook.x - currentLook.x) * 0.04;
      currentLook.y += (targetLook.y - currentLook.y) * 0.04;
      updateCameraTransform(currentLook.x, currentLook.y);

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    const startLoop = () => {
      if (!rafId && !isDisposed && isInViewport && !document.hidden) {
        clock.getDelta();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInViewport = entry.isIntersecting;
        if (isInViewport) startLoop();
        else stopLoop();
      },
      { rootMargin: "220px" }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", resetPointer);
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      depthMaterial.dispose();
      hitPlane.geometry.dispose();
      hitPlane.material.dispose();
      trailTexture.dispose();
      composer?.dispose();
      renderer.dispose();
    };
  }, [gridSize, vignette, viewportMode]);

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 block h-full w-full" />
      {children}
    </div>
  );
}

/**
 * Shared pastel 3D wave-grid background with readability veil and flowing wave ribbons.
 */
export function PastelWaveSectionBackground({ className = "" }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "");
  const leftWaveId = `leftWaveFill-${uid}`;
  const bottomWaveId = `bottomWaveFill-${uid}`;
  const peachRibbonId = `peachRibbon-${uid}`;
  const mobileLeftWaveId = `mobileLeftWaveFill-${uid}`;
  const mobileBottomWaveId = `mobileBottomWaveFill-${uid}`;
  const mobilePeachRibbonId = `mobilePeachRibbon-${uid}`;

  return (
    <div className={`pastel-wave-bg pointer-events-none absolute inset-0 ${className}`}>
      {/* Reusable Interactive 3D Wave Grid Background */}
      <div className="absolute inset-0 z-0">
        <WaveGridBackground
          gridSize={42}
          colorBase="#eef3ff"
          colorHigh="#6b88ff"
          colorAccent="#f9a17a"
          keyLightColor="#ffffff"
          fillLightColor="#ffd4be"
          vignetteTint="#dce6ff"
          waveAmplitude={0.42}
          waveSpeed={5.8}
          waveFrequency={1.25}
          waveWidth={3.3}
          waveMaxHeight={0.42}
          waveJitter={0.14}
          autoAnimate={true}
          vignette={true}
        />
      </div>

      {/* Soft Pastel Readability Veil */}
      <div className="pastel-wave-veil pointer-events-none absolute inset-0 z-[1]" />

      {/* Decorative Flowing Pastel Waves (Desktop / Tablet) */}
      <svg
        className="pastel-wave-svg-desktop pointer-events-none absolute inset-0 w-full h-full z-[2]"
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={leftWaveId} x1="0" y1="300" x2="480" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9BB6FF" stopOpacity="0.38" />
            <stop offset="65%" stopColor="#C9D8FF" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id={bottomWaveId} x1="550" y1="500" x2="1440" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A6BFFF" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#B8CCFF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#D6E2FF" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={peachRibbonId} x1="1080" y1="450" x2="1440" y2="680" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8B598" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FAD2BE" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <path d="M-20 260 C95 360 110 530 330 620 C480 680 610 660 720 695 L720 730 L-20 730 Z" fill={`url(#${leftWaveId})`} />
        <path d="M-20 260 C95 360 110 530 330 620 C480 680 610 660 720 695" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2.5" />
        <path d="M1450 430 C1310 430 1235 545 1130 635 C1060 690 980 705 900 720 L1450 720 Z" fill={`url(#${peachRibbonId})`} />
        <path d="M540 720 C680 665 810 625 975 638 C1155 652 1275 565 1450 568 L1450 720 Z" fill={`url(#${bottomWaveId})`} />
        <path d="M540 720 C680 665 810 625 975 638 C1155 652 1275 565 1450 568" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2.5" />
      </svg>

      {/* Decorative Flowing Pastel Waves (Mobile Portrait via @media max-width: 768px) */}
      <svg
        className="pastel-wave-svg-mobile pointer-events-none absolute inset-0 w-full h-full z-[2]"
        viewBox="0 0 430 720"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={mobileLeftWaveId} x1="0" y1="440" x2="240" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9BB6FF" stopOpacity="0.35" />
            <stop offset="65%" stopColor="#C9D8FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id={mobileBottomWaveId} x1="120" y1="540" x2="430" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A6BFFF" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#B8CCFF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#D6E2FF" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={mobilePeachRibbonId} x1="250" y1="500" x2="430" y2="700" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8B598" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FAD2BE" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <path d="M-10 470 C65 530 95 615 190 655 C260 685 310 680 360 725 L-10 725 Z" fill={`url(#${mobileLeftWaveId})`} />
        <path d="M-10 470 C65 530 95 615 190 655 C260 685 310 680 360 725" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="2" />
        <path d="M440 500 C370 520 330 595 270 650 C230 688 190 705 150 725 L440 725 Z" fill={`url(#${mobilePeachRibbonId})`} />
        <path d="M120 725 C195 675 265 650 340 660 C385 666 415 640 440 632 L440 725 Z" fill={`url(#${mobileBottomWaveId})`} />
        <path d="M120 725 C195 675 265 650 340 660 C385 666 415 640 440 632" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2" />
      </svg>
    </div>
  );
}

export default WaveGridBackground;
