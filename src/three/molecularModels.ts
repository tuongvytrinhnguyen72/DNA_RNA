import * as THREE from 'three';
import {
  BASE_TO_PART_ID,
  DNA_BASE_COMPLEMENT,
  DNA_SEQUENCE_LEFT,
  PART_COLORS,
  PartId,
  RNA_CODONS,
  RNA_SEQUENCE,
} from '../data/molecularData';
import {
  createCodonBadgeTexture,
  createContactShadowTexture,
  createStandLegendTexture,
} from './textures';

export const TABLE_TOP_Y = 0;

export interface InteractiveMeta {
  model: 'rna' | 'dna';
  partId?: PartId;
  codonIndex?: number;
}

export interface MolecularModelInstance {
  model: 'rna' | 'dna';
  root: THREE.Group;
  rotorGroup: THREE.Group;
  codonGroup?: THREE.Group;
  codonBadgeSprites?: THREE.Sprite[];
  interactiveMeshes: THREE.Object3D[];
  partMaterials: Partial<Record<PartId, THREE.MeshStandardMaterial>>;
  dispose: () => void;
}

const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();

function orientCylinderMatrix(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  target: THREE.Matrix4,
) {
  _dir.subVectors(b, a);
  const len = _dir.length();
  _mid.addVectors(a, b).multiplyScalar(0.5);
  if (len > 1e-5) {
    _dir.divideScalar(len);
    _quat.setFromUnitVectors(_up, _dir);
  } else {
    _quat.identity();
  }
  _scale.set(radius, len, radius);
  target.compose(_mid, _quat, _scale);
}

function createPartMaterial(hex: string, isPhosphorus = false): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: isPhosphorus ? 0.28 : 0.34,
    metalness: isPhosphorus ? 0.08 : 0.14,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
}

function groundStandFlushOnTable(root: THREE.Group) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const offset = TABLE_TOP_Y + 0.002 - box.min.y;
  root.position.y += offset;
  root.updateMatrixWorld(true);
}

interface StandAssemblyResult {
  standGroup: THREE.Group;
  standTopY: number;
  spindleTopY: number;
  width: number;
  depth: number;
  disposables: { dispose: () => void }[];
}

