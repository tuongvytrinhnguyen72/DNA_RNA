import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ModelKind,
  PART_COLORS,
  PartId,
  RotationSpeedLevel,
} from '../data/molecularData';
import { buildLabEnvironment } from '../three/labEnvironment';
import {
  buildDnaModel,
  buildRnaModel,
  InteractiveMeta,
  MolecularModelInstance,
} from '../three/molecularModels';

export interface HoverTarget {
  model: 'rna' | 'dna';
  partId?: PartId;
  codonIndex?: number;
  screenX: number;
  screenY: number;
}

interface LabViewportProps {
  activeModel: ModelKind;
  selectedPart: PartId | null;
  selectedCodonIndex: number | null;
  autoRotate: boolean;
  rotationSpeed: RotationSpeedLevel;
  showCodons: boolean;
  resetTrigger: number;
  onSelectModel: (model: ModelKind) => void;
  onSelectPart: (model: 'rna' | 'dna', partId: PartId | null) => void;
  onSelectCodon: (codonIndex: number | null) => void;
  onHoverChange: (hover: HoverTarget | null) => void;
}

const MODEL_X = {
  dna: -1.6,
  rna: 1.6,
} as const;

const CAMERA_PRESETS: Record<
  ModelKind,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  lab: { pos: [0, 2.35, 5.15], target: [0, 1.18, 0] },
  rna: { pos: [MODEL_X.rna + 0.55, 1.85, 2.95], target: [MODEL_X.rna, 1.28, 0] },
  dna: { pos: [MODEL_X.dna - 0.55, 1.85, 2.95], target: [MODEL_X.dna, 1.28, 0] },
};

const SPEED_RAD_PER_SEC: Record<RotationSpeedLevel, number> = {
  slow: 0.3,
  medium: 0.7,
  fast: 1.35,
};

// Module-scope reusable scratch objects (zero GC in render loop)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _emissiveColor = new THREE.Color();
const _blackColor = new THREE.Color(0x000000);
const _pointerNdc = new THREE.Vector2();

