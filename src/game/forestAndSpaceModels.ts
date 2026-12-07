import * as THREE from 'three';
import { CONCRETE_FACILITY_WALL_OBSTACLES } from './spaceAndForestLogic';
import { buildChinookTransportHelicopterRig } from './arsenalAndAirModels';
import { mergeStaticMeshesByMaterial } from './meshOptimizer';

export interface TransportHelicopterRig {
  group: THREE.Group;
  lod: THREE.LOD;
  mainRotorPivot: THREE.Group;
  tailRotorPivot: THREE.Group;
  rearRotorPivot?: THREE.Group;
  cabinDoorMesh: THREE.Mesh;
  rocketPods: THREE.Group;
  searchlight: THREE.Mesh;
}

export function createIraqiFlagCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Red stripe
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 512, 106);
    // White stripe
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 106, 512, 108);
    // Black stripe
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 214, 512, 106);
    // Green Takbir emblem ("الله أكبر")
    ctx.fillStyle = '#007a3d';
    ctx.font = 'bold 58px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الله أكبر', 256, 162);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildTransportHelicopterRig(flagTex: THREE.Texture): TransportHelicopterRig {
  return buildChinookTransportHelicopterRig(flagTex);
}

export function buildConcreteFacilityWallsGroup(): THREE.Group {
  const concreteWallsGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 });
  for (const w of CONCRETE_FACILITY_WALL_OBSTACLES) {
    const ww = w.maxX - w.minX;
    const wd = w.maxZ - w.minZ;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(ww, 5.2, wd), wallMat);
    mesh.position.set((w.minX + w.maxX) * 0.5, 2.6, (w.minZ + w.maxZ) * 0.5);
    concreteWallsGroup.add(mesh);
  }
  mergeStaticMeshesByMaterial(concreteWallsGroup);
  return concreteWallsGroup;
}