function createDisplayStand(
  title: string,
  leftItems: { label: string; sublabel?: string; color: string; partId: PartId }[],
  rightItems: { label: string; sublabel?: string; color: string; partId: PartId; radius: number }[],
  partMaterials: Partial<Record<PartId, THREE.MeshStandardMaterial>>,
  interactiveMeshes: THREE.Object3D[],
  model: 'rna' | 'dna',
  maxAnisotropy: number,
  enableShadows: boolean,
): StandAssemblyResult {
  const disposables: { dispose: () => void }[] = [];
  const standGroup = new THREE.Group();
  standGroup.name = `${model}_display_stand`;

  const width = 2.1;
  const depth = 1.05;
  const boxHeight = 0.135;
  const footHeight = 0.014;

  // Rubberized dark base pad (bottom-most piece)
  const footGeo = new THREE.BoxGeometry(width - 0.04, footHeight, depth - 0.04);
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x374151,
    roughness: 0.88,
    metalness: 0.05,
  });
  const footMesh = new THREE.Mesh(footGeo, footMat);
  footMesh.position.y = footHeight / 2;
  footMesh.castShadow = enableShadows;
  footMesh.receiveShadow = enableShadows;
  standGroup.add(footMesh);
  disposables.push(footGeo, footMat);

  // Main matte gray rectangular display box (#6B7280, roughness 0.7)
  const boxGeo = new THREE.BoxGeometry(width, boxHeight, depth);
  const boxMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.7,
    metalness: 0.08,
  });
  const boxMesh = new THREE.Mesh(boxGeo, boxMat);
  boxMesh.position.y = footHeight + boxHeight / 2;
  boxMesh.castShadow = enableShadows;
  boxMesh.receiveShadow = enableShadows;
  boxMesh.userData = { model } as InteractiveMeta;
  standGroup.add(boxMesh);
  interactiveMeshes.push(boxMesh);
  disposables.push(boxGeo, boxMat);

  const standTopY = footHeight + boxHeight;

  // High-res CanvasTexture legend plaque flush on top surface
  const legendTex = createStandLegendTexture({
    title,
    maxAnisotropy,
    leftItems: leftItems.map((i) => ({ label: i.label, sublabel: i.sublabel, color: i.color })),
    rightItems: rightItems.map((i) => ({ label: i.label, sublabel: i.sublabel, color: i.color })),
  });
  const plaqueGeo = new THREE.PlaneGeometry(width - 0.02, depth - 0.02);
  plaqueGeo.rotateX(-Math.PI / 2);
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: legendTex,
    roughness: 0.65,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
  plaqueMesh.position.y = standTopY + 0.0012;
  plaqueMesh.receiveShadow = enableShadows;
  plaqueMesh.userData = { model } as InteractiveMeta;
  standGroup.add(plaqueMesh);
  interactiveMeshes.push(plaqueMesh);
  disposables.push(legendTex, plaqueGeo, plaqueMat);

  // Central white bearing collar + white vertical spindle axis
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
    metalness: 0.12,
  });
  const collarGeo = new THREE.CylinderGeometry(0.115, 0.13, 0.028, 32);
  const collarMesh = new THREE.Mesh(collarGeo, whiteMat);
  collarMesh.position.y = standTopY + 0.014;
  collarMesh.castShadow = enableShadows;
  collarMesh.receiveShadow = enableShadows;
  standGroup.add(collarMesh);

  const spindleHeight = 2.58;
  const spindleGeo = new THREE.CylinderGeometry(0.028, 0.028, spindleHeight, 24);
  const spindleMesh = new THREE.Mesh(spindleGeo, whiteMat);
  spindleMesh.position.y = standTopY + spindleHeight / 2;
  spindleMesh.castShadow = enableShadows;
  spindleMesh.userData = { model } as InteractiveMeta;
  standGroup.add(spindleMesh);
  interactiveMeshes.push(spindleMesh);

  // Top finial cap on the white axis
  const finialGeo = new THREE.SphereGeometry(0.042, 20, 16);
  const finialMesh = new THREE.Mesh(finialGeo, whiteMat);
  finialMesh.position.y = standTopY + spindleHeight;
  finialMesh.castShadow = enableShadows;
  standGroup.add(finialMesh);

  disposables.push(whiteMat, collarGeo, spindleGeo, finialGeo);

  // Physical 3D interactive legend samples on top of the stand
  const sampleBarGeo = new THREE.CapsuleGeometry(0.024, 0.12, 8, 16);
  sampleBarGeo.rotateZ(Math.PI / 2);
  disposables.push(sampleBarGeo);

  const leftStartPy = 235;
  const leftStepPy = 165;
  const sampleLeftPx = 186;
  const leftX = (sampleLeftPx / 2048 - 0.5) * (width - 0.02);

  leftItems.forEach((item, idx) => {
    const mat = partMaterials[item.partId];
    if (!mat) return;
    const py = leftStartPy + idx * leftStepPy;
    const z = (py / 1024 - 0.5) * (depth - 0.02);

    const mesh = new THREE.Mesh(sampleBarGeo, mat);
    mesh.position.set(leftX, standTopY + 0.028, z);
    mesh.castShadow = enableShadows;
    mesh.receiveShadow = enableShadows;
    mesh.userData = { model, partId: item.partId } as InteractiveMeta;
    standGroup.add(mesh);
    interactiveMeshes.push(mesh);
  });

  const rightPx = 1292;
  const rightX = (rightPx / 2048 - 0.5) * (width - 0.02);
  const rightPys = [320, 600];

  const pinMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.4,
    metalness: 0.5,
  });
  const pinGeo = new THREE.CylinderGeometry(0.012, 0.016, 0.03, 16);
  disposables.push(pinMat, pinGeo);

  rightItems.forEach((item, idx) => {
    const mat = partMaterials[item.partId];
    if (!mat) return;
    const py = rightPys[idx] ?? 320 + idx * 280;
    const z = (py / 1024 - 0.5) * (depth - 0.02);

    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.set(rightX, standTopY + 0.015, z);
    standGroup.add(pin);

    const sphereGeo = new THREE.SphereGeometry(item.radius, 24, 20);
    disposables.push(sphereGeo);
    const sphereMesh = new THREE.Mesh(sphereGeo, mat);
    sphereMesh.position.set(rightX, standTopY + 0.028 + item.radius * 0.85, z);
    sphereMesh.castShadow = enableShadows;
    sphereMesh.receiveShadow = enableShadows;
    sphereMesh.userData = { model, partId: item.partId } as InteractiveMeta;
    standGroup.add(sphereMesh);
    interactiveMeshes.push(sphereMesh);
  });

  return {
    standGroup,
    standTopY,
    spindleTopY: standTopY + spindleHeight,
    width,
    depth,
    disposables,
  };
}

