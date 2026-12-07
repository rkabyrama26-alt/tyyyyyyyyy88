import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Minimal FileReader polyfill for Node 22 so Three.js GLTFExporter { binary: true } exports genuine GLB buffers
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class NodeFileReader {
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (this.onloadend) this.onloadend({ target: this });
          if (this.onload) this.onload({ target: this });
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
    readAsDataURL(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64');
          const mime = blob.type || 'application/octet-stream';
          this.result = `data:${mime};base64,${b64}`;
          if (this.onloadend) this.onloadend({ target: this });
          if (this.onload) this.onload({ target: this });
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
  };
}

const OUT_DIR = path.resolve(process.cwd(), 'public/models');
fs.mkdirSync(OUT_DIR, { recursive: true });

const _tmpColor = new THREE.Color();

function paintGeo(rawGeo, hex) {
  const geo = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
  const count = geo.attributes.position.count;
  const colors = new Float32Array(count * 3);
  _tmpColor.setHex(hex);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = _tmpColor.r;
    colors[i * 3 + 1] = _tmpColor.g;
    colors[i * 3 + 2] = _tmpColor.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  if (!geo.attributes.normal) {
    geo.computeVertexNormals();
  }
  // Ensure consistent uv presence for mergeGeometries
  if (!geo.attributes.uv) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  return geo;
}

function buildColoredMesh(name, parts, matProps = {}) {
  const geo = mergeGeometries(parts, false);
  geo.computeBoundingSphere();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: matProps.roughness ?? 0.65,
    metalness: matProps.metalness ?? 0.18,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  return mesh;
}

function latheBody(pts, segs = 12) {
  const vecs = pts.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(vecs, segs);
}