export function LabViewport({
  activeModel,
  selectedPart,
  selectedCodonIndex,
  autoRotate,
  rotationSpeed,
  showCodons,
  resetTrigger,
  onSelectModel,
  onSelectPart,
  onSelectCodon,
  onHoverChange,
}: LabViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Latest props stored in refs so WebGL scene never tears down on UI updates
  const stateRef = useRef({
    activeModel,
    selectedPart,
    selectedCodonIndex,
    autoRotate,
    rotationSpeed,
    showCodons,
  });
  stateRef.current = {
    activeModel,
    selectedPart,
    selectedCodonIndex,
    autoRotate,
    rotationSpeed,
    showCodons,
  };

  const callbacksRef = useRef({
    onSelectModel,
    onSelectPart,
    onSelectCodon,
    onHoverChange,
  });
  callbacksRef.current = {
    onSelectModel,
    onSelectPart,
    onSelectCodon,
    onHoverChange,
  };

  const transitionRef = useRef({
    active: false,
    preset: 'lab' as ModelKind,
  });

  // Trigger smooth camera transition when activeModel or resetTrigger changes
  useEffect(() => {
    transitionRef.current = {
      active: true,
      preset: activeModel,
    };
  }, [activeModel, resetTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1220);
    scene.fog = new THREE.FogExp2(0x0b1220, 0.048);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const initialPreset = CAMERA_PRESETS[stateRef.current.activeModel];
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.45;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minPolarAngle = 0.18;
    controls.update();

    const onControlStart = () => {
      transitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Studio & Lab Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.95);
    keyLight.position.set(4.5, 7.2, 4.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    fillLight.position.set(-5.0, 4.0, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.9);
    rimLight.position.set(0.5, 4.5, -5.2);
    scene.add(rimLight);

    // Build Lab Bench Environment + DNA + RNA Models
    const labEnv = buildLabEnvironment(maxAnisotropy, !isSoftwareGl);
    scene.add(labEnv.group);

    const dnaModel = buildDnaModel(maxAnisotropy, !isSoftwareGl);
    dnaModel.root.position.x = MODEL_X.dna;
    scene.add(dnaModel.root);

    const rnaModel = buildRnaModel(maxAnisotropy, !isSoftwareGl);
    rnaModel.root.position.x = MODEL_X.rna;
    scene.add(rnaModel.root);

    const models: Record<'rna' | 'dna', MolecularModelInstance> = {
      rna: rnaModel,
      dna: dnaModel,
    };

    const allInteractives: THREE.Object3D[] = [
      ...rnaModel.interactiveMeshes,
      ...dnaModel.interactiveMeshes,
    ];

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & Hover/Click state
    const raycaster = new THREE.Raycaster();
    let hoveredMeta: { model: 'rna' | 'dna'; partId?: PartId; codonIndex?: number } | null =
      null;
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickMeta = (e: PointerEvent): InteractiveMeta | null => {
      updatePointerNdc(e);
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(allInteractives, false);
      for (const hit of hits) {
        if (!hit.object.visible) continue;
        // Skip hidden codon group children when codons are hidden
        if (
          hit.object.parent === rnaModel.codonGroup &&
          !rnaModel.codonGroup?.visible
        ) {
          continue;
        }
        const meta = hit.object.userData as InteractiveMeta | undefined;
        if (meta && meta.model) {
          return meta;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;

      const meta = pickMeta(e);
      if (meta) {
        hoveredMeta = meta;
        renderer.domElement.style.cursor = 'pointer';
        callbacksRef.current.onHoverChange({
          model: meta.model,
          partId: meta.partId,
          codonIndex: meta.codonIndex,
          screenX: e.clientX,
          screenY: e.clientY,
        });
      } else if (hoveredMeta !== null) {
        hoveredMeta = null;
        renderer.domElement.style.cursor = 'grab';
        callbacksRef.current.onHoverChange(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 36) return; // Was an orbit drag, not a click

      const meta = pickMeta(e);
      if (!meta) return;

      if (meta.codonIndex !== undefined && meta.model === 'rna') {
        callbacksRef.current.onSelectModel('rna');
        callbacksRef.current.onSelectCodon(meta.codonIndex);
        return;
      }

      if (meta.partId) {
        callbacksRef.current.onSelectModel(meta.model);
        callbacksRef.current.onSelectPart(meta.model, meta.partId);
      } else {
        callbacksRef.current.onSelectModel(meta.model);
        callbacksRef.current.onSelectPart(meta.model, null);
      }
    };

    const onPointerLeave = () => {
      hoveredMeta = null;
      renderer.domElement.style.cursor = 'default';
      callbacksRef.current.onHoverChange(null);
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with Software-WebGL pacing & zero GC
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateEmissiveHighlights(delta: number) {
      const { activeModel: curModel, selectedPart: selPart } = stateRef.current;

      (['rna', 'dna'] as const).forEach((modelKey) => {
        const inst = models[modelKey];
        const mats = inst.partMaterials;
        (Object.keys(mats) as PartId[]).forEach((pid) => {
          const mat = mats[pid];
          if (!mat) return;

          const isSelected =
            selPart === pid && (curModel === modelKey || curModel === 'lab');
          const isHovered =
            hoveredMeta?.partId === pid && hoveredMeta?.model === modelKey;

          let targetIntensity = 0;
          if (isSelected) {
            targetIntensity = 0.72;
          } else if (isHovered) {
            targetIntensity = 0.38;
          }

          if (targetIntensity > 0) {
            _emissiveColor.set(PART_COLORS[pid]);
            mat.emissive.lerp(_emissiveColor, Math.min(1, delta * 14));
          } else {
            mat.emissive.lerp(_blackColor, Math.min(1, delta * 12));
          }
          mat.emissiveIntensity = THREE.MathUtils.damp(
            mat.emissiveIntensity,
            targetIntensity,
            12,
            delta,
          );
        });
      });
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const {
        activeModel: curModel,
        autoRotate: rotateOn,
        rotationSpeed: speedLvl,
        showCodons: codonsOn,
      } = stateRef.current;

      // Toggle Codon Overlay visibility cleanly
      if (rnaModel.codonGroup) {
        rnaModel.codonGroup.visible = codonsOn;
      }

      // Spin helix around the central white vertical axis
      if (rotateOn) {
        const angularVel = SPEED_RAD_PER_SEC[speedLvl];
        if (curModel === 'rna' || curModel === 'lab') {
          rnaModel.rotorGroup.rotation.y += angularVel * delta;
        }
        if (curModel === 'dna' || curModel === 'lab') {
          dnaModel.rotorGroup.rotation.y += angularVel * delta;
        }
      }

      // Smooth camera transition to target preset
      if (transitionRef.current.active) {
        const preset = CAMERA_PRESETS[transitionRef.current.preset];
        _camGoal.set(...preset.pos);
        _targetGoal.set(...preset.target);

        const dampFactor = 6.5;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _camGoal.x,
          dampFactor,
          delta,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          _camGoal.y,
          dampFactor,
          delta,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          _camGoal.z,
          dampFactor,
          delta,
        );

        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          _targetGoal.x,
          dampFactor,
          delta,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          _targetGoal.y,
          dampFactor,
          delta,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          _targetGoal.z,
          dampFactor,
          delta,
        );

        if (
          camera.position.distanceToSquared(_camGoal) < 0.0004 &&
          controls.target.distanceToSquared(_targetGoal) < 0.0004
        ) {
          camera.position.copy(_camGoal);
          controls.target.copy(_targetGoal);
          transitionRef.current.active = false;
        }
      }

      updateEmissiveHighlights(delta);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 0);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      rnaModel.dispose();
      dnaModel.dispose();
      labEnv.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 text-slate-100 p-6 text-center">
          <div className="max-w-md space-y-2">
            <h2 className="text-lg font-semibold">Đang khôi phục đồ họa 3D OpenLab</h2>
            <p className="text-sm text-slate-400">
              Trình duyệt tạm thời giải phóng ngữ cảnh WebGL. Hệ thống đang tự động khôi phục mô hình.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