/**
 * Builds the interactive 3D Single-Stranded RNA Model with Rotating Stand.
 */
export function buildRnaModel(
  maxAnisotropy: number,
  enableShadows: boolean,
): MolecularModelInstance {
  const disposables: { dispose: () => void }[] = [];
  const interactiveMeshes: THREE.Object3D[] = [];

  const partMaterials: Partial<Record<PartId, THREE.MeshStandardMaterial>> = {
    ribose: createPartMaterial(PART_COLORS.ribose),
    phosphate: createPartMaterial(PART_COLORS.phosphate, true),
    adenine: createPartMaterial(PART_COLORS.adenine),
    uracil: createPartMaterial(PART_COLORS.uracil),
    guanine: createPartMaterial(PART_COLORS.guanine),
    cytosine: createPartMaterial(PART_COLORS.cytosine),
  };
  Object.values(partMaterials).forEach((m) => m && disposables.push(m));

  const root = new THREE.Group();
  root.name = 'rna_model_root';

  const stand = createDisplayStand(
    'MÔ HÌNH CẤU TRÚC KHÔNG GIAN RNA (MẠCH ĐƠN)',
    [
      { label: 'ADENINE (A)', color: PART_COLORS.adenine, partId: 'adenine' },
      {
        label: 'URACIL (U)',
        sublabel: 'Đặc trưng RNA',
        color: PART_COLORS.uracil,
        partId: 'uracil',
      },
      { label: 'GUANINE (G)', color: PART_COLORS.guanine, partId: 'guanine' },
      { label: 'CYTOSINE (C)', color: PART_COLORS.cytosine, partId: 'cytosine' },
    ],
    [
      {
        label: 'ĐƯỜNG RIBOSE',
        sublabel: '(C₅H₁₀O₅)',
        color: PART_COLORS.ribose,
        partId: 'ribose',
        radius: 0.052,
      },
      {
        label: 'NHÓM PHOSPHATE',
        sublabel: '(-PO₄)',
        color: PART_COLORS.phosphate,
        partId: 'phosphate',
        radius: 0.036,
      },
    ],
    partMaterials,
    interactiveMeshes,
    'rna',
    maxAnisotropy,
    enableShadows,
  );
  root.add(stand.standGroup);
  disposables.push(...stand.disposables);

  // Rotating helix assembly mounted coaxially around the white vertical axis
  const rotorGroup = new THREE.Group();
  rotorGroup.name = 'rna_rotor_group';
  root.add(rotorGroup);

  const count = RNA_SEQUENCE.length; // 15 nucleotides = 5 codons
  const startY = stand.standTopY + 0.24;
  const endY = stand.spindleTopY - 0.18;
  const stepY = (endY - startY) / (count - 1);
  const helixRadius = 0.44;
  const stepAngle = (Math.PI * 2) / 10; // 1.5 turns across 15 nucleotides

  const riboseGeo = new THREE.SphereGeometry(0.066, 24, 20);
  const phosphateGeo = new THREE.SphereGeometry(0.044, 20, 16);
  const purineGeo = new THREE.CapsuleGeometry(0.028, 0.255, 8, 16);
  purineGeo.rotateZ(Math.PI / 2);
  const pyrimidineGeo = new THREE.CapsuleGeometry(0.028, 0.205, 8, 16);
  pyrimidineGeo.rotateZ(Math.PI / 2);
  disposables.push(riboseGeo, phosphateGeo, purineGeo, pyrimidineGeo);

  const ribosePositions: THREE.Vector3[] = [];
  const phosphatePositions: THREE.Vector3[] = [];
  const baseAttachPoints: { sugar: THREE.Vector3; baseMid: THREE.Vector3 }[] = [];

  for (let i = 0; i < count; i++) {
    const baseChar = RNA_SEQUENCE[i];
    const partId = BASE_TO_PART_ID[baseChar];
    const angle = i * stepAngle;
    const y = startY + i * stepY;

    const sx = Math.cos(angle) * helixRadius;
    const sz = Math.sin(angle) * helixRadius;
    const sugarPos = new THREE.Vector3(sx, y, sz);
    ribosePositions.push(sugarPos);

    // Ribose sphere
    const riboseMesh = new THREE.Mesh(riboseGeo, partMaterials.ribose!);
    riboseMesh.position.copy(sugarPos);
    riboseMesh.castShadow = enableShadows;
    riboseMesh.receiveShadow = enableShadows;
    riboseMesh.userData = { model: 'rna', partId: 'ribose' } as InteractiveMeta;
    rotorGroup.add(riboseMesh);
    interactiveMeshes.push(riboseMesh);

    // Phosphate sphere placed midway to next nucleotide (and trailing at 3' end)
    const pAngle = angle + stepAngle * 0.5;
    const pY = y + stepY * 0.5;
    const pRadius = helixRadius * 1.05;
    if (i < count - 1) {
      const pPos = new THREE.Vector3(Math.cos(pAngle) * pRadius, pY, Math.sin(pAngle) * pRadius);
      phosphatePositions.push(pPos);
      const pMesh = new THREE.Mesh(phosphateGeo, partMaterials.phosphate!);
      pMesh.position.copy(pPos);
      pMesh.castShadow = enableShadows;
      pMesh.receiveShadow = enableShadows;
      pMesh.userData = { model: 'rna', partId: 'phosphate' } as InteractiveMeta;
      rotorGroup.add(pMesh);
      interactiveMeshes.push(pMesh);
    } else {
      // 5' cap phosphate before nucleotide 0 for full 15-phosphate symmetry
      const leadAngle = -stepAngle * 0.45;
      const leadY = startY - stepY * 0.45;
      const pPos = new THREE.Vector3(
        Math.cos(leadAngle) * pRadius,
        leadY,
        Math.sin(leadAngle) * pRadius,
      );
      phosphatePositions.unshift(pPos);
      const pMesh = new THREE.Mesh(phosphateGeo, partMaterials.phosphate!);
      pMesh.position.copy(pPos);
      pMesh.castShadow = enableShadows;
      pMesh.receiveShadow = enableShadows;
      pMesh.userData = { model: 'rna', partId: 'phosphate' } as InteractiveMeta;
      rotorGroup.add(pMesh);
      interactiveMeshes.push(pMesh);
    }

    // Single unpaired Nitrogenous Base protruding inward toward white spindle
    const isPurine = baseChar === 'A' || baseChar === 'G';
    const barLength = isPurine ? 0.255 : 0.205;
    const radialStart = helixRadius - 0.055;
    const centerRadius = radialStart - barLength * 0.5;
    const basePos = new THREE.Vector3(
      Math.cos(angle) * centerRadius,
      y,
      Math.sin(angle) * centerRadius,
    );

    const baseMesh = new THREE.Mesh(
      isPurine ? purineGeo : pyrimidineGeo,
      partMaterials[partId]!,
    );
    baseMesh.position.copy(basePos);
    baseMesh.rotation.y = -angle;
    baseMesh.castShadow = enableShadows;
    baseMesh.receiveShadow = enableShadows;
    baseMesh.userData = { model: 'rna', partId } as InteractiveMeta;
    rotorGroup.add(baseMesh);
    interactiveMeshes.push(baseMesh);

    const baseOuterTip = new THREE.Vector3(
      Math.cos(angle) * (radialStart + 0.015),
      y,
      Math.sin(angle) * (radialStart + 0.015),
    );
    baseAttachPoints.push({ sugar: sugarPos, baseMid: baseOuterTip });
  }

  // InstancedMesh for covalent sugar-phosphate & sugar-base bonds (60 FPS optimization)
  // Bonds: 1 leading P0->S0 + 14*(Si->Pi + Pi->S_{i+1}) + 15 sugar->base stems = 44 segments
  const bondSegments: { a: THREE.Vector3; b: THREE.Vector3; radius: number }[] = [];
  bondSegments.push({ a: phosphatePositions[0], b: ribosePositions[0], radius: 0.016 });
  for (let i = 0; i < count - 1; i++) {
    bondSegments.push({ a: ribosePositions[i], b: phosphatePositions[i + 1], radius: 0.016 });
    bondSegments.push({ a: phosphatePositions[i + 1], b: ribosePositions[i + 1], radius: 0.016 });
  }
  for (const item of baseAttachPoints) {
    bondSegments.push({ a: item.sugar, b: item.baseMid, radius: 0.014 });
  }

  const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
  const bondMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.45,
  });
  const bondInstanced = new THREE.InstancedMesh(unitCylGeo, bondMat, bondSegments.length);
  bondInstanced.castShadow = enableShadows;
  bondSegments.forEach((seg, idx) => {
    orientCylinderMatrix(seg.a, seg.b, seg.radius, _mat4);
    bondInstanced.setMatrixAt(idx, _mat4);
  });
  bondInstanced.instanceMatrix.needsUpdate = true;
  bondInstanced.computeBoundingSphere();
  rotorGroup.add(bondInstanced);
  disposables.push(unitCylGeo, bondMat);

  // Codon Triplet Highlight Overlay Group (toggled via UI)
  const codonGroup = new THREE.Group();
  codonGroup.name = 'rna_codon_overlay';
  codonGroup.visible = false;
  rotorGroup.add(codonGroup);

  const codonBadgeSprites: THREE.Sprite[] = [];

  RNA_CODONS.forEach((codon) => {
    const i0 = codon.index * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;

    const accentHex =
      codon.role === 'start' ? 0x10b981 : codon.role === 'stop' ? 0xf59e0b : 0x38bdf8;

    // Smooth curved outer arc spanning nucleotides i0 -> i1 -> i2
    const arcPoints: THREE.Vector3[] = [];
    const subSteps = 14;
    for (let s = 0; s <= subSteps; s++) {
      const t = s / subSteps;
      const idxFloat = i0 + t * 2;
      const ang = idxFloat * stepAngle;
      const yy = startY + idxFloat * stepY;
      const rr = helixRadius + 0.145;
      arcPoints.push(new THREE.Vector3(Math.cos(ang) * rr, yy, Math.sin(ang) * rr));
    }
    const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
    const arcGeo = new THREE.TubeGeometry(arcCurve, 28, 0.017, 10, false);
    const arcMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0.9,
    });
    const arcMesh = new THREE.Mesh(arcGeo, arcMat);
    arcMesh.userData = { model: 'rna', codonIndex: codon.index } as InteractiveMeta;
    codonGroup.add(arcMesh);
    interactiveMeshes.push(arcMesh);
    disposables.push(arcGeo, arcMat);

    // End cap spheres on the codon bracket
    const capGeo = new THREE.SphereGeometry(0.024, 12, 10);
    const capStart = new THREE.Mesh(capGeo, arcMat);
    capStart.position.copy(arcPoints[0]);
    const capEnd = new THREE.Mesh(capGeo, arcMat);
    capEnd.position.copy(arcPoints[arcPoints.length - 1]);
    codonGroup.add(capStart, capEnd);
    disposables.push(capGeo);

    // Floating crisp CanvasTexture plaque next to the midpoint of the codon arc
    const midAngle = i1 * stepAngle;
    const midY = startY + i1 * stepY;
    const badgeRadius = helixRadius + 0.34;

    const badgeTex = createCodonBadgeTexture(
      codon.index,
      codon.triplet,
      codon.aminoAcid,
      codon.role,
      maxAnisotropy,
    );
    const spriteMat = new THREE.SpriteMaterial({
      map: badgeTex,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(
      Math.cos(midAngle) * badgeRadius,
      midY,
      Math.sin(midAngle) * badgeRadius,
    );
    sprite.scale.set(0.46, 0.172, 1);
    sprite.userData = { model: 'rna', codonIndex: codon.index } as InteractiveMeta;
    codonGroup.add(sprite);
    codonBadgeSprites.push(sprite);
    interactiveMeshes.push(sprite);
    disposables.push(badgeTex, spriteMat);
  });

  // Ground stand strictly flush on TABLE_TOP_Y + 0.002 via Box3
  groundStandFlushOnTable(root);

  // Soft contact shadow directly under stand on table
  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(stand.width * 1.18, stand.depth * 1.32);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = TABLE_TOP_Y + 0.0008 - root.position.y;
  root.add(shadowMesh);
  disposables.push(shadowTex, shadowGeo, shadowMat);

  return {
    model: 'rna',
    root,
    rotorGroup,
    codonGroup,
    codonBadgeSprites,
    interactiveMeshes,
    partMaterials,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Builds the matching companion 3D Double-Stranded DNA Model (synchronized OpenLab 3D style).
 */
export function buildDnaModel(
  maxAnisotropy: number,
  enableShadows: boolean,
): MolecularModelInstance {
  const disposables: { dispose: () => void }[] = [];
  const interactiveMeshes: THREE.Object3D[] = [];

  const partMaterials: Partial<Record<PartId, THREE.MeshStandardMaterial>> = {
    deoxyribose: createPartMaterial(PART_COLORS.deoxyribose),
    phosphate: createPartMaterial(PART_COLORS.phosphate, true),
    adenine: createPartMaterial(PART_COLORS.adenine),
    thymine: createPartMaterial(PART_COLORS.thymine),
    guanine: createPartMaterial(PART_COLORS.guanine),
    cytosine: createPartMaterial(PART_COLORS.cytosine),
  };
  Object.values(partMaterials).forEach((m) => m && disposables.push(m));

  const root = new THREE.Group();
  root.name = 'dna_model_root';

  const stand = createDisplayStand(
    'MÔ HÌNH CẤU TRÚC KHÔNG GIAN DNA (XOẮN KÉP)',
    [
      { label: 'ADENINE (A)', color: PART_COLORS.adenine, partId: 'adenine' },
      {
        label: 'THYMINE (T)',
        sublabel: 'Đặc trưng DNA',
        color: PART_COLORS.thymine,
        partId: 'thymine',
      },
      { label: 'GUANINE (G)', color: PART_COLORS.guanine, partId: 'guanine' },
      { label: 'CYTOSINE (C)', color: PART_COLORS.cytosine, partId: 'cytosine' },
    ],
    [
      {
        label: 'ĐƯỜNG DEOXYRIBOSE',
        sublabel: '(C₅H₁₀O₄)',
        color: PART_COLORS.deoxyribose,
        partId: 'deoxyribose',
        radius: 0.052,
      },
      {
        label: 'NHÓM PHOSPHATE',
        sublabel: '(-PO₄)',
        color: PART_COLORS.phosphate,
        partId: 'phosphate',
        radius: 0.036,
      },
    ],
    partMaterials,
    interactiveMeshes,
    'dna',
    maxAnisotropy,
    enableShadows,
  );
  root.add(stand.standGroup);
  disposables.push(...stand.disposables);

  const rotorGroup = new THREE.Group();
  rotorGroup.name = 'dna_rotor_group';
  root.add(rotorGroup);

  const count = DNA_SEQUENCE_LEFT.length; // 14 base pairs
  const startY = stand.standTopY + 0.25;
  const endY = stand.spindleTopY - 0.18;
  const stepY = (endY - startY) / (count - 1);
  const helixRadius = 0.44;
  const stepAngle = (Math.PI * 2) / 10;

  const sugarGeo = new THREE.SphereGeometry(0.064, 22, 18);
  const phosphateGeo = new THREE.SphereGeometry(0.042, 18, 14);
  const halfRungGeo = new THREE.CylinderGeometry(0.025, 0.025, helixRadius - 0.055, 16);
  halfRungGeo.rotateZ(Math.PI / 2);
  const hBondRingGeo = new THREE.TorusGeometry(0.032, 0.008, 8, 16);
  hBondRingGeo.rotateY(Math.PI / 2);
  const hBondMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.5,
  });
  disposables.push(sugarGeo, phosphateGeo, halfRungGeo, hBondRingGeo, hBondMat);

  const strandA_Sugars: THREE.Vector3[] = [];
  const strandB_Sugars: THREE.Vector3[] = [];
  const strandA_Phosphates: THREE.Vector3[] = [];
  const strandB_Phosphates: THREE.Vector3[] = [];

  for (let i = 0; i < count; i++) {
    const baseL = DNA_SEQUENCE_LEFT[i];
    const baseR = DNA_BASE_COMPLEMENT[baseL];
    const partL = BASE_TO_PART_ID[baseL];
    const partR = BASE_TO_PART_ID[baseR];

    const angleA = i * stepAngle;
    const angleB = angleA + Math.PI; // Opposite strand 180 deg offset
    const y = startY + i * stepY;

    const posA = new THREE.Vector3(Math.cos(angleA) * helixRadius, y, Math.sin(angleA) * helixRadius);
    const posB = new THREE.Vector3(Math.cos(angleB) * helixRadius, y, Math.sin(angleB) * helixRadius);
    strandA_Sugars.push(posA);
    strandB_Sugars.push(posB);

    const sugarA = new THREE.Mesh(sugarGeo, partMaterials.deoxyribose!);
    sugarA.position.copy(posA);
    sugarA.castShadow = enableShadows;
    sugarA.userData = { model: 'dna', partId: 'deoxyribose' } as InteractiveMeta;

    const sugarB = new THREE.Mesh(sugarGeo, partMaterials.deoxyribose!);
    sugarB.position.copy(posB);
    sugarB.castShadow = enableShadows;
    sugarB.userData = { model: 'dna', partId: 'deoxyribose' } as InteractiveMeta;

    rotorGroup.add(sugarA, sugarB);
    interactiveMeshes.push(sugarA, sugarB);

    if (i < count - 1) {
      const pAngA = angleA + stepAngle * 0.5;
      const pAngB = angleB + stepAngle * 0.5;
      const pY = y + stepY * 0.5;
      const pRad = helixRadius * 1.05;

      const pPosA = new THREE.Vector3(Math.cos(pAngA) * pRad, pY, Math.sin(pAngA) * pRad);
      const pPosB = new THREE.Vector3(Math.cos(pAngB) * pRad, pY, Math.sin(pAngB) * pRad);
      strandA_Phosphates.push(pPosA);
      strandB_Phosphates.push(pPosB);

      const pMeshA = new THREE.Mesh(phosphateGeo, partMaterials.phosphate!);
      pMeshA.position.copy(pPosA);
      pMeshA.castShadow = enableShadows;
      pMeshA.userData = { model: 'dna', partId: 'phosphate' } as InteractiveMeta;

      const pMeshB = new THREE.Mesh(phosphateGeo, partMaterials.phosphate!);
      pMeshB.position.copy(pPosB);
      pMeshB.castShadow = enableShadows;
      pMeshB.userData = { model: 'dna', partId: 'phosphate' } as InteractiveMeta;

      rotorGroup.add(pMeshA, pMeshB);
      interactiveMeshes.push(pMeshA, pMeshB);
    }

    // Paired base rungs meeting across the central spindle
    const halfOffset = (helixRadius - 0.055) * 0.5 + 0.022;
    const rungL = new THREE.Mesh(halfRungGeo, partMaterials[partL]!);
    rungL.position.set(Math.cos(angleA) * halfOffset, y, Math.sin(angleA) * halfOffset);
    rungL.rotation.y = -angleA;
    rungL.castShadow = enableShadows;
    rungL.userData = { model: 'dna', partId: partL } as InteractiveMeta;

    const rungR = new THREE.Mesh(halfRungGeo, partMaterials[partR]!);
    rungR.position.set(Math.cos(angleB) * halfOffset, y, Math.sin(angleB) * halfOffset);
    rungR.rotation.y = -angleB;
    rungR.castShadow = enableShadows;
    rungR.userData = { model: 'dna', partId: partR } as InteractiveMeta;

    rotorGroup.add(rungL, rungR);
    interactiveMeshes.push(rungL, rungR);
  }

  // InstancedMesh for DNA covalent backbone links
  const bondSegments: { a: THREE.Vector3; b: THREE.Vector3; radius: number }[] = [];
  for (let i = 0; i < count - 1; i++) {
    bondSegments.push({ a: strandA_Sugars[i], b: strandA_Phosphates[i], radius: 0.015 });
    bondSegments.push({ a: strandA_Phosphates[i], b: strandA_Sugars[i + 1], radius: 0.015 });
    bondSegments.push({ a: strandB_Sugars[i], b: strandB_Phosphates[i], radius: 0.015 });
    bondSegments.push({ a: strandB_Phosphates[i], b: strandB_Sugars[i + 1], radius: 0.015 });
  }
  const unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
  const bondMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.45,
  });
  const bondInstanced = new THREE.InstancedMesh(unitCylGeo, bondMat, bondSegments.length);
  bondInstanced.castShadow = enableShadows;
  bondSegments.forEach((seg, idx) => {
    orientCylinderMatrix(seg.a, seg.b, seg.radius, _mat4);
    bondInstanced.setMatrixAt(idx, _mat4);
  });
  bondInstanced.instanceMatrix.needsUpdate = true;
  bondInstanced.computeBoundingSphere();
  rotorGroup.add(bondInstanced);
  disposables.push(unitCylGeo, bondMat);

  groundStandFlushOnTable(root);

  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(stand.width * 1.18, stand.depth * 1.32);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = TABLE_TOP_Y + 0.0008 - root.position.y;
  root.add(shadowMesh);
  disposables.push(shadowTex, shadowGeo, shadowMat);

  return {
    model: 'dna',
    root,
    rotorGroup,
    interactiveMeshes,
    partMaterials,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