// Extruded contoured slab/wing helper
function wingShapeGeo(coords, depth = 0.14) {
  const sh = new THREE.Shape();
  sh.moveTo(coords[0][0], coords[0][1]);
  for (let i = 1; i < coords.length; i++) sh.lineTo(coords[i][0], coords[i][1]);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

// 1. REAL ANATOMICAL SOLDIER RIGS (No cubes! Contoured torso, vest, arms, helmet, nose/eyes/ears, curved boots, rifle)
function makeSoldierScene(variant) {
  const scene = new THREE.Group();
  const isAlly = variant === 'allied';
  const isPres = variant === 'president';
  const clothHex = isPres ? 0x1e293b : isAlly ? 0x4f5a41 : 0x262626;
  const pantHex = isPres ? 0x161e2b : isAlly ? 0x434d36 : 0x1f2224;
  const vestHex = isPres ? 0xd97706 : isAlly ? 0x5c5340 : 0x3b352d;
  const helmHex = isPres ? 0x1e293b : isAlly ? 0x39442f : 0x1c1917;
  const bootHex = 0x1b1815;
  const skinHex = 0xc99672;
  const gunHex = 0x1c2128;
  const woodHex = 0x6c4223;
  const eyeHex = 0x111827;

  const legGeoParts = (sideSign) => {
    const lx = sideSign * 0.145;
    // Grounded from y=0.0 up to hip y=0.96 (matches SOLDIER_HIP_Y = 0.96 cleanly!)
    return [
      // Anatomical tapered thigh & calf via Lathe
      paintGeo(
        latheBody(
          [
            [0.055, 0.22],
            [0.072, 0.38],
            [0.088, 0.56],
            [0.105, 0.78],
            [0.112, 0.94],
            [0.08, 0.97],
          ],
          10,
        )
          .scale(0.95, 1.0, 1.06)
          .translate(lx, 0, 0),
        pantHex,
      ),
      // Molded knee guard
      paintGeo(new THREE.SphereGeometry(0.078, 8, 6).scale(0.95, 1.1, 0.72).translate(lx, 0.52, -0.075), vestHex),
      // Rounded combat boot + ankle + sole (min.y = 0)
      paintGeo(
        latheBody(
          [
            [0.076, 0.0],
            [0.082, 0.06],
            [0.074, 0.18],
            [0.068, 0.26],
          ],
          10,
        ).translate(lx, 0, -0.02),
        bootHex,
      ),
      paintGeo(
        new THREE.CapsuleGeometry(0.058, 0.12, 4, 8).rotateX(Math.PI / 2).scale(1.02, 0.75, 1.15).translate(lx, 0.055, -0.09),
        bootHex,
      ),
    ];
  };

  scene.add(buildColoredMesh('soldier_left_leg', legGeoParts(-1), { roughness: 0.8, metalness: 0.08 }));
  scene.add(buildColoredMesh('soldier_right_leg', legGeoParts(1), { roughness: 0.8, metalness: 0.08 }));

  const torsoParts = [
    // Contoured pelvis & waist belt
    paintGeo(
      latheBody(
        [
          [0.18, 0.93],
          [0.21, 1.04],
          [0.19, 1.14],
          [0.23, 1.36],
          [0.245, 1.54],
          [0.14, 1.62],
          [0.068, 1.65],
        ],
        12,
      ).scale(1.12, 1.0, 0.72),
      clothHex,
    ),
    // Tactical plate carrier vest + sculpted mag pouches + belt rig
    paintGeo(
      latheBody(
        [
          [0.205, 1.1],
          [0.228, 1.28],
          [0.235, 1.5],
          [0.175, 1.56],
        ],
        10,
      ).scale(1.1, 1.0, 0.78),
      isPres ? clothHex : vestHex,
    ),
    // Belt pouches (rounded capsules)
    paintGeo(new THREE.CapsuleGeometry(0.042, 0.07, 4, 6).translate(-0.14, 1.15, -0.17), vestHex),
    paintGeo(new THREE.CapsuleGeometry(0.042, 0.07, 4, 6).translate(0.14, 1.15, -0.17), vestHex),
    paintGeo(new THREE.CapsuleGeometry(0.045, 0.08, 4, 6).translate(0, 1.15, -0.17), vestHex),
    // Tactical rounded backpack
    paintGeo(new THREE.CapsuleGeometry(0.14, 0.24, 5, 8).scale(1.1, 1.0, 0.65).translate(0, 1.35, 0.22), isPres ? clothHex : vestHex),
    // Neck & anatomical sculpted cranial head
    paintGeo(new THREE.CylinderGeometry(0.068, 0.082, 0.14, 10).translate(0, 1.68, 0), skinHex),
    paintGeo(new THREE.SphereGeometry(0.155, 12, 10).scale(0.9, 1.12, 0.98).translate(0, 1.88, -0.01), skinHex),
    // Chin / Jawline contour
    paintGeo(new THREE.SphereGeometry(0.105, 10, 8).scale(0.9, 0.85, 0.92).translate(0, 1.79, -0.055), skinHex),
    // Nose bridge, brows, eyes & ears
    paintGeo(new THREE.ConeGeometry(0.024, 0.075, 7).rotateX(-Math.PI * 0.35).translate(0, 1.87, -0.165), skinHex),
    paintGeo(new THREE.SphereGeometry(0.015, 6, 5).translate(-0.054, 1.9, -0.146), eyeHex),
    paintGeo(new THREE.SphereGeometry(0.015, 6, 5).translate(0.054, 1.9, -0.146), eyeHex),
    paintGeo(new THREE.SphereGeometry(0.026, 6, 5).scale(0.45, 1.3, 0.8).translate(-0.14, 1.88, 0.01), skinHex),
    paintGeo(new THREE.SphereGeometry(0.026, 6, 5).scale(0.45, 1.3, 0.8).translate(0.14, 1.88, 0.01), skinHex),
    // Contoured Shoulders & Articulated Upper/Lower Arms gripping rifle
    paintGeo(new THREE.SphereGeometry(0.11, 8, 7).translate(-0.29, 1.5, 0), clothHex),
    paintGeo(new THREE.SphereGeometry(0.11, 8, 7).translate(0.29, 1.5, 0), clothHex),
    paintGeo(new THREE.CapsuleGeometry(0.066, 0.25, 4, 8).rotateX(0.35).rotateZ(0.16).translate(-0.29, 1.36, -0.07), clothHex),
    paintGeo(new THREE.CapsuleGeometry(0.066, 0.25, 4, 8).rotateX(0.35).rotateZ(-0.16).translate(0.29, 1.36, -0.07), clothHex),
    paintGeo(new THREE.CapsuleGeometry(0.054, 0.24, 4, 8).rotateX(Math.PI * 0.44).rotateZ(-0.32).translate(-0.18, 1.24, -0.24), skinHex),
    paintGeo(new THREE.CapsuleGeometry(0.054, 0.24, 4, 8).rotateX(Math.PI * 0.44).rotateZ(0.25).translate(0.19, 1.24, -0.22), skinHex),
  ];

  if (isPres) {
    // Formal gold sash + silver hair crest for state president
    torsoParts.push(
      paintGeo(new THREE.TorusGeometry(0.21, 0.032, 6, 14).rotateX(Math.PI * 0.48).rotateY(0.55).translate(0, 1.38, -0.01), 0xfbbf24),
      paintGeo(new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56).translate(0, 1.92, 0.01), 0x64748b),
    );
  } else if (isAlly) {
    // Ballistic FAST helmet + NVG mount + goggles + ear comms
    torsoParts.push(
      paintGeo(new THREE.SphereGeometry(0.188, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.64).scale(0.98, 1.02, 1.05).translate(0, 1.92, 0.01), helmHex),
      paintGeo(new THREE.CylinderGeometry(0.034, 0.04, 0.06, 8).rotateX(Math.PI / 2).translate(0, 2.02, -0.175), 0x1e293b),
      paintGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 7).rotateX(Math.PI / 2).translate(-0.04, 2.04, -0.21), 0x0ea5e9),
      paintGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 7).rotateX(Math.PI / 2).translate(0.04, 2.04, -0.21), 0x0ea5e9),
    );
  } else {
    // Hostile combat helmet / tactical keffiyeh wrap & respirator mask
    torsoParts.push(
      paintGeo(new THREE.SphereGeometry(0.185, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.65).translate(0, 1.92, 0.01), helmHex),
      paintGeo(new THREE.CapsuleGeometry(0.075, 0.14, 4, 8).rotateZ(Math.PI / 2).translate(0, 1.81, -0.09), 0x18181b),
      paintGeo(new THREE.CylinderGeometry(0.042, 0.048, 0.07, 8).rotateX(Math.PI / 2).translate(0, 1.79, -0.17), 0x374151),
    );
  }

  if (!isPres) {
    // Rifle / Carbine slung in ready posture along -Z (with top rail optic, curved magazine & barrel, max height 2.25m)
    torsoParts.push(
      paintGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.56, 8).rotateX(Math.PI / 2).translate(0.06, 1.26, -0.34), gunHex),
      paintGeo(new THREE.CylinderGeometry(0.018, 0.022, 0.55, 8).rotateX(Math.PI / 2).translate(0.06, 1.27, -0.78), gunHex),
      paintGeo(new THREE.CylinderGeometry(0.022, 0.025, 0.18, 8).rotateX(Math.PI / 2).translate(0.06, 1.33, -0.3), 0x334155),
      paintGeo(new THREE.CylinderGeometry(0.022, 0.024, 0.22, 7).rotateX(0.32).translate(0.06, 1.11, -0.36), isAlly ? gunHex : woodHex),
      paintGeo(new THREE.CylinderGeometry(0.028, 0.035, 0.24, 7).rotateX(Math.PI / 2).translate(0.08, 1.24, -0.04), isAlly ? gunHex : woodHex),
    );
  }

  // Slight crown crest to normalize max.y cleanly to 2.25m
  torsoParts.push(paintGeo(new THREE.SphereGeometry(0.025, 6, 5).translate(0, 2.225, 0), helmHex));

  scene.add(buildColoredMesh('soldier_torso', torsoParts, { roughness: 0.72, metalness: 0.14 }));
  return scene;
}

