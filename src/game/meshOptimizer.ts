import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Merges static leaf THREE.Mesh children under `root` grouped by material + shadow mode.
 * Any object in `preserveSet` (and all of its descendants) is left completely untouched
 * so animated doors, flags, guards, rotators, muzzles, and async Sketchfab mounts keep working.
 */
export function mergeStaticMeshesByMaterial(
  root: THREE.Object3D,
  preserveSet?: ReadonlySet<THREE.Object3D>,
): void {
  root.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();

  const isPreserved = (obj: THREE.Object3D): boolean => {
    if (!preserveSet || preserveSet.size === 0) return false;
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (preserveSet.has(cur)) return true;
      if (cur === root) break;
      cur = cur.parent;
    }
    return false;
  };

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    meshes: THREE.Mesh[];
  }

  const buckets = new Map<string, Bucket>();

  root.traverse((obj) => {
    if (obj === root) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if ((obj as THREE.InstancedMesh).isInstancedMesh) return;
    if (mesh.children.length > 0) return;
    if (!mesh.visible) return;
    if (Array.isArray(mesh.material)) return;
    if (isPreserved(mesh)) return;

    const mat = mesh.material;
    const key = `${mat.uuid}|${mesh.castShadow ? 1 : 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        meshes: [],
      };
      buckets.set(key, bucket);
    } else if (mesh.receiveShadow) {
      bucket.receiveShadow = true;
    }
    bucket.meshes.push(mesh);
  });

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;

    const prepared: THREE.BufferGeometry[] = [];
    const mergedSources: THREE.Mesh[] = [];
    const allHaveColor = bucket.meshes.every((m) => Boolean(m.geometry.getAttribute('color')));

    for (const mesh of bucket.meshes) {
      const posAttr = mesh.geometry.getAttribute('position');
      if (!posAttr || posAttr.count === 0) continue;

      let geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      relMatrix.multiplyMatrices(rootInv, mesh.matrixWorld);
      geo.applyMatrix4(relMatrix);

      if (!geo.getAttribute('normal')) {
        geo.computeVertexNormals();
      }
      if (!geo.getAttribute('uv')) {
        const count = geo.getAttribute('position').count;
        geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }

      // Normalize attribute keys so mergeGeometries never rejects mixed primitives
      for (const attrName of Object.keys(geo.attributes)) {
        if (
          attrName !== 'position' &&
          attrName !== 'normal' &&
          attrName !== 'uv' &&
          !(allHaveColor && attrName === 'color')
        ) {
          geo.deleteAttribute(attrName);
        }
      }

      prepared.push(geo);
      mergedSources.push(mesh);
    }

    if (prepared.length < 2) {
      for (const g of prepared) g.dispose();
      continue;
    }

    const mergedGeo = mergeGeometries(prepared, false);
    for (const g of prepared) g.dispose();
    if (!mergedGeo) continue;

    mergedGeo.computeBoundingBox();
    mergedGeo.computeBoundingSphere();

    const combined = new THREE.Mesh(mergedGeo, bucket.material);
    combined.castShadow = bucket.castShadow;
    combined.receiveShadow = bucket.receiveShadow;
    root.add(combined);

    for (const oldMesh of mergedSources) {
      oldMesh.parent?.remove(oldMesh);
      oldMesh.geometry.dispose();
    }
  }
}
