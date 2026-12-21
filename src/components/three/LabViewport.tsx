import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ComponentPart3D,
  DmmMode,
  SimulationMetrics,
  WireConnection,
} from '../../types/lab';
import {
  createBreadboardGroup,
  createComponentMesh,
  createInstrumentsRow,
} from './models';
import {
  makeEsdMatTexture,
  paintDmmCanvas,
  paintOscilloscopeCanvas,
  paintPsuCanvas,
} from './textures';

export type InteractionMode = 'select' | 'wire' | 'move';
export type CameraPreset = 'overview' | 'breadboard' | 'instruments' | 'side';

interface LabViewportProps {
  components: ComponentPart3D[];
  wires: WireConnection[];
  metrics: SimulationMetrics;
  dmmMode: DmmMode;
  psuVoltageLabel: string;
  psuCurrentLabel: string;
  selectedCompId: string | null;
  interactionMode: InteractionMode;
  pendingWireStart: { compId: string; terminalId: string } | null;
  cameraPreset: CameraPreset;
  running: boolean;
  onSelectComp: (id: string | null) => void;
  onTerminalClick: (compId: string, terminalId: string) => void;
  onWireClick: (wireId: string) => void;
  onMoveComp: (compId: string, x: number, z: number) => void;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [1.4, 5.2, 6.2], target: [0.35, 0.35, -0.5] },
  breadboard: { pos: [0, 3.6, 2.7], target: [0, 0.25, -0.15] },
  instruments: { pos: [0.2, 2.1, 2.8], target: [0.1, 0.9, -2.5] },
  side: { pos: [5.4, 2.9, 2.2], target: [0, 0.35, -0.3] },
};

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const LabViewport: React.FC<LabViewportProps> = ({
  components,
  wires,
  metrics,
  dmmMode,
  psuVoltageLabel,
  psuCurrentLabel,
  selectedCompId,
  interactionMode,
  pendingWireStart,
  cameraPreset,
  running,
  onSelectComp,
  onTerminalClick,
  onWireClick,
  onMoveComp,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    components,
    wires,
    metrics,
    dmmMode,
    psuVoltageLabel,
    psuCurrentLabel,
    selectedCompId,
    interactionMode,
    pendingWireStart,
    running,
    onSelectComp,
    onTerminalClick,
    onWireClick,
    onMoveComp,
  });

  stateRef.current = {
    components,
    wires,
    metrics,
    dmmMode,
    psuVoltageLabel,
    psuCurrentLabel,
    selectedCompId,
    interactionMode,
    pendingWireStart,
    running,
    onSelectComp,
    onTerminalClick,
    onWireClick,
    onMoveComp,
  };

  const sceneHandlesRef = useRef<{
    rebuildParts: () => void;
    rebuildWires: () => void;
    paintScreens: (phase: number) => void;
    applySelectionVisuals: () => void;
    applyCameraPreset: (preset: CameraPreset) => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6ecf2);
    scene.fog = new THREE.Fog(0xe6ecf2, 16, 36);

    const width = Math.max(10, container.clientWidth);
    const height = Math.max(10, container.clientHeight);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Studio RoomEnvironment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm/cool 3-point laboratory lighting rig
    const hemi = new THREE.HemisphereLight(0xf0f7ff, 0x9aa6b2, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
    keyLight.position.set(5.5, 9.5, 6.0);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -7;
      keyLight.shadow.camera.right = 7;
      keyLight.shadow.camera.top = 7;
      keyLight.shadow.camera.bottom = -7;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcbe5ff, 0.55);
    rimLight.position.set(-6, 4.5, -5);
    scene.add(rimLight);

    // Workbench table surface + ESD mat
    const benchGeo = new THREE.BoxGeometry(16, 0.5, 10);
    const benchMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72, metalness: 0.06 });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(0.4, -0.25, -0.8);
    bench.receiveShadow = true;
    scene.add(bench);

    const matGeo = new THREE.PlaneGeometry(10.5, 6.2);
    const matMesh = new THREE.Mesh(
      matGeo,
      new THREE.MeshStandardMaterial({
        map: makeEsdMatTexture(maxAniso),
        roughness: 0.82,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    matMesh.rotation.x = -Math.PI / 2;
    matMesh.position.set(0.5, 0.005, -0.5);
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    // Breadboard + Benchtop Instruments
    const breadboard = createBreadboardGroup(maxAniso);
    scene.add(breadboard);

    const instruments = createInstrumentsRow();
    scene.add(instruments.group);

    // Dynamic containers for parts & wires
    const partsGroup = new THREE.Group();
    const wiresGroup = new THREE.Group();
    scene.add(partsGroup);
    scene.add(wiresGroup);

    const partMeshes = new Map<string, THREE.Group>();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 2.0;
    controls.maxDistance = 14.0;
    controls.target.set(...CAMERA_PRESETS.overview.target);

    let animatingCam = false;
    controls.addEventListener('start', () => {
      animatingCam = false;
    });

    // Software WebGL frame pacing helpers
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let phase = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function requestRender() {
      if (disposed || renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);

    const disposeGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const obj = grp.children.pop()!;
        obj.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => m?.dispose?.());
          }
        });
      }
    };

    const paintScreens = (p: number) => {
      const st = stateRef.current;
      paintOscilloscopeCanvas(instruments.scopeCanvas, st.metrics, p);
      instruments.scopeTexture.needsUpdate = true;

      paintPsuCanvas(instruments.psuCanvas, st.psuVoltageLabel, st.psuCurrentLabel, !st.metrics.validCircuit);
      instruments.psuTexture.needsUpdate = true;

      paintDmmCanvas(instruments.dmmCanvas, st.dmmMode, st.metrics);
      instruments.dmmTexture.needsUpdate = true;

      // Update live LED brightness & BJT thermal glow
      const ledBright = Number(st.metrics.extra.ledBrightness || 0);
      const runaway = Boolean(st.metrics.extra.thermalRunaway);
      const tj = Number(st.metrics.extra.tj || 25);

      partMeshes.forEach((g) => {
        const ledMat = g.userData.ledMaterial as THREE.MeshPhysicalMaterial | undefined;
        if (ledMat) {
          ledMat.emissiveIntensity = 0.08 + ledBright * 2.1;
        }
        const thermalBody = g.userData.thermalBody as THREE.MeshStandardMaterial | undefined;
        if (thermalBody) {
          const heat = Math.max(0, Math.min(1, (tj - 45) / 100));
          if (runaway || heat > 0.15) {
            thermalBody.emissive.setHex(0xef4444);
            thermalBody.emissiveIntensity = runaway ? 0.55 : heat * 0.35;
          } else {
            thermalBody.emissiveIntensity = 0;
          }
        }
      });
    };

    const applySelectionVisuals = () => {
      const st = stateRef.current;
      partMeshes.forEach((g, id) => {
        const ring = g.getObjectByName('selectionRing') as THREE.Mesh | undefined;
        if (ring) {
          const mat = ring.material as THREE.MeshBasicMaterial;
          mat.opacity = id === st.selectedCompId ? 0.9 : 0;
        }
        g.children.forEach((c) => {
          if (c.userData?.isTerminal) {
            const tm = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
            const isPending =
              st.pendingWireStart?.compId === c.userData.compId &&
              st.pendingWireStart?.terminalId === c.userData.terminalId;
            if (st.interactionMode === 'wire') {
              tm.opacity = isPending ? 1 : 0.72;
              tm.color.setHex(isPending ? 0x059669 : 0xf59e0b);
            } else {
              tm.opacity = 0;
            }
          }
        });
      });
    };

    const rebuildParts = () => {
      disposeGroup(partsGroup);
      partMeshes.clear();
      stateRef.current.components.forEach((part) => {
        const mesh = createComponentMesh(part, maxAniso);
        partsGroup.add(mesh);
        partMeshes.set(part.id, mesh);
      });
      applySelectionVisuals();
      paintScreens(phase);
      requestRender();
    };

    const getTerminalWorldPos = (compId: string, termId: string): THREE.Vector3 | null => {
      const compGroup = partMeshes.get(compId);
      if (!compGroup) return null;
      const term = compGroup.getObjectByName(`term_${compId}_${termId}`);
      if (!term) return null;
      const out = new THREE.Vector3();
      compGroup.updateMatrixWorld(true);
      term.getWorldPosition(out);
      return out;
    };

    const rebuildWires = () => {
      disposeGroup(wiresGroup);
      stateRef.current.wires.forEach((w) => {
        const p1 = getTerminalWorldPos(w.fromCompId, w.fromTerminal);
        const p2 = getTerminalWorldPos(w.toCompId, w.toTerminal);
        if (!p1 || !p2) return;
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        mid.y += 0.55 + p1.distanceTo(p2) * 0.14;
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 24, 0.032, 10, false),
          new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.42, metalness: 0.1 })
        );
        tube.castShadow = true;
        tube.userData = { isWire: true, wireId: w.id };
        wiresGroup.add(tube);

        [p1, p2].forEach((pt) => {
          const pin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10),
            new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
          );
          pin.position.set(pt.x, pt.y + 0.05, pt.z);
          wiresGroup.add(pin);
        });
      });
      requestRender();
    };

    const applyCameraPreset = (preset: CameraPreset) => {
      const cfg = CAMERA_PRESETS[preset];
      _targetPos.set(...cfg.pos);
      _targetLook.set(...cfg.target);
      animatingCam = true;
      requestRender();
    };

    // Raycasting interactions
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.22);
    let draggingCompId: string | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      updatePointer(e);
      if (stateRef.current.interactionMode === 'move') {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(partsGroup.children, true);
        const hitComp = hits.find((h) => h.object.userData?.parentCompId);
        if (hitComp) {
          draggingCompId = hitComp.object.userData.parentCompId as string;
          controls.enabled = false;
          stateRef.current.onSelectComp(draggingCompId);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingCompId) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(dragPlane, _vec3)) {
        const nx = Math.max(-2.3, Math.min(2.3, _vec3.x));
        const nz = Math.max(-0.95, Math.min(0.95, _vec3.z));
        const grp = partMeshes.get(draggingCompId);
        if (grp) {
          grp.position.set(nx, 0.22, nz);
          rebuildWires();
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (draggingCompId) {
        const grp = partMeshes.get(draggingCompId);
        if (grp) {
          stateRef.current.onMoveComp(draggingCompId, grp.position.x, grp.position.z);
        }
        draggingCompId = null;
        controls.enabled = true;
        return;
      }

      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // orbit drag, not click

      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const st = stateRef.current;

      if (st.interactionMode === 'wire') {
        // First check terminal pins
        const partHits = raycaster.intersectObjects(partsGroup.children, true);
        const termHit = partHits.find((h) => h.object.userData?.isTerminal);
        if (termHit) {
          st.onTerminalClick(termHit.object.userData.compId, termHit.object.userData.terminalId);
          return;
        }
        // Check clicking existing wire to delete it
        const wireHits = raycaster.intersectObjects(wiresGroup.children, true);
        const wHit = wireHits.find((h) => h.object.userData?.isWire);
        if (wHit) {
          st.onWireClick(wHit.object.userData.wireId);
          return;
        }
      } else {
        const partHits = raycaster.intersectObjects(partsGroup.children, true);
        const compHit = partHits.find((h) => h.object.userData?.parentCompId);
        st.onSelectComp(compHit ? compHit.object.userData.parentCompId : null);
      }
    };

    // A cancelled pointer (touch interrupted, window blur) must not leave orbit controls disabled.
    const onPointerCancel = () => {
      draggingCompId = null;
      controls.enabled = true;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);

    // WebGL context loss guard
    const onLost = (ev: Event) => {
      ev.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    // Resize observer for responsive layout
    const ro = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = Math.max(10, container.clientWidth);
      const h = Math.max(10, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(container);

    // Animation loop (paced safely on software WebGL)
    let lastTime = performance.now();
    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      let needsDraw = false;
      if (animatingCam) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 6, dt);
        if (camera.position.distanceTo(_targetPos) < 0.03) {
          animatingCam = false;
        }
        needsDraw = true;
      }

      if (stateRef.current.running && stateRef.current.metrics.validCircuit) {
        phase = (phase + dt * 0.25) % 1;
        paintOscilloscopeCanvas(instruments.scopeCanvas, stateRef.current.metrics, phase);
        instruments.scopeTexture.needsUpdate = true;
        needsDraw = true;
      }

      if (needsDraw) {
        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        // Only pace continuous tick slowly on software WebGL
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    sceneHandlesRef.current = {
      rebuildParts,
      rebuildWires,
      paintScreens,
      applySelectionVisuals,
      applyCameraPreset,
      requestRender,
    };

    rebuildParts();
    rebuildWires();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    renderer.render(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      controls.dispose();
      // Free GPU memory: parts, wires and the static scene (browsers cap live WebGL contexts at ~16).
      disposeGroup(partsGroup);
      disposeGroup(wiresGroup);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const mm = m as THREE.MeshStandardMaterial;
            mm?.map?.dispose();
            mm?.dispose?.();
          });
        }
      });
      (scene.environment as THREE.Texture | null)?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // React to state updates without recreating the WebGL canvas
  useEffect(() => {
    sceneHandlesRef.current?.rebuildParts();
    sceneHandlesRef.current?.rebuildWires();
  }, [components]);

  useEffect(() => {
    sceneHandlesRef.current?.rebuildWires();
  }, [wires]);

  useEffect(() => {
    sceneHandlesRef.current?.paintScreens(0);
    sceneHandlesRef.current?.requestRender();
  }, [metrics, dmmMode, psuVoltageLabel, psuCurrentLabel]);

  useEffect(() => {
    sceneHandlesRef.current?.applySelectionVisuals();
    sceneHandlesRef.current?.requestRender();
  }, [selectedCompId, interactionMode, pendingWireStart]);

  useEffect(() => {
    sceneHandlesRef.current?.applyCameraPreset(cameraPreset);
  }, [cameraPreset]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[340px] select-none overflow-hidden rounded-lg bg-[#e6ecf2]"
      aria-label="Interactive 3D Electronics Workbench"
    />
  );
};