// 2. VEHICLES (Tanks, SUVs, Humvee, MLRS, Air Defense Systems, Jets, Helicopter, Submarine, Attack Drone)
function makeTankScene(variant) {
  const scene = new THREE.Group();
  const hullHex = variant === 'abrams' ? 0xc2ab84 : 0x526146;
  const accentHex = variant === 'abrams' ? 0x9b845e : 0x3c4832;
  const trackHex = 0x1c1e22;
  const gunHex = variant === 'abrams' ? 0xb59c72 : 0x46543c;

  const hullParts = [
    // Sloped glacis & lower armored hull
    paintGeo(wingShapeGeo([[-1.45, 3.6], [1.45, 3.6], [1.35, -3.5], [-1.35, -3.5]], 1.05).translate(0, 0.52, 0), hullHex),
    paintGeo(new THREE.CylinderGeometry(0.95, 1.2, 2.2, 8).rotateX(Math.PI / 2).scale(1.3, 0.48, 1.0).translate(0, 1.1, -2.9), accentHex),
    // Armored side skirts & roadwheels (7 pairs!)
    paintGeo(new THREE.BoxGeometry(0.34, 0.72, 6.9).translate(-1.62, 0.85, 0), accentHex),
    paintGeo(new THREE.BoxGeometry(0.34, 0.72, 6.9).translate(1.62, 0.85, 0), accentHex),
    paintGeo(new THREE.BoxGeometry(0.55, 0.88, 6.8).translate(-1.45, 0.44, 0), trackHex),
    paintGeo(new THREE.BoxGeometry(0.55, 0.88, 6.8).translate(1.45, 0.44, 0), trackHex),
  ];
  for (let w = 0; w < 7; w++) {
    const wz = -2.85 + w * 0.95;
    hullParts.push(
      paintGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.58, 10).rotateZ(Math.PI / 2).translate(-1.45, 0.38, wz), 0x2d333b),
      paintGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.58, 10).rotateZ(Math.PI / 2).translate(1.45, 0.38, wz), 0x2d333b),
    );
  }
  scene.add(buildColoredMesh('tank_hull', hullParts, { roughness: 0.56, metalness: 0.34 }));

  const turretParts = [
    paintGeo(
      (variant === 'abrams'
        ? wingShapeGeo([[-1.25, 1.75], [1.25, 1.75], [0.85, -1.55], [-0.85, -1.55]], 0.76)
        : new THREE.CylinderGeometry(1.05, 1.38, 0.78, 12).scale(1.1, 1.0, 1.25)
      ).translate(0, variant === 'abrams' ? 1.56 : 1.94, 0.1),
      hullHex,
    ),
    // Main 120mm / 125mm cannon barrel pointing -Z
    paintGeo(new THREE.CylinderGeometry(0.085, 0.11, 5.2, 10).rotateX(Math.PI / 2).translate(0, 1.98, -3.55), gunHex),
    paintGeo(new THREE.CylinderGeometry(0.145, 0.145, 0.72, 10).rotateX(Math.PI / 2).translate(0, 1.98, -3.1), accentHex),
    // Commander cupola + RWS + antenna
    paintGeo(new THREE.CylinderGeometry(0.35, 0.42, 0.28, 10).translate(-0.55, 2.46, 0.2), accentHex),
    paintGeo(new THREE.CylinderGeometry(0.025, 0.03, 1.1, 6).translate(0.95, 2.75, 1.2), 0x1e293b),
  ];
  scene.add(buildColoredMesh('tank_turret', turretParts, { roughness: 0.5, metalness: 0.4 }));
  return scene;
}

function makeSuvOrHumveeScene(kind) {
  const scene = new THREE.Group();
  const isSuv = kind === 'suv';
  const bodyHex = isSuv ? 0x111827 : 0xbba47a;
  const glassHex = 0x1e293b;
  const chromeHex = isSuv ? 0xd1d5db : 0x3f4739;
  const tireHex = 0x141619;

  const parts = [
    // Lower chassis & fenders
    paintGeo(new THREE.CylinderGeometry(0.95, 1.05, isSuv ? 5.3 : 4.55, 10).rotateX(Math.PI / 2).scale(1.12, 0.44, 1.0).translate(0, 0.85, 0), bodyHex),
    // Cabin greenhouse with sculpted sloped windshield
    paintGeo(wingShapeGeo([[-0.98, isSuv ? 2.15 : 1.4], [0.98, isSuv ? 2.15 : 1.4], [0.92, -0.75], [-0.92, -0.75]], 0.76).translate(0, 1.15, 0.25), bodyHex),
    paintGeo(new THREE.BoxGeometry(1.86, 0.6, isSuv ? 2.65 : 1.85).translate(0, 1.54, 0.35), glassHex),
    paintGeo(new THREE.BoxGeometry(1.96, 0.22, 0.28).translate(0, 0.62, isSuv ? -2.72 : -2.35), chromeHex),
    paintGeo(new THREE.BoxGeometry(1.96, 0.22, 0.28).translate(0, 0.62, isSuv ? 2.72 : 2.35), chromeHex),
  ];
  if (!isSuv) {
    // Roof turret ring + .50 cal HMG pointing -Z
    parts.push(
      paintGeo(new THREE.CylinderGeometry(0.45, 0.48, 0.22, 12).translate(0, 2.02, 0.1), chromeHex),
      paintGeo(new THREE.CylinderGeometry(0.032, 0.04, 1.25, 8).rotateX(Math.PI / 2).translate(0, 2.18, -0.58), 0x111827),
    );
  }
  for (const wx of [-1.06, 1.06]) {
    for (const wz of [isSuv ? -1.78 : -1.55, isSuv ? 1.78 : 1.55]) {
      parts.push(
        paintGeo(new THREE.CylinderGeometry(0.44, 0.44, 0.34, 14).rotateZ(Math.PI / 2).translate(wx, 0.44, wz), tireHex),
        paintGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10).rotateZ(Math.PI / 2).translate(wx, 0.44, wz), chromeHex),
      );
    }
  }
  scene.add(buildColoredMesh('vehicle_body', parts, { roughness: isSuv ? 0.28 : 0.62, metalness: isSuv ? 0.65 : 0.24 }));
  return scene;
}

function makeMlrsOrSamScene(kind) {
  const scene = new THREE.Group();
  const isPatriot = kind === 'patriot';
  const isS400 = kind === 's400';
  const isHq9 = kind === 'hq9';
  const isCiws = kind === 'ciws';
  const hullHex = isPatriot ? 0xc2ab84 : isS400 || isHq9 ? 0x4b5842 : 0x5c6852;
  const tubeHex = isPatriot ? 0xa38e68 : isCiws ? 0x334155 : 0x394534;

  if (isCiws) {
    const parts = [
      paintGeo(new THREE.CylinderGeometry(1.3, 1.55, 1.0, 12).translate(0, 0.5, 0), 0x334155),
      paintGeo(new THREE.SphereGeometry(1.05, 12, 9).scale(1.0, 0.9, 1.2).translate(0, 1.75, 0), 0x475569),
      paintGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8).rotateX(Math.PI / 2).translate(-0.35, 1.75, -1.2), 0x0f172a),
      paintGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8).rotateX(Math.PI / 2).translate(0.35, 1.75, -1.2), 0x0f172a),
      paintGeo(new THREE.SphereGeometry(0.55, 10, 8).translate(0, 3.05, 0.15), 0xe2e8f0),
    ];
    scene.add(buildColoredMesh('sam_ciws', parts, { roughness: 0.42, metalness: 0.56 }));
    return scene;
  }

  const parts = [
    // Heavy 8x8 truck chassis + armored forward cab
    paintGeo(new THREE.BoxGeometry(2.55, 0.72, 8.8).translate(0, 1.05, 0.2), hullHex),
    paintGeo(new THREE.BoxGeometry(2.45, 1.48, 2.3).translate(0, 2.05, -3.15), hullHex),
    paintGeo(new THREE.BoxGeometry(2.26, 0.65, 0.2).translate(0, 2.25, -4.25), 0x0f172a),
  ];
  for (const wx of [-1.25, 1.25]) {
    for (const wz of [-3.2, -1.0, 1.4, 3.4]) {
      parts.push(
        paintGeo(new THREE.CylinderGeometry(0.58, 0.58, 0.44, 12).rotateZ(Math.PI / 2).translate(wx, 0.58, wz), 0x16181c),
        paintGeo(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 8).rotateZ(Math.PI / 2).translate(wx, 0.58, wz), hullHex),
      );
    }
  }
  if (isPatriot || isS400 || isHq9) {
    const count = isPatriot ? 4 : 4;
    const elev = isS400 || isHq9 ? 1.18 : 0.62;
    for (let i = 0; i < count; i++) {
      const col = (i % 2 === 0 ? -0.58 : 0.58);
      const row = Math.floor(i / 2) * 0.92;
      parts.push(
        paintGeo(
          new THREE.CylinderGeometry(0.36, 0.38, 4.8, 12)
            .rotateX(Math.PI / 2 - elev)
            .translate(col, 2.7 + row * 0.45, 1.4 + row * 0.4),
          tubeHex,
        ),
      );
    }
  } else {
    // 12-tube MLRS pod
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        parts.push(
          paintGeo(
            new THREE.CylinderGeometry(0.18, 0.18, 4.4, 8)
              .rotateX(Math.PI / 2 - 0.52)
              .translate(-0.78 + c * 0.52, 2.35 + r * 0.42, 1.5),
            tubeHex,
          ),
        );
      }
    }
  }
  scene.add(buildColoredMesh('launcher_rig', parts, { roughness: 0.52, metalness: 0.38 }));
  return scene;
}

