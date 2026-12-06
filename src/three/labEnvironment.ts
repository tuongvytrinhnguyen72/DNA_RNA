import * as THREE from 'three';
import { TABLE_TOP_Y } from './molecularModels';
import { createLabBenchTexture } from './textures';

export interface LabEnvironmentInstance {
  group: THREE.Group;
  dispose: () => void;
}

export function buildLabEnvironment(
  maxAnisotropy: number,
  enableShadows: boolean,
): LabEnvironmentInstance {
  const disposables: { dispose: () => void }[] = [];
  const group = new THREE.Group();
  group.name = 'openlab_environment';

  // Epoxy benchtop texture
  const benchTex = createLabBenchTexture(maxAnisotropy);
  const benchW = 7.4;
  const benchD = 3.2;
  const benchThick = 0.12;

  // Main epoxy lab table top (top surface at y = TABLE_TOP_Y = 0)
  const topGeo = new THREE.BoxGeometry(benchW, benchThick, benchD);
  const topMat = new THREE.MeshStandardMaterial({
    map: benchTex,
    roughness: 0.48,
    metalness: 0.12,
  });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.position.y = TABLE_TOP_Y - benchThick / 2;
  topMesh.receiveShadow = enableShadows;
  group.add(topMesh);

  // Dark anodized aluminum edge trim around benchtop
  const edgeGeo = new THREE.BoxGeometry(benchW + 0.04, 0.045, benchD + 0.04);
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.65,
  });
  const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
  edgeMesh.position.y = TABLE_TOP_Y - benchThick + 0.02;
  group.add(edgeMesh);

  // Brushed stainless bench frame & 4 legs reaching floor at y = -1.65
  const floorY = -1.65;
  const legHeight = TABLE_TOP_Y - benchThick - floorY;
  const legGeo = new THREE.BoxGeometry(0.11, legHeight, 0.11);
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.35,
    metalness: 0.78,
  });
  const legOffsets: [number, number][] = [
    [-benchW / 2 + 0.3, -benchD / 2 + 0.25],
    [benchW / 2 - 0.3, -benchD / 2 + 0.25],
    [-benchW / 2 + 0.3, benchD / 2 - 0.25],
    [benchW / 2 - 0.3, benchD / 2 - 0.25],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, floorY + legHeight / 2, lz);
    group.add(leg);
  });

  // Under-table crossbar frame
  const railGeo = new THREE.BoxGeometry(benchW - 0.6, 0.07, 0.07);
  const railFront = new THREE.Mesh(railGeo, legMat);
  railFront.position.set(0, TABLE_TOP_Y - benchThick - 0.08, benchD / 2 - 0.25);
  const railBack = new THREE.Mesh(railGeo, legMat);
  railBack.position.set(0, TABLE_TOP_Y - benchThick - 0.08, -benchD / 2 + 0.25);
  group.add(railFront, railBack);

  // Broad laboratory floor extending smoothly into fog
  const floorGeo = new THREE.PlaneGeometry(60, 60);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.78,
    metalness: 0.1,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = floorY;
  floorMesh.receiveShadow = enableShadows;
  group.add(floorMesh);

  // Subtle architectural rear lab wall panel (creates natural depth separation)
  const wallGeo = new THREE.PlaneGeometry(24, 9);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x111a2e,
    roughness: 0.85,
    metalness: 0.05,
  });
  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.position.set(0, 2.8, -3.4);
  group.add(wallMesh);

  // Subtle brushed-metal laboratory trim rail along the back wall
  const wallTrimGeo = new THREE.BoxGeometry(12, 0.04, 0.05);
  const wallTrimMesh = new THREE.Mesh(wallTrimGeo, legMat);
  wallTrimMesh.position.set(0, 0.45, -3.37);
  group.add(wallTrimMesh);

  disposables.push(
    benchTex,
    topGeo,
    topMat,
    edgeGeo,
    edgeMat,
    legGeo,
    legMat,
    railGeo,
    floorGeo,
    floorMat,
    wallGeo,
    wallMat,
    wallTrimGeo,
  );

  return {
    group,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