function makeAircraftScene(kind) {
  const scene = new THREE.Group();
  const isHeli = kind === 'heli';
  const isDrone = kind === 'drone' || kind === 'attack_drone';
  const isBomber = kind === 'bomber';
  const isCargo = kind === 'cargo';
  const isAirliner = kind === 'airliner';
  const fuselageHex = isAirliner
    ? 0xf8fafc
    : isBomber || kind === 'stealth'
    ? 0x1e242e
    : isDrone
    ? 0x334155
    : isCargo
    ? 0x64748b
    : isHeli
    ? 0x364334
    : 0x475569;

  if (isHeli) {
    const parts = [
      paintGeo(new THREE.CapsuleGeometry(0.95, 5.2, 6, 12).rotateX(Math.PI / 2).scale(0.85, 1.0, 1.0).translate(0, 1.65, -0.5), fuselageHex),
      paintGeo(new THREE.CylinderGeometry(0.22, 0.45, 6.2, 10).rotateX(Math.PI / 2).translate(0, 1.75, 4.6), fuselageHex),
      paintGeo(new THREE.SphereGeometry(0.68, 10, 8).scale(0.75, 0.72, 1.6).translate(0, 1.88, -2.35), 0x0ea5e9),
      // Stub weapon wings + rocket pods
      paintGeo(new THREE.BoxGeometry(4.4, 0.18, 0.9).translate(0, 1.45, -0.4), fuselageHex),
      paintGeo(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 8).rotateX(Math.PI / 2).translate(-1.85, 1.25, -0.4), 0x1e293b),
      paintGeo(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 8).rotateX(Math.PI / 2).translate(1.85, 1.25, -0.4), 0x1e293b),
      // Main 4-blade rotor + tail rotor + skids
      paintGeo(new THREE.BoxGeometry(10.6, 0.08, 0.26).translate(0, 2.85, -0.4), 0x0f172a),
      paintGeo(new THREE.BoxGeometry(0.26, 0.08, 10.6).translate(0, 2.85, -0.4), 0x0f172a),
      paintGeo(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6).rotateX(Math.PI / 2).translate(-0.95, 0.06, -0.4), 0x1e293b),
      paintGeo(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6).rotateX(Math.PI / 2).translate(0.95, 0.06, -0.4), 0x1e293b),
    ];
    scene.add(buildColoredMesh('helicopter', parts, { roughness: 0.46, metalness: 0.45 }));
    return scene;
  }

  if (isBomber) {
    // Flying wing B-2 silhouette (-Z nose)
    const wing = wingShapeGeo(
      [
        [0, -4.8],
        [8.4, 1.2],
        [7.2, 3.2],
        [3.4, 1.8],
        [0, 3.6],
        [-3.4, 1.8],
        [-7.2, 3.2],
        [-8.4, 1.2],
      ],
      0.42,
    ).translate(0, 0.6, 0);
    const parts = [
      paintGeo(wing, fuselageHex),
      paintGeo(new THREE.SphereGeometry(0.85, 10, 8).scale(1.2, 0.55, 2.1).translate(0, 1.1, -2.4), 0x0ea5e9),
    ];
    scene.add(buildColoredMesh('bomber', parts, { roughness: 0.38, metalness: 0.55 }));
    return scene;
  }

  if (isDrone) {
    const isAttack = kind === 'attack_drone';
    const span = isAttack ? 8.2 : 4.2;
    const len = isAttack ? 6.4 : 3.2;
    const parts = [
      paintGeo(new THREE.CapsuleGeometry(isAttack ? 0.42 : 0.24, len * 0.72, 6, 10).rotateX(Math.PI / 2).translate(0, 0.65, 0), fuselageHex),
      paintGeo(
        wingShapeGeo(
          [
            [-span, 0.55],
            [span, 0.55],
            [0.65, -0.55],
            [-0.65, -0.55],
          ],
          0.12,
        ).translate(0, 0.62, 0.2),
        fuselageHex,
      ),
      // Inverted V-tail fins
      paintGeo(new THREE.BoxGeometry(0.1, 1.15, 0.85).rotateZ(0.55).translate(-0.55, 1.05, len * 0.36), fuselageHex),
      paintGeo(new THREE.BoxGeometry(0.1, 1.15, 0.85).rotateZ(-0.55).translate(0.55, 1.05, len * 0.36), fuselageHex),
      // Electro-optical EO/IR gimbal ball underneath nose
      paintGeo(new THREE.SphereGeometry(isAttack ? 0.3 : 0.16, 10, 8).translate(0, 0.32, -len * 0.32), 0x0ea5e9),
    ];
    if (isAttack) {
      // 4 Underwing precision AGM Hellfire missiles
      for (const mx of [-2.4, -1.4, 1.4, 2.4]) {
        parts.push(
          paintGeo(new THREE.CylinderGeometry(0.08, 0.08, 1.55, 8).rotateX(Math.PI / 2).translate(mx, 0.42, -0.15), 0xe2e8f0),
          paintGeo(new THREE.ConeGeometry(0.08, 0.25, 8).rotateX(-Math.PI / 2).translate(mx, 0.42, -1.04), 0xf97316),
        );
      }
    }
    scene.add(buildColoredMesh('uav_drone', parts, { roughness: 0.36, metalness: 0.58 }));
    return scene;
  }

  // Swept supersonic Fighter Jet / C-130 / Airliner (-Z nose)
  const scale = isCargo || isAirliner ? 1.55 : 1.0;
  const fuselageLen = isAirliner ? 22 : isCargo ? 15 : 13.5;
  const parts = [
    paintGeo(
      latheBody(
        [
          [0.02, -fuselageLen * 0.55],
          [0.42 * scale, -fuselageLen * 0.42],
          [0.82 * scale, -fuselageLen * 0.15],
          [0.92 * scale, fuselageLen * 0.2],
          [0.64 * scale, fuselageLen * 0.46],
        ],
        12,
      )
        .rotateX(Math.PI / 2)
        .translate(0, 1.35 * scale, 0),
      fuselageHex,
    ),
    paintGeo(
      wingShapeGeo(
        isCargo || isAirliner
          ? [
              [-9.8 * scale, 0.5 * scale],
              [9.8 * scale, 0.5 * scale],
              [1.8 * scale, -2.0 * scale],
              [-1.8 * scale, -2.0 * scale],
            ]
          : [
              [-6.2 * scale, 3.0 * scale],
              [6.2 * scale, 3.0 * scale],
              [1.6 * scale, -2.2 * scale],
              [-1.6 * scale, -2.2 * scale],
            ],
        0.18 * scale,
      ).translate(0, 1.28 * scale, 0.2),
      fuselageHex,
    ),
    // Bubble canopy
    paintGeo(new THREE.SphereGeometry(0.58 * scale, 10, 8).scale(0.85, 0.72, 2.2).translate(0, 1.98 * scale, -3.2 * scale), 0x38bdf8),
    // Twin vertical stabilizers (or single high fin for airliner/cargo)
    ...(isCargo || isAirliner
      ? [paintGeo(new THREE.BoxGeometry(0.24 * scale, 3.6 * scale, 2.8 * scale).translate(0, 3.1 * scale, fuselageLen * 0.36), isAirliner ? 0x0284c7 : fuselageHex)]
      : [
          paintGeo(new THREE.BoxGeometry(0.14, 2.3, 2.1).rotateZ(0.28).translate(-1.25, 2.35, 4.2), fuselageHex),
          paintGeo(new THREE.BoxGeometry(0.14, 2.3, 2.1).rotateZ(-0.28).translate(1.25, 2.35, 4.2), fuselageHex),
        ]),
    // Afterburner nozzle glow
    paintGeo(new THREE.CylinderGeometry(0.42 * scale, 0.36 * scale, 0.65, 10).rotateX(Math.PI / 2).translate(0, 1.35 * scale, fuselageLen * 0.46), 0x0f172a),
  ];
  scene.add(buildColoredMesh('aircraft_body', parts, { roughness: 0.32, metalness: 0.62 }));
  return scene;
}

function makeMissileScene(kind) {
  const scene = new THREE.Group();
  const isVertical = kind === 'ballistic';
  const len = isVertical ? 14 : kind === 'hypersonic' ? 4.4 : 3.2;
  const r = isVertical ? 1.15 : 0.24;
  const bodyHex = isVertical ? 0xe2e8f0 : kind === 'hypersonic' ? 0xf8fafc : 0xd1d5db;
  const coneHex = isVertical ? 0xb91c1c : 0xef4444;
  const finHex = 0x1e293b;

  const parts = [
    paintGeo(new THREE.CylinderGeometry(r * 0.92, r, len * 0.78, 12), bodyHex),
    paintGeo(new THREE.ConeGeometry(r * 0.92, len * 0.24, 12).translate(0, len * 0.51, 0), coneHex),
    paintGeo(new THREE.BoxGeometry(r * 3.4, len * 0.14, r * 0.2).translate(0, -len * 0.32, 0), finHex),
    paintGeo(new THREE.BoxGeometry(r * 0.2, len * 0.14, r * 3.4).translate(0, -len * 0.32, 0), finHex),
  ];
  const geo = mergeGeometries(parts, false);
  if (!isVertical) {
    // Orient along -Z forward
    geo.rotateX(-Math.PI / 2);
  }
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.34, metalness: 0.58 }),
  );
  mesh.name = 'missile';
  scene.add(mesh);
  return scene;
}

function makeNavalScene(kind) {
  const scene = new THREE.Group();
  if (kind === 'submarine') {
    const parts = [
      // Sleek teardrop hydrodynamic ballistic nuclear submarine hull (-Z bow)
      paintGeo(
        latheBody(
          [
            [0.05, -27],
            [2.6, -24.5],
            [3.4, -18],
            [3.5, 14],
            [2.2, 23],
            [0.45, 27],
          ],
          16,
        )
          .rotateX(Math.PI / 2)
          .translate(0, 3.6, 0),
        0x1e2530,
      ),
      paintGeo(new THREE.BoxGeometry(3.4, 0.85, 34).translate(0, 6.7, -1), 0x334155),
      // Conning tower sail + diving planes
      paintGeo(wingShapeGeo([[-1.15, 4.6], [1.15, 4.6], [0.85, -4.4], [-0.85, -4.4]], 5.2).translate(0, 7.1, -8.5), 0x1e2530),
      paintGeo(new THREE.BoxGeometry(7.2, 0.28, 1.6).translate(0, 9.6, -9.2), 0x334155),
      paintGeo(new THREE.BoxGeometry(0.28, 4.4, 2.5).translate(0, 5.8, 25.2), 0x334155),
      paintGeo(new THREE.BoxGeometry(8.2, 0.28, 2.2).translate(0, 3.6, 25.2), 0x334155),
    ];
    scene.add(buildColoredMesh('submarine_hull', parts, { roughness: 0.38, metalness: 0.65 }));
    return scene;
  }
  const isCarrier = kind === 'carrier';
  const len = isCarrier ? 105 : 46;
  const wid = isCarrier ? 28 : 9.5;
  const parts = [
    paintGeo(wingShapeGeo([[-wid * 0.42, len * 0.48], [wid * 0.42, len * 0.48], [wid * 0.22, -len * 0.5], [-wid * 0.22, -len * 0.5]], 7.5).translate(0, 0, 0), 0x334155),
    paintGeo(new THREE.BoxGeometry(wid * 0.96, 1.2, len * 0.96).translate(0, 7.8, 0), 0x1e293b),
    paintGeo(new THREE.BoxGeometry(isCarrier ? 6.5 : 5.4, isCarrier ? 11.5 : 7.5, isCarrier ? 18 : 14).translate(isCarrier ? wid * 0.32 : 0, 13.0, isCarrier ? 10 : -2), 0x475569),
    paintGeo(new THREE.CylinderGeometry(0.22, 0.4, 7.0, 8).translate(isCarrier ? wid * 0.32 : 0, 21, isCarrier ? 10 : -2), 0x94a3b8),
  ];
  scene.add(buildColoredMesh('warship', parts, { roughness: 0.46, metalness: 0.52 }));
  return scene;
}

// 3. ARCHITECTURAL BUILDINGS, MOSQUES, BARRIERS & INFRASTRUCTURE (Depth, recessed glass, domes, minarets, sandbags)
function makeBuildingScene(kind) {
  const scene = new THREE.Group();
  if (kind === 'sandbag_barrier') {
    const parts = [];
    // Multi-row organic rounded sandbags (ZERO boxes!)
    for (let row = 0; row < 3; row++) {
      const y = 0.22 + row * 0.36;
      const zOff = row * -0.06;
      for (let col = -3; col <= 3; col++) {
        const x = col * 0.56 + (row % 2) * 0.14;
        parts.push(
          paintGeo(
            new THREE.CapsuleGeometry(0.18, 0.36, 4, 7)
              .rotateZ(Math.PI / 2)
              .scale(1.0, 0.78, 1.35)
              .translate(x, y, zOff + (col % 2) * 0.12),
            row % 2 === 0 ? 0xa38b67 : 0x927a57,
          ),
        );
      }
    }
    scene.add(buildColoredMesh('sandbag_wall', parts, { roughness: 0.94, metalness: 0.03 }));
    return scene;
  }

  if (kind === 'mosque') {
    const wallHex = 0xe8dfd0;
    const domeHex = 0x0f766e;
    const goldHex = 0xd97706;
    const trimHex = 0xc9bca4;
    const parts = [
      // Elevated marble plinth & prayer hall with corner buttress columns
      paintGeo(new THREE.BoxGeometry(17.6, 0.7, 17.6).translate(0, 0.35, 0), trimHex),
      paintGeo(new THREE.BoxGeometry(15.6, 8.2, 15.6).translate(0, 4.8, 0), wallHex),
      // Recessed arched entrance portal + courtyard columns
      paintGeo(new THREE.BoxGeometry(5.6, 6.8, 1.4).translate(0, 4.1, 8.2), trimHex),
      paintGeo(new THREE.CylinderGeometry(0.45, 0.55, 6.2, 10).translate(-2.4, 3.8, 8.8), wallHex),
      paintGeo(new THREE.CylinderGeometry(0.45, 0.55, 6.2, 10).translate(2.4, 3.8, 8.8), wallHex),
      // Grand central turquoise ribbed dome + 2 smaller flank domes
      paintGeo(new THREE.CylinderGeometry(4.8, 5.2, 1.8, 16).translate(0, 9.6, 0), trimHex),
      paintGeo(new THREE.SphereGeometry(4.7, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58).scale(1, 1.15, 1).translate(0, 10.4, 0), domeHex),
      paintGeo(new THREE.CylinderGeometry(0.12, 0.16, 2.0, 6).translate(0, 16.4, 0), goldHex),
      paintGeo(new THREE.SphereGeometry(2.1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(-4.8, 9.1, 3.6), domeHex),
      paintGeo(new THREE.SphereGeometry(2.1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(4.8, 9.1, 3.6), domeHex),
      // Tall cylindrical minaret with balcony ring & golden finial
      paintGeo(new THREE.CylinderGeometry(1.1, 1.45, 18.5, 12).translate(6.6, 9.8, -6.4), wallHex),
      paintGeo(new THREE.CylinderGeometry(1.65, 1.55, 0.85, 12).translate(6.6, 15.2, -6.4), trimHex),
      paintGeo(new THREE.ConeGeometry(1.22, 3.8, 12).translate(6.6, 20.8, -6.4), goldHex),
    ];
    scene.add(buildColoredMesh('mosque', parts, { roughness: 0.58, metalness: 0.16 }));
    return scene;
  }

  if (kind === 'skyscraper' || kind === 'luxury_tower') {
    const isLux = kind === 'luxury_tower';
    const H = isLux ? 40 : 34;
    const concreteHex = isLux ? 0xdbeafe : 0xcbd5e1;
    const glassHex = isLux ? 0x0e4f7a : 0x1e3a5f;
    const steelHex = 0x334155;
    const parts = [
      // Stepped lobby podium
      paintGeo(new THREE.BoxGeometry(13.8, 3.8, 13.8).translate(0, 1.9, 0), concreteHex),
      // Recessed tinted glass curtain-wall core
      paintGeo(new THREE.BoxGeometry(11.6, H * 0.72, 11.6).translate(0, 3.8 + H * 0.36, 0), glassHex),
      // Vertical structural concrete mullions & corner columns (real recessed facade!)
      paintGeo(new THREE.BoxGeometry(12.6, H * 0.72, 2.2).translate(-4.6, 3.8 + H * 0.36, 0), concreteHex),
      paintGeo(new THREE.BoxGeometry(12.6, H * 0.72, 2.2).translate(4.6, 3.8 + H * 0.36, 0), concreteHex),
      paintGeo(new THREE.BoxGeometry(2.2, H * 0.72, 12.6).translate(0, 3.8 + H * 0.36, -4.6), concreteHex),
      paintGeo(new THREE.BoxGeometry(2.2, H * 0.72, 12.6).translate(0, 3.8 + H * 0.36, 4.6), concreteHex),
      // Horizontal floor slab balconies / cornice bands
      ...Array.from({ length: 5 }, (_, f) =>
        paintGeo(new THREE.BoxGeometry(12.8, 0.58, 12.8).translate(0, 6.5 + f * (H * 0.135), 0), concreteHex),
      ),
      // Upper stepped penthouse tower + communications spire
      paintGeo(new THREE.BoxGeometry(8.6, H * 0.22, 8.6).translate(0, H * 0.84, 0), glassHex),
      paintGeo(new THREE.BoxGeometry(9.2, 0.7, 9.2).translate(0, H * 0.95, 0), steelHex),
      paintGeo(new THREE.CylinderGeometry(0.18, 0.34, 4.8, 8).translate(0, H * 0.95 + 2.4, 0), steelHex),
    ];
    scene.add(buildColoredMesh('tower', parts, { roughness: 0.34, metalness: 0.48 }));
    return scene;
  }

  if (kind === 'desert_house') {
    const parts = [
      paintGeo(new THREE.BoxGeometry(9.2, 4.2, 9.2).translate(0, 2.1, 0), 0xd8c6a9),
      paintGeo(new THREE.BoxGeometry(5.2, 2.0, 5.2).translate(-1.2, 5.1, -1.0), 0xcbbfa6),
      paintGeo(new THREE.BoxGeometry(9.8, 0.45, 9.8).translate(0, 4.3, 0), 0x8d6e52),
      paintGeo(new THREE.BoxGeometry(1.5, 2.3, 0.4).translate(0, 1.15, 4.55), 0x452b1a),
      paintGeo(new THREE.BoxGeometry(1.4, 1.2, 0.3).translate(-2.6, 2.5, 4.55), 0x162b3d),
      paintGeo(new THREE.BoxGeometry(1.4, 1.2, 0.3).translate(2.6, 2.5, 4.55), 0x162b3d),
      paintGeo(new THREE.BoxGeometry(3.8, 0.35, 1.4).translate(0, 3.9, 5.0), 0xefe7da),
    ];
    scene.add(buildColoredMesh('house', parts, { roughness: 0.82, metalness: 0.06 }));
    return scene;
  }

  if (kind === 'palm_tree') {
    const parts = [
      paintGeo(new THREE.CylinderGeometry(0.18, 0.34, 5.4, 8).translate(0, 2.7, 0), 0x6b4c35),
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return paintGeo(
          new THREE.ConeGeometry(0.55, 2.9, 6)
            .rotateX(1.15)
            .rotateY(a)
            .translate(Math.sin(a) * 1.1, 5.65, Math.cos(a) * 1.1),
          0x2f7a3e,
        );
      }),
    ];
    scene.add(buildColoredMesh('palm', parts, { roughness: 0.88, metalness: 0.02 }));
    return scene;
  }

  // Generic detailed civic / palace / embassy / military complex scaled appropriately
  const isPalace = kind === 'palace' || kind === 'ministry';
  const isEmbassy = kind === 'embassy';
  const baseHex = isPalace ? 0xe7dfd1 : isEmbassy ? 0xdbe3eb : 0x5c6356;
  const trimHex = isPalace ? 0xd97706 : 0x334155;
  const parts = [
    paintGeo(new THREE.BoxGeometry(18, 0.6, 12).translate(0, 0.3, 0), 0x94a3b8),
    paintGeo(new THREE.BoxGeometry(16, 6.2, 10).translate(0, 3.7, 0), baseHex),
    paintGeo(new THREE.BoxGeometry(16.8, 0.75, 10.8).translate(0, 7.0, 0), trimHex),
    // Front portico columns
    ...[-4.5, -2.2, 2.2, 4.5].map((cx) =>
      paintGeo(new THREE.CylinderGeometry(0.32, 0.38, 6.0, 10).translate(cx, 3.6, 5.4), 0xf1f5f9),
    ),
    paintGeo(new THREE.BoxGeometry(10.8, 0.55, 2.0).translate(0, 6.7, 5.4), trimHex),
  ];
  if (isPalace) {
    parts.push(paintGeo(new THREE.SphereGeometry(2.6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56).translate(0, 7.2, 0), 0xd97706));
  }
  scene.add(buildColoredMesh('complex', parts, { roughness: 0.55, metalness: 0.22 }));
  return scene;
}

function makePropOrSiteScene(kind) {
  const scene = new THREE.Group();
  if (kind === 'palace_gate_guardian') {
    const parts = [
      paintGeo(new THREE.BoxGeometry(1.8, 0.9, 1.8).translate(0, 0.45, 0), 0x9ca3af),
      paintGeo(new THREE.CapsuleGeometry(0.45, 0.85, 6, 10).translate(0, 1.65, 0), 0xd97706),
      paintGeo(wingShapeGeo([[-1.1, 0.2], [1.1, 0.2], [0.5, -0.5], [-0.5, -0.5]], 0.14).rotateX(0.9).translate(0, 1.75, 0.25), 0xfbbf24),
      paintGeo(new THREE.SphereGeometry(0.32, 10, 8).translate(0, 2.55, -0.15), 0xd97706),
    ];
    scene.add(buildColoredMesh('guardian', parts, { roughness: 0.35, metalness: 0.72 }));
    return scene;
  }
  if (kind === 'comms_radar') {
    const parts = [
      paintGeo(new THREE.CylinderGeometry(1.2, 2.2, 9.5, 10).translate(0, 4.75, 0), 0x475569),
      paintGeo(new THREE.SphereGeometry(4.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.35).rotateX(-Math.PI * 0.32).translate(0, 12.2, 0), 0xe2e8f0),
      paintGeo(new THREE.CylinderGeometry(0.14, 0.18, 3.2, 6).rotateX(-Math.PI * 0.32).translate(0, 12.8, -1.8), 0xef4444),
    ];
    scene.add(buildColoredMesh('radar', parts, { roughness: 0.45, metalness: 0.52 }));
    return scene;
  }
  if (kind === 'fuel_depot') {
    const parts = [
      paintGeo(new THREE.CylinderGeometry(3.8, 3.8, 6.2, 16).translate(-3.6, 3.1, 0), 0xd1d5db),
      paintGeo(new THREE.CylinderGeometry(3.8, 3.8, 6.2, 16).translate(3.6, 3.1, 0), 0xd1d5db),
      paintGeo(new THREE.CylinderGeometry(3.85, 3.85, 0.45, 16).translate(-3.6, 5.2, 0), 0xef4444),
      paintGeo(new THREE.CylinderGeometry(3.85, 3.85, 0.45, 16).translate(3.6, 5.2, 0), 0xef4444),
    ];
    scene.add(buildColoredMesh('fuel', parts, { roughness: 0.38, metalness: 0.62 }));
    return scene;
  }
  if (kind === 'power_plant') {
    const parts = [
      paintGeo(new THREE.BoxGeometry(12, 7.5, 10).translate(-2.0, 3.75, 0), 0x64748b),
      paintGeo(latheBody([[2.4, 0], [1.65, 7], [1.95, 13]]).translate(5.5, 0, -2), 0x94a3b8),
      paintGeo(latheBody([[2.4, 0], [1.65, 7], [1.95, 13]]).translate(5.5, 0, 3.5), 0x94a3b8),
    ];
    scene.add(buildColoredMesh('power', parts, { roughness: 0.65, metalness: 0.32 }));
    return scene;
  }
  if (kind.startsWith('weapon_')) {
    const isRpg = kind === 'weapon_rpg';
    const isLaser = kind === 'weapon_laser';
    const isDes = kind === 'weapon_designator';
    const parts = isDes
      ? [
          paintGeo(new THREE.CylinderGeometry(0.045, 0.055, 0.24, 10).rotateX(Math.PI / 2).translate(-0.06, 0.06, 0), 0x1e293b),
          paintGeo(new THREE.CylinderGeometry(0.045, 0.055, 0.24, 10).rotateX(Math.PI / 2).translate(0.06, 0.06, 0), 0x1e293b),
          paintGeo(new THREE.BoxGeometry(0.14, 0.06, 0.14).translate(0, 0.06, 0.02), 0x334155),
        ]
      : isRpg
      ? [
          paintGeo(new THREE.CylinderGeometry(0.048, 0.048, 1.05, 10).rotateX(Math.PI / 2).translate(0, 0.14, 0), 0x4b5539),
          paintGeo(new THREE.ConeGeometry(0.085, 0.28, 10).rotateX(-Math.PI / 2).translate(0, 0.14, -0.64), 0x2c3624),
          paintGeo(new THREE.BoxGeometry(0.04, 0.14, 0.06).translate(0, 0.04, -0.15), 0x1f2937),
        ]
      : [
          paintGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.52, 8).rotateX(Math.PI / 2).translate(0, 0.12, 0.05), isLaser ? 0x38bdf8 : kind === 'weapon_scar' ? 0xc2ab84 : 0x1f2937),
          paintGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.42, 8).rotateX(Math.PI / 2).translate(0, 0.13, -0.36), 0x111827),
          paintGeo(new THREE.BoxGeometry(0.04, 0.16, 0.06).rotateX(0.25).translate(0, 0.01, -0.05), isLaser ? 0x0ea5e9 : kind === 'weapon_ak47' ? 0x7c4a26 : 0x334155),
        ];
    scene.add(buildColoredMesh(kind, parts, { roughness: 0.42, metalness: 0.56 }));
    return scene;
  }

  // Fallback detailed military installation (watchtower, bunker, wall, bridge, hangar, stronghold, tunnel, paratrooper)
  const parts = [
    paintGeo(new THREE.BoxGeometry(10, 4.2, 6).translate(0, 2.1, 0), 0x57534e),
    paintGeo(new THREE.CylinderGeometry(1.1, 1.3, 4.8, 10).translate(-4.6, 2.4, -2.6), 0x44403c),
    paintGeo(new THREE.CylinderGeometry(1.1, 1.3, 4.8, 10).translate(4.6, 2.4, -2.6), 0x44403c),
    paintGeo(new THREE.BoxGeometry(10.6, 0.5, 6.6).translate(0, 4.45, 0), 0x292524),
  ];
  scene.add(buildColoredMesh(kind, parts, { roughness: 0.78, metalness: 0.18 }));
  return scene;
}

const TARGET_FILES = [
  ['iraq_palace_facade.glb', () => makeBuildingScene('palace')],
  ['foreign_palace_facade.glb', () => makeBuildingScene('palace')],
  ['embassy_us.glb', () => makeBuildingScene('embassy')],
  ['embassy_ru.glb', () => makeBuildingScene('embassy')],
  ['embassy_cn.glb', () => makeBuildingScene('embassy')],
  ['palace_gate_guardian.glb', () => makePropOrSiteScene('palace_gate_guardian')],
  ['ministry_facade.glb', () => makeBuildingScene('ministry')],
  ['military_hangar.glb', () => makePropOrSiteScene('military_hangar')],
  ['command_base.glb', () => makeBuildingScene('command_base')],
  ['isis_stronghold.glb', () => makeBuildingScene('isis_stronghold')],
  ['perimeter_wall.glb', () => makePropOrSiteScene('perimeter_wall')],
  ['sandbag_barrier.glb', () => makeBuildingScene('sandbag_barrier')],
  ['watchtower.glb', () => makePropOrSiteScene('watchtower')],
  ['tunnel_entrance.glb', () => makePropOrSiteScene('tunnel_entrance')],
  ['city_skyscraper.glb', () => makeBuildingScene('skyscraper')],
  ['luxury_tower.glb', () => makeBuildingScene('luxury_tower')],
  ['desert_house.glb', () => makeBuildingScene('desert_house')],
  ['mosque_building.glb', () => makeBuildingScene('mosque')],
  ['palm_tree.glb', () => makeBuildingScene('palm_tree')],
  ['power_plant.glb', () => makePropOrSiteScene('power_plant')],
  ['comms_radar.glb', () => makePropOrSiteScene('comms_radar')],
  ['fuel_depot.glb', () => makePropOrSiteScene('fuel_depot')],
  ['coastal_bridge.glb', () => makePropOrSiteScene('coastal_bridge')],
  ['ballistic_missile.glb', () => makeMissileScene('ballistic')],
  ['tactical_missile.glb', () => makeMissileScene('tactical')],
  ['hypersonic_missile.glb', () => makeMissileScene('hypersonic')],
  ['fighter_f22.glb', () => makeAircraftScene('fighter')],
  ['fighter_f15.glb', () => makeAircraftScene('fighter')],
  ['enemy_drone.glb', () => makeAircraftScene('drone')],
  ['attack_drone.glb', () => makeAircraftScene('attack_drone')],
  ['enemy_helicopter.glb', () => makeAircraftScene('heli')],
  ['enemy_stealth.glb', () => makeAircraftScene('stealth')],
  ['enemy_bomber.glb', () => makeAircraftScene('bomber')],
  ['cargo_plane.glb', () => makeAircraftScene('cargo')],
  ['aircraft_carrier.glb', () => makeNavalScene('carrier')],
  ['naval_destroyer.glb', () => makeNavalScene('destroyer')],
  ['nuclear_submarine.glb', () => makeNavalScene('submarine')],
  ['tank_abrams.glb', () => makeTankScene('abrams')],
  ['tank_woodland.glb', () => makeTankScene('woodland')],
  ['convoy_suv.glb', () => makeSuvOrHumveeScene('suv')],
  ['escort_humvee.glb', () => makeSuvOrHumveeScene('humvee')],
  ['mlrs_launcher.glb', () => makeMlrsOrSamScene('mlrs')],
  ['sam_patriot.glb', () => makeMlrsOrSamScene('patriot')],
  ['sam_s400.glb', () => makeMlrsOrSamScene('s400')],
  ['sam_hq9.glb', () => makeMlrsOrSamScene('hq9')],
  ['sam_ciws.glb', () => makeMlrsOrSamScene('ciws')],
  ['weapon_ak47.glb', () => makePropOrSiteScene('weapon_ak47')],
  ['weapon_scar.glb', () => makePropOrSiteScene('weapon_scar')],
  ['weapon_rpg.glb', () => makePropOrSiteScene('weapon_rpg')],
  ['weapon_laser.glb', () => makePropOrSiteScene('weapon_laser')],
  ['weapon_designator.glb', () => makePropOrSiteScene('weapon_designator')],
  ['soldier_allied.glb', () => makeSoldierScene('allied')],
  ['soldier_enemy.glb', () => makeSoldierScene('enemy')],
  ['state_president.glb', () => makeSoldierScene('president')],
];

const exporter = new GLTFExporter();

async function main() {
  for (const [fileName, builder] of TARGET_FILES) {
    const group = builder();
    group.updateMatrixWorld(true);
    const glb = await exporter.parseAsync(group, { binary: true });
    const outPath = path.join(OUT_DIR, fileName);
    fs.writeFileSync(outPath, Buffer.from(glb));
  }
  console.log(`Generated ${TARGET_FILES.length} GLB files cleanly in ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
