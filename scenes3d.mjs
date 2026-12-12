import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

let rectAreaInited = false;

const isSoftwareGl = (() => {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export const CAR_SKINS = {
  c0: {
    name: 'Міський седан',
    colorName: 'Червоний лак',
    body: 'sedan',
    color: 0xd93829,
    metalness: 0.42,
    roughness: 0.2,
    rimColor: 0xe2e8f0,
    caliperColor: 0xd93829,
  },
  c5: {
    name: 'Кросовер',
    colorName: 'Оливковий сатин',
    body: 'suv',
    color: 0x3b7a57,
    metalness: 0.24,
    roughness: 0.4,
    rimColor: 0xcbd5e1,
    caliperColor: 0xf59e0b,
  },
  c2: {
    name: 'Спорткупе',
    colorName: 'Кобальт металік',
    body: 'coupe',
    color: 0x1d5ed6,
    metalness: 0.68,
    roughness: 0.15,
    rimColor: 0xf1f5f9,
    caliperColor: 0xef4444,
  },
  c1: {
    name: 'Київське таксі',
    colorName: 'Жовтий глянець',
    body: 'taxi',
    color: 0xf4b400,
    metalness: 0.34,
    roughness: 0.22,
    rimColor: 0xd8dee4,
    caliperColor: 0x334155,
  },
  c3: {
    name: 'Електрокар Неон',
    colorName: 'Бірюзовий перламутр',
    body: 'electric',
    color: 0x06b6d4,
    metalness: 0.56,
    roughness: 0.14,
    rimColor: 0x38bdf8,
    caliperColor: 0x06b6d4,
  },
  c4: {
    name: 'Гранд-турер',
    colorName: 'Поліроване золото',
    body: 'gt',
    color: 0xd4a438,
    metalness: 0.84,
    roughness: 0.16,
    rimColor: 0xf6e29d,
    caliperColor: 0xdc2626,
  },
};

export const GARAGE_FINISHES = {
  olive: { label: 'Оливковий', color: 0x4f7754, metalness: 0.3, roughness: 0.36 },
  copper: { label: 'Мідний', color: 0xc86d42, metalness: 0.68, roughness: 0.18 },
  night: { label: 'Нічний графіт', color: 0x2a3441, metalness: 0.74, roughness: 0.2 },
  cream: { label: 'Перламутр', color: 0xeadbc0, metalness: 0.38, roughness: 0.16 },
};

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function makeContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 60);
  g.addColorStop(0, 'rgba(8, 12, 10, 0.58)');
  g.addColorStop(0.55, 'rgba(8, 12, 10, 0.26)');
  g.addColorStop(1, 'rgba(8, 12, 10, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLicensePlateTexture(label = 'ЯВОДІЙ') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 34, 64);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(6, 12, 22, 9);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UA', 17, 48);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 60);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 31px "Onest", Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 144, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCheckeredStripeTexture() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 32;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 160, 32);
  ctx.fillStyle = '#ffffff';
  for (let x = 0; x < 10; x++) {
    for (let y = 0; y < 2; y++) {
      if ((x + y) % 2 === 0) ctx.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function makeFloorGridTexture(isDark) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isDark ? '#171d1a' : '#dfe4de';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20,30,24,0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function makeBadgeTexture(text, bgHex, fgHex = '#ffffff', locked = false) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fill();
  if (locked) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 64, 50, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = fgHex;
  ctx.font = locked ? 'bold 34px "Onest", Arial, sans-serif' : 'bold 44px "Onest", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(text), 64, 65);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDistrictLabelTexture(title, unlocked, isProLocked = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = unlocked ? '#141916' : '#374151';
  roundRect(ctx, 12, 18, 488, 92, 24);
  ctx.fill();
  ctx.strokeStyle = unlocked ? '#22c55e' : isProLocked ? '#f59e0b' : '#9ca3af';
  ctx.lineWidth = 4;
  roundRect(ctx, 12, 18, 488, 92, 24);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px "Onest", "Manrope", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = unlocked ? title : isProLocked ? 'PRO · ' + title : '🔒 ' + title;
  ctx.fillText(label, 256, 65);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function disposeObjectSubtree(root) {
  if (!root) return;
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}

/* ============================================================================
 * REDESIGNED MULTI-PART 3D CAR BUILDER (No center() drift, wheel arches,
 * framed greenhouse + pillars, 5-spoke alloys, calipers, LED optics, plates)
 * ========================================================================== */
export function buildCar(skinId = 'c0', paintOverride = null, { spoiler = false } = {}) {
  const spec = CAR_SKINS[skinId] || CAR_SKINS.c0;
  const finish = paintOverride && GARAGE_FINISHES[paintOverride] ? GARAGE_FINISHES[paintOverride] : null;
  const paintColor = finish ? finish.color : spec.color;
  const metalness = finish ? finish.metalness : spec.metalness;
  const roughness = finish ? finish.roughness : spec.roughness;
  const bodyType = spec.body;

  const group = new THREE.Group();
  const wheels = [];

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paintColor,
    metalness,
    roughness,
    clearcoat: bodyType === 'suv' ? 0.38 : 0.94,
    clearcoatRoughness: 0.12,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1a201d,
    roughness: 0.74,
    metalness: 0.18,
  });

  const darkCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x262c30,
    roughness: 0.42,
    metalness: 0.35,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.92,
    roughness: 0.12,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x13222b,
    metalness: 0.14,
    roughness: 0.06,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: bodyType === 'electric' ? 0x38bdf8 : 0xffe8b0,
    emissiveIntensity: bodyType === 'electric' ? 1.8 : 1.2,
    roughness: 0.12,
  });

  const drlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: bodyType === 'electric' ? 0x22d3ee : 0xf8fafc,
    emissiveIntensity: 1.4,
    roughness: 0.15,
  });

  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xd9261c,
    emissiveIntensity: 1.25,
    roughness: 0.18,
  });

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x161817, roughness: 0.88, metalness: 0.04 });
  const rimMat = new THREE.MeshStandardMaterial({ color: spec.rimColor, metalness: 0.88, roughness: 0.16 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.32 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: spec.caliperColor || 0xd93829, roughness: 0.35, metalness: 0.4 });

  const isSuv = bodyType === 'suv';
  const isSport = bodyType === 'coupe' || bodyType === 'gt';
  const lenScale = bodyType === 'gt' ? 1.07 : bodyType === 'coupe' ? 1.03 : 1.0;
  const wheelRadius = isSuv ? 0.355 : 0.31;
  const archR = wheelRadius + 0.095;
  const zFrontAxle = 0.88 * lenScale;
  const zRearAxle = -0.86 * lenScale;

  // Profile coordinates in exact (Z, Y) car space (Z+ = Front, Z- = Rear, Y = up from ground)
  const prof = isSuv
    ? {
        zRear: -1.36, zFront: 1.38,
        yBot: 0.35, yBeltRear: 1.05, yBeltFront: 0.99, yHood: 0.94,
        zWindBase: 0.54, zWindTop: 0.24, zRearTop: -0.92, zRearBase: -1.24,
        yRoof: 1.50, bodyW: 1.22, cabinW: 1.06,
      }
    : isSport
      ? {
          zRear: -1.38 * lenScale, zFront: 1.44 * lenScale,
          yBot: 0.27, yBeltRear: 0.84, yBeltFront: 0.79, yHood: 0.73,
          zWindBase: 0.52 * lenScale, zWindTop: 0.08 * lenScale, zRearTop: -0.66 * lenScale, zRearBase: -1.16 * lenScale,
          yRoof: 1.20, bodyW: 1.26, cabinW: 1.06,
        }
      : {
          zRear: -1.36, zFront: 1.4,
          yBot: 0.29, yBeltRear: 0.87, yBeltFront: 0.82, yHood: 0.77,
          zWindBase: 0.56, zWindTop: 0.22, zRearTop: -0.64, zRearBase: -1.04,
          yRoof: 1.28, bodyW: 1.2, cabinW: 1.04,
        };

  // 1. Lower sculpted chassis body WITH carved semicircular wheel-arch cutouts
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(prof.zRear, prof.yBot + 0.02);
  lowerShape.lineTo(zRearAxle - archR, prof.yBot);
  lowerShape.lineTo(zRearAxle - archR, wheelRadius);
  lowerShape.absarc(zRearAxle, wheelRadius, archR, Math.PI, 0, true);
  lowerShape.lineTo(zRearAxle + archR, prof.yBot);
  lowerShape.lineTo(zFrontAxle - archR, prof.yBot);
  lowerShape.lineTo(zFrontAxle - archR, wheelRadius);
  lowerShape.absarc(zFrontAxle, wheelRadius, archR, Math.PI, 0, true);
  lowerShape.lineTo(zFrontAxle + archR, prof.yBot);
  lowerShape.lineTo(prof.zFront, prof.yBot);
  lowerShape.quadraticCurveTo(prof.zFront + 0.07, (prof.yBot + prof.yHood) * 0.5, prof.zFront - 0.06, prof.yHood - 0.05);
  lowerShape.quadraticCurveTo(prof.zFront - 0.34, prof.yHood + 0.04, prof.zWindBase, prof.yBeltFront);
  lowerShape.lineTo(prof.zRearBase, prof.yBeltRear);
  lowerShape.lineTo(prof.zRear + 0.04, prof.yBeltRear - 0.07);
  lowerShape.quadraticCurveTo(prof.zRear - 0.06, (prof.yBot + prof.yBeltRear) * 0.52, prof.zRear, prof.yBot + 0.02);
  lowerShape.closePath();

  const lowerDepth = prof.bodyW - 0.1;
  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: lowerDepth,
    bevelEnabled: true,
    bevelThickness: 0.052,
    bevelSize: 0.046,
    bevelSegments: 3,
  });
  lowerGeo.translate(0, 0, -lowerDepth / 2);
  const lowerHull = new THREE.Mesh(lowerGeo, paintMat);
  lowerHull.rotation.y = -Math.PI / 2;
  lowerHull.castShadow = true;
  lowerHull.receiveShadow = true;
  group.add(lowerHull);

  // 2. Narrow center floorpan (kept clear of wheel wells) + rocker skirts between wheels
  const chassisPan = new THREE.Mesh(
    new THREE.BoxGeometry(prof.bodyW * 0.58, 0.08, (prof.zFront - prof.zRear) * 0.94),
    trimMat
  );
  chassisPan.position.set(0, prof.yBot + 0.01, (prof.zFront + prof.zRear) * 0.5);
  chassisPan.castShadow = true;
  group.add(chassisPan);

  const sillLen = Math.max(0.55, zFrontAxle - zRearAxle - archR * 2.08);
  const sillZ = (zFrontAxle + zRearAxle) * 0.5;
  [-prof.bodyW * 0.505, prof.bodyW * 0.505].forEach((sx) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, sillLen), darkCarbonMat);
    skirt.position.set(sx, prof.yBot + 0.02, sillZ);
    group.add(skirt);
  });

  // 3. Recessed Tinted Greenhouse Glass + Framed Roof Cap & Vector-Aligned A/B/C Pillars
  const glassShape = new THREE.Shape();
  glassShape.moveTo(prof.zRearBase + 0.05, prof.yBeltRear - 0.02);
  glassShape.lineTo(prof.zWindBase - 0.03, prof.yBeltFront - 0.02);
  glassShape.lineTo(prof.zWindTop, prof.yRoof - 0.03);
  glassShape.lineTo(prof.zRearTop, prof.yRoof - 0.03);
  glassShape.closePath();

  const glassDepth = prof.cabinW - 0.06;
  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: glassDepth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  glassGeo.translate(0, 0, -glassDepth / 2);
  const greenhouse = new THREE.Mesh(glassGeo, glassMat);
  greenhouse.rotation.y = -Math.PI / 2;
  greenhouse.castShadow = true;
  group.add(greenhouse);

  // Painted Roof Cap sitting flush over greenhouse
  const roofLen = prof.zWindTop - prof.zRearTop + 0.08;
  const roofZ = (prof.zWindTop + prof.zRearTop) * 0.5;
  const roofCap = new THREE.Mesh(
    new THREE.BoxGeometry(prof.cabinW + 0.02, 0.055, roofLen),
    paintMat
  );
  roofCap.position.set(0, prof.yRoof, roofZ);
  roofCap.castShadow = true;
  group.add(roofCap);

  // Vector-aligned pillars flush along the glass corner edges (zero sticking-out artifacts!)
  const _upAxis = new THREE.Vector3(0, 1, 0);
  function addPillar(p1, p2, width, depth, mat) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, len, depth), mat);
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(_upAxis, dir.normalize());
    mesh.castShadow = true;
    group.add(mesh);
  }

  const pillarSpanX = prof.cabinW * 0.5 - 0.015;
  [-pillarSpanX, pillarSpanX].forEach((px) => {
    addPillar(
      new THREE.Vector3(px, prof.yBeltFront - 0.02, prof.zWindBase - 0.02),
      new THREE.Vector3(px, prof.yRoof - 0.01, prof.zWindTop + 0.015),
      0.062,
      0.072,
      paintMat
    );
    addPillar(
      new THREE.Vector3(px, prof.yBeltRear - 0.02, prof.zRearBase + 0.03),
      new THREE.Vector3(px, prof.yRoof - 0.01, prof.zRearTop - 0.015),
      0.065,
      0.088,
      paintMat
    );
    addPillar(
      new THREE.Vector3(px + (px > 0 ? 0.008 : -0.008), prof.yBeltFront - 0.01, (prof.zWindTop + prof.zRearTop) * 0.5),
      new THREE.Vector3(px + (px > 0 ? 0.008 : -0.008), prof.yRoof - 0.02, (prof.zWindTop + prof.zRearTop) * 0.5),
      0.038,
      0.068,
      trimMat
    );
  });

  // 4. Bumpers, Splitters, Grille & License Plates
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(prof.bodyW + 0.04, 0.14, 0.15),
    bodyType === 'suv' ? trimMat : paintMat
  );
  frontBumper.position.set(0, prof.yBot + 0.06, prof.zFront + 0.02);
  frontBumper.castShadow = true;
  group.add(frontBumper);

  const frontLip = new THREE.Mesh(
    new THREE.BoxGeometry(prof.bodyW + 0.02, 0.045, 0.12),
    darkCarbonMat
  );
  frontLip.position.set(0, prof.yBot - 0.01, prof.zFront + 0.05);
  group.add(frontLip);

  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(prof.bodyW + 0.04, 0.15, 0.14),
    bodyType === 'suv' ? trimMat : paintMat
  );
  rearBumper.position.set(0, prof.yBot + 0.07, prof.zRear - 0.02);
  rearBumper.castShadow = true;
  group.add(rearBumper);

  const rearDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(prof.bodyW * 0.78, 0.07, 0.08),
    darkCarbonMat
  );
  rearDiffuser.position.set(0, prof.yBot + 0.01, prof.zRear - 0.06);
  group.add(rearDiffuser);

  // Front Grille
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.14, 0.05),
    bodyType === 'electric' ? paintMat : trimMat
  );
  grille.position.set(0, prof.yBot + 0.21, prof.zFront + 0.055);
  group.add(grille);

  if (bodyType !== 'electric') {
    const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.06), chromeMat);
    grilleBar.position.set(0, prof.yBot + 0.21, prof.zFront + 0.06);
    group.add(grilleBar);
  }

  // License plates ("ЯВОДІЙ") front & rear
  const plateTex = makeLicensePlateTexture('ЯВОДІЙ');
  const plateMat = new THREE.MeshStandardMaterial({
    map: plateTex,
    roughness: 0.35,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.1), plateMat);
  fPlate.position.set(0, prof.yBot + 0.08, prof.zFront + 0.102);
  group.add(fPlate);

  const rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.1), plateMat);
  rPlate.rotation.y = Math.PI;
  rPlate.position.set(0, prof.yBot + 0.17, prof.zRear - 0.095);
  group.add(rPlate);

  // Exhaust tips (dual for standard/suv/taxi, quad for GT, none for EV)
  if (bodyType !== 'electric') {
    const pipeOffsets = bodyType === 'gt' ? [-0.4, -0.3, 0.3, 0.4] : [-0.36, 0.36];
    pipeOffsets.forEach((px) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.11, 10), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(px, prof.yBot + 0.01, prof.zRear - 0.08);
      group.add(pipe);
    });
  }

  // 5. Multi-Element Headlights, DRLs & Taillights
  if (bodyType === 'electric') {
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(prof.bodyW * 0.92, 0.055, 0.06), headLightMat);
    fBar.position.set(0, prof.yBot + 0.33, prof.zFront + 0.03);
    group.add(fBar);

    const rBar = new THREE.Mesh(new THREE.BoxGeometry(prof.bodyW * 0.94, 0.06, 0.05), tailLightMat);
    rBar.position.set(0, prof.yBot + 0.36, prof.zRear - 0.025);
    group.add(rBar);
  } else {
    [-0.43, 0.43].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.095, 0.07), headLightMat);
      hl.position.set(hx, prof.yBot + 0.31, prof.zFront + 0.02);
      group.add(hl);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.026, 0.08), drlMat);
      drl.position.set(hx, prof.yBot + 0.255, prof.zFront + 0.025);
      group.add(drl);

      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.095, 0.06), tailLightMat);
      tl.position.set(hx, prof.yBot + 0.36, prof.zRear - 0.02);
      group.add(tl);
    });
    if (bodyType === 'gt') {
      const gtBar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.035, 0.05), tailLightMat);
      gtBar.position.set(0, prof.yBot + 0.36, prof.zRear - 0.02);
      group.add(gtBar);
    }
  }

  // 6. Side Mirrors & Door Handles
  [-1, 1].forEach((side) => {
    const mx = side * (prof.bodyW * 0.54);
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.05), trimMat);
    stalk.position.set(mx, prof.yBeltFront + 0.01, prof.zWindBase - 0.08);
    group.add(stalk);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.1), paintMat);
    cap.position.set(mx + side * 0.04, prof.yBeltFront + 0.025, prof.zWindBase - 0.1);
    cap.castShadow = true;
    group.add(cap);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.032, 0.14), chromeMat);
    handle.position.set(side * (prof.bodyW * 0.51), prof.yBeltFront - 0.12, -0.06);
    group.add(handle);
  });

  // 7. Model-Specific Signatures + Optional PRO Rear Spoiler
  if (bodyType === 'coupe') {
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.1 });
    [-0.14, 0.14].forEach((sx) => {
      const sHood = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.82), stripeMat);
      sHood.position.set(sx, prof.yHood + 0.04, 0.94);
      sHood.rotation.x = 0.07;
      group.add(sHood);
      const sRoof = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, roofLen - 0.04), stripeMat);
      sRoof.position.set(sx, prof.yRoof + 0.028, roofZ);
      group.add(sRoof);
    });
  } else if (bodyType === 'suv') {
    [-0.42, 0.42].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, roofLen * 0.95), chromeMat);
      rail.position.set(rx, prof.yRoof + 0.055, roofZ);
      group.add(rail);
    });
    [-0.12, -0.62].forEach((cz) => {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.035, 0.05), trimMat);
      cross.position.set(0, prof.yRoof + 0.075, cz);
      group.add(cross);
    });
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.07), chromeMat);
    skid.position.set(0, prof.yBot + 0.01, prof.zFront + 0.06);
    group.add(skid);
  } else if (bodyType === 'taxi') {
    const signBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.14, 0.22),
      new THREE.MeshStandardMaterial({
        color: 0xfff3c4,
        emissive: 0xffca3a,
        emissiveIntensity: 1.0,
        roughness: 0.25,
      })
    );
    signBase.position.set(0, prof.yRoof + 0.09, roofZ + 0.05);
    signBase.castShadow = true;
    group.add(signBase);

    const checkTex = makeCheckeredStripeTexture();
    const checkMat = new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.38 });
    [-prof.bodyW * 0.505, prof.bodyW * 0.505].forEach((cx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 1.18), checkMat);
      strip.position.set(cx, prof.yBeltFront - 0.18, 0.0);
      group.add(strip);
    });
  } else if (bodyType === 'electric') {
    const neonMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.9,
    });
    [-prof.bodyW * 0.505, prof.bodyW * 0.505].forEach((nx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, sillLen), neonMat);
      rail.position.set(nx, prof.yBot - 0.01, sillZ);
      group.add(rail);
    });
  } else if (bodyType === 'gt') {
    const pano = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.025, roofLen * 0.82), glassMat);
    pano.position.set(0, prof.yRoof + 0.026, roofZ);
    group.add(pano);
  }

  // Optional PRO-gated Rear Aerodynamic Wing Spoiler
  if (spoiler) {
    const wingY = prof.yBeltRear + 0.16;
    const wingZ = prof.zRear + 0.13;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(prof.bodyW + 0.08, 0.042, 0.23), darkCarbonMat);
    wing.position.set(0, wingY, wingZ);
    wing.rotation.x = 0.09;
    wing.castShadow = true;
    group.add(wing);

    [-(prof.bodyW * 0.5 + 0.045), prof.bodyW * 0.5 + 0.045].forEach((ex) => {
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.115, 0.27), paintMat);
      endPlate.position.set(ex, wingY - 0.005, wingZ);
      endPlate.castShadow = true;
      group.add(endPlate);
    });

    [-0.36, 0.36].forEach((wx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.19, 0.085), darkCarbonMat);
      strut.position.set(wx, prof.yBeltRear + 0.06, wingZ);
      strut.castShadow = true;
      group.add(strut);
    });
  }

  // 8. Sculpted Open Wheel Arches + Detailed 5-Spoke Alloy Wheels + Calipers (grounded at y = 0)
  const wheelX = prof.bodyW * 0.5 - 0.01;
  const wheelPositions = [
    [-wheelX, wheelRadius, zFrontAxle, -1],
    [wheelX, wheelRadius, zFrontAxle, 1],
    [-wheelX, wheelRadius, zRearAxle, -1],
    [wheelX, wheelRadius, zRearAxle, 1],
  ];

  wheelPositions.forEach(([wx, wy, wz, side]) => {
    // Fender flare arch rim framing the cutout with clear radial air gap
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(archR + 0.02, 0.038, 8, 22, Math.PI),
      isSuv ? trimMat : paintMat
    );
    arch.rotation.y = Math.PI / 2;
    arch.position.set(wx - side * 0.015, wy, wz);
    group.add(arch);

    // Upper semicircular inner wheel-well liner (strictly y >= wy so nothing protrudes below bumper/floor)
    const archLiner = new THREE.Mesh(
      new THREE.CylinderGeometry(archR - 0.012, archR - 0.012, 0.22, 18, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x111513, roughness: 0.92, side: THREE.DoubleSide })
    );
    archLiner.rotation.z = Math.PI / 2;
    archLiner.position.set(wx - side * 0.1, wy, wz);
    group.add(archLiner);

    const archBack = new THREE.Mesh(
      new THREE.CircleGeometry(archR - 0.012, 18, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x111513, roughness: 0.92, side: THREE.DoubleSide })
    );
    archBack.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    archBack.position.set(wx - side * 0.21, wy, wz);
    group.add(archBack);

    // Rotating wheel assembly with air clearance inside the arch
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.21, 24),
      tireMat
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wGroup.add(tire);

    // Brake rotor & caliper inside wheel
    const rotor = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius * 0.52, wheelRadius * 0.52, 0.12, 16),
      rotorMat
    );
    rotor.rotation.z = Math.PI / 2;
    wGroup.add(rotor);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.08), caliperMat);
    caliper.position.set(side * 0.01, wheelRadius * 0.24, -wheelRadius * 0.24);
    wGroup.add(caliper);

    // Alloy outer rim barrel + 5 spokes + center cap
    const rimRing = new THREE.Mesh(
      new THREE.TorusGeometry(wheelRadius * 0.62, 0.024, 8, 20),
      rimMat
    );
    rimRing.rotation.y = Math.PI / 2;
    rimRing.position.x = side * 0.095;
    wGroup.add(rimRing);

    for (let sp = 0; sp < 5; sp++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, wheelRadius * 0.58, 0.044),
        rimMat
      );
      const ang = (sp / 5) * Math.PI * 2;
      spoke.position.set(
        side * 0.095,
        Math.cos(ang) * wheelRadius * 0.3,
        Math.sin(ang) * wheelRadius * 0.3
      );
      spoke.rotation.x = ang;
      wGroup.add(spoke);
    }

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelRadius * 0.17, wheelRadius * 0.17, 0.225, 12),
      darkCarbonMat
    );
    hub.rotation.z = Math.PI / 2;
    wGroup.add(hub);

    group.add(wGroup);
    wheels.push(wGroup);
  });

  // 9. Soft Contact Shadow Plane directly beneath car
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 3.65 * lenScale),
    new THREE.MeshBasicMaterial({
      map: makeContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  group.add(shadowPlane);

  group.userData.wheels = wheels;
  return group;
}

/* Compact stylized multi-part traffic vehicle (car / city bus) for 3D City avenues */
function buildCityTrafficCar(colorHex, { bus = false } = {}) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.26,
    metalness: 0.38,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
  });
  const cabMat = new THREE.MeshPhysicalMaterial({ color: 0x16222c, roughness: 0.1, metalness: 0.2, clearcoat: 0.9 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e2421, roughness: 0.78 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, metalness: 0.85, roughness: 0.2 });
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe4a0, emissiveIntensity: 1.35 });
  const tlMat = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xd9261c, emissiveIntensity: 1.2 });

  if (bus) {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.78, 2.75), bodyMat);
    hull.position.y = 0.56;
    hull.castShadow = true;
    g.add(hull);

    const winBand = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.32, 2.48), cabMat);
    winBand.position.set(0, 0.72, 0.04);
    g.add(winBand);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 2.6), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    roof.position.y = 0.98;
    g.add(roof);

    const acPod = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.95), trimMat);
    acPod.position.set(0, 1.05, -0.2);
    g.add(acPod);

    [-0.36, 0.36].forEach((x) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.04), hlMat);
      hl.position.set(x, 0.34, 1.38);
      g.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.04), tlMat);
      tl.position.set(x, 0.42, -1.38);
      g.add(tl);
    });

    [
      [-0.5, 0.18, 0.86],
      [0.5, 0.18, 0.86],
      [-0.5, 0.18, -0.86],
      [0.5, 0.18, -0.86],
    ].forEach(([wx, wy, wz]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.13, 14), wheelMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, wy, wz);
      g.add(wh);
      const rm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10), rimMat);
      rm.rotation.z = Math.PI / 2;
      rm.position.set(wx, wy, wz);
      g.add(rm);
    });
    return g;
  }

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 1.94), bodyMat);
  hull.position.y = 0.3;
  hull.castShadow = true;
  g.add(hull);

  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.1, 0.12), trimMat);
  bumperF.position.set(0, 0.19, 0.94);
  g.add(bumperF);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.25, 0.98), cabMat);
  glass.position.set(0, 0.56, -0.06);
  g.add(glass);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.72), bodyMat);
  roof.position.set(0, 0.69, -0.09);
  g.add(roof);

  [-0.32, 0.32].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.04), hlMat);
    hl.position.set(x, 0.32, 0.975);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.04), tlMat);
    tl.position.set(x, 0.34, -0.975);
    g.add(tl);
  });

  [
    [-0.47, 0.16, 0.58],
    [0.47, 0.16, 0.58],
    [-0.47, 0.16, -0.58],
    [0.47, 0.16, -0.58],
  ].forEach(([wx, wy, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), wheelMat);
    wh.rotation.z = Math.PI / 2;
    wh.position.set(wx, wy, wz);
    g.add(wh);
    const rm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.13, 10), rimMat);
    rm.rotation.z = Math.PI / 2;
    rm.position.set(wx, wy, wz);
    g.add(rm);
  });

  return g;
}

function createBaseRenderer(host, { antialias = true } = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl && antialias,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const w = Math.max(host.clientWidth || 320, 200);
  const h = Math.max(host.clientHeight || 320, 200);
  renderer.setSize(w, h);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;outline:none;';
  host.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  return { renderer, envTex, w, h };
}

function scheduleAfterDraw(renderer, cb, setTimerId) {
  try {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          setTimerId(window.setTimeout(poll, 6));
        } else {
          if (sync) gl.deleteSync(sync);
          setTimerId(window.setTimeout(cb, 80));
        }
      };
      setTimerId(window.setTimeout(poll, 6));
      return;
    }
  } catch {
    // Fallback
  }
  setTimerId(window.setTimeout(cb, 90));
}

function disposeScene(scene, renderer, controls, ro, envTex) {
  try {
    if (ro) ro.disconnect();
    if (controls) controls.dispose();
    if (scene) disposeObjectSubtree(scene);
    if (envTex) envTex.dispose();
    if (renderer) {
      renderer.dispose();
      renderer.domElement.remove();
    }
  } catch {
    // Ignore disposal errors
  }
}

function makeSkyDomeTexture(isDark) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  if (isDark) {
    g.addColorStop(0.0, '#070c12');
    g.addColorStop(0.32, '#101c22');
    g.addColorStop(0.48, '#1e2824');
    g.addColorStop(0.55, '#2b241d');
    g.addColorStop(0.65, '#111916');
    g.addColorStop(1.0, '#0b100e');
  } else {
    g.addColorStop(0.0, '#72add9');
    g.addColorStop(0.32, '#c5e0f0');
    g.addColorStop(0.49, '#f7e3ca');
    g.addColorStop(0.56, '#ebeee6');
    g.addColorStop(0.7, '#d5e2d3');
    g.addColorStop(1.0, '#c7d6c5');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addSkyDome(scene, isDark, radius = 170) {
  const mat = new THREE.MeshBasicMaterial({
    map: makeSkyDomeTexture(isDark),
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), mat);
  scene.add(mesh);
  return {
    mesh,
    update(dark) {
      if (mat.map) mat.map.dispose();
      mat.map = makeSkyDomeTexture(dark);
      mat.needsUpdate = true;
    },
  };
}

function addHillsAndClouds(scene, { centerZ = 0, hillMinR = 48, hillMaxR = 96, hillCount = 28, cloudCount = 16, cloudY = 24, isBlocked = null, heightAt = null } = {}) {
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });
  const hills = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7), hillMat, hillCount);
  for (let i = 0; i < hillCount; i++) {
    const sx = 15 + Math.random() * 19;
    const sy = 6.5 + Math.random() * 11;
    const sz = 14 + Math.random() * 18;
    const hr = Math.max(sx, sz) * 0.65;
    let hx = 0;
    let hz = centerZ;
    for (let attempt = 0; attempt < 32; attempt++) {
      const ang = (i / hillCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45 + attempt * 0.25;
      const rad = hillMinR + Math.random() * (hillMaxR - hillMinR);
      hx = Math.cos(ang) * rad;
      hz = centerZ + Math.sin(ang) * rad;
      if (!isBlocked || !isBlocked(hx, hz, hr)) break;
    }
    if (isBlocked && isBlocked(hx, hz, hr)) {
      hx = (hx >= 0 ? 1 : -1) * Math.max(Math.abs(hx), 48 + hr);
    }
    const baseY = heightAt ? heightAt(hx, hz) : 0;
    _dummy.position.set(hx, baseY + sy * 0.36, hz);
    _dummy.rotation.set(0, Math.random() * Math.PI, 0);
    _dummy.scale.set(sx, sy, sz);
    _dummy.updateMatrix();
    hills.setMatrixAt(i, _dummy.matrix);
    _color.setHSL(0.32 + (Math.random() - 0.5) * 0.05, 0.22, 0.45 + Math.random() * 0.1);
    hills.setColorAt(i, _color);
  }
  hills.computeBoundingSphere();
  scene.add(hills);

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.9,
    flatShading: true,
  });
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), cloudMat, cloudCount);
  const cloudMeta = [];
  for (let i = 0; i < cloudCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 28 + Math.random() * 72;
    const x = Math.cos(ang) * dist;
    const y = cloudY + Math.random() * 10;
    const z = centerZ + Math.sin(ang) * dist;
    const sx = 3.2 + Math.random() * 4.0;
    const sy = 1.1 + Math.random() * 0.95;
    const sz = 2.0 + Math.random() * 2.4;
    _dummy.position.set(x, y, z);
    _dummy.rotation.set(0, Math.random() * Math.PI, 0);
    _dummy.scale.set(sx, sy, sz);
    _dummy.updateMatrix();
    clouds.setMatrixAt(i, _dummy.matrix);
    cloudMeta.push({ x, y, z, sx, sy, sz, speed: 0.4 + Math.random() * 0.45, phase: Math.random() * 6.28 });
  }
  clouds.computeBoundingSphere();
  clouds.frustumCulled = false;
  scene.add(clouds);

  return {
    applyTheme(dark) {
      hillMat.color.setHex(dark ? 0x3b4e42 : 0xffffff);
      cloudMat.color.setHex(dark ? 0x334155 : 0xfffaf2);
      cloudMat.opacity = dark ? 0.55 : 0.88;
    },
    tick(elapsed) {
      for (let i = 0; i < cloudMeta.length; i++) {
        const cm = cloudMeta[i];
        const driftX = cm.x + Math.sin(elapsed * 0.05 * cm.speed + cm.phase) * 4.5;
        _dummy.position.set(driftX, cm.y, cm.z);
        _dummy.rotation.set(0, cm.phase, 0);
        _dummy.scale.set(cm.sx, cm.sy, cm.sz);
        _dummy.updateMatrix();
        clouds.setMatrixAt(i, _dummy.matrix);
      }
      clouds.instanceMatrix.needsUpdate = true;
    },
  };
}

function addStreetLamps(scene, lampList) {
  if (!lampList.length) return { setNight() {} };
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7dc,
    emissive: 0xffd27d,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.08, 3.6, 8), poleMat, lampList.length);
  const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.07, 0.08), poleMat, lampList.length);
  const bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.08, 0.22), bulbMat, lampList.length);
  poles.castShadow = !isSoftwareGl;

  for (let i = 0; i < lampList.length; i++) {
    const { x, z, yaw, y = 0 } = lampList[i];
    _dummy.position.set(x, y + 1.8, z);
    _dummy.rotation.set(0, yaw, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    poles.setMatrixAt(i, _dummy.matrix);

    const dx = Math.cos(yaw) * 0.42;
    const dz = -Math.sin(yaw) * 0.42;
    _dummy.position.set(x + dx, y + 3.58, z + dz);
    _dummy.rotation.set(0, yaw, 0);
    _dummy.updateMatrix();
    arms.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(x + dx * 1.85, y + 3.52, z + dz * 1.85);
    _dummy.updateMatrix();
    bulbs.setMatrixAt(i, _dummy.matrix);
  }
  poles.computeBoundingSphere();
  arms.computeBoundingSphere();
  bulbs.computeBoundingSphere();
  scene.add(poles, arms, bulbs);

  return {
    setNight(dark) {
      bulbMat.emissiveIntensity = dark ? 2.1 : 0.45;
    },
  };
}

let activeController = null;

export function disposeActive3D() {
  if (activeController && typeof activeController.dispose === 'function') {
    activeController.dispose();
  }
  activeController = null;
}

export function setTheme3D(isDark) {
  if (activeController && typeof activeController.applyTheme === 'function') {
    activeController.applyTheme(!!isDark);
  }
}

/* ============================================================================
 * 1. JOURNEY MAP 3D (Sculpted Valley Terrain, Guardrails, Multi-Tier Forest)
 * ========================================================================== */
export function mountMap3D(host, {
  stageCount = 12,
  doneMap = {},
  currentStage = 1,
  freeLimit = 12,
  isPro = true,
  fromIdx = 0,
  toIdx = 0,
  skinId = 'c0',
  paintOverride = null,
  spoiler = false,
  isDark = false,
  onStagePick,
} = {}) {
  disposeActive3D();
  if (!host) return null;

  let disposed = false;
  let rafId = 0;
  let timerId = 0;
  const { renderer, envTex, w, h } = createBaseRenderer(host);

  const scene = new THREE.Scene();
  scene.environment = envTex;
  const skyDome = addSkyDome(scene, isDark, 235);
  skyDome.mesh.position.set(0, 0, -70);

  const camera = new THREE.PerspectiveCamera(46, w / h, 0.25, 380);

  const hemi = new THREE.HemisphereLight(0xeef7ff, 0x58724e, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.4);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  const sk = keyLight.shadow.camera;
  sk.left = -22;
  sk.right = 22;
  sk.top = 22;
  sk.bottom = -22;
  sk.near = 1;
  sk.far = 80;
  scene.add(keyLight, keyLight.target);

  // Spline road with 2 lead-in points behind Stage 1 & 2 lead-out points past Stage 12
  const leadIn = 2;
  const leadOut = 2;
  const pts = [];
  for (let i = -leadIn; i < stageCount + leadOut; i++) {
    pts.push(new THREE.Vector3(Math.sin(i * 0.95) * 8.5, 0, -i * 13));
  }
  const curve = new THREE.CatmullRomCurve3(pts);

  function stageToT(stageIdx) {
    const clamped = Math.min(Math.max(stageIdx, 0), stageCount - 1);
    return (clamped + leadIn) / (pts.length - 1);
  }

  function rightVec(t) {
    const g = curve.getTangentAt(t);
    const len = Math.hypot(g.x, g.z) || 1;
    return new THREE.Vector3(-g.z / len, 0, g.x / len);
  }

  // Dense highway centerline samples for rock-solid corridor flattening
  const roadSamples = [];
  for (let s = 0; s <= 140; s++) {
    roadSamples.push(curve.getPointAt(s / 140));
  }
  function distToRoad(px, pz) {
    let minSq = Infinity;
    for (let s = 0; s < roadSamples.length; s++) {
      const rp = roadSamples[s];
      const dx = px - rp.x;
      const dz = pz - rp.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minSq) minSq = dSq;
    }
    return Math.sqrt(minSq);
  }

  // Continuous sculpted rolling terrain guaranteed flat (y = 0) along the entire road corridor
  function terrainHeightAt(px, pz) {
    const d = distToRoad(px, pz);
    const corridorMask = smoothstep(7.2, 22.0, d);
    if (corridorMask <= 0.0001) return 0;
    const undulation =
      Math.sin(px * 0.048) * Math.cos(pz * 0.036) * 3.4 +
      Math.sin(px * 0.092 + pz * 0.068) * 1.35 +
      Math.cos((px - pz) * 0.025) * 2.2 +
      2.1;
    const flankRidge = smoothstep(34, 88, Math.abs(px)) * (6.2 + Math.sin(pz * 0.055) * 2.4);
    return Math.max(0, (undulation + flankRidge) * corridorMask);
  }

  const terrainGeo = new THREE.PlaneGeometry(420, 420, 108, 108);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, -0.02, -70);
  const posAttr = terrainGeo.attributes.position;
  const vColors = new Float32Array(posAttr.count * 3);

  function paintTerrainVertexColors(dark) {
    const lowCol = new THREE.Color(dark ? 0x263828 : 0x86ab76);
    const midCol = new THREE.Color(dark ? 0x1e2e22 : 0x6f975f);
    const highCol = new THREE.Color(dark ? 0x2b3b34 : 0x5c7f5a);
    const bankCol = new THREE.Color(dark ? 0x2c362b : 0x99b383);
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = terrainHeightAt(vx, vz);
      posAttr.setY(i, vy - 0.02);
      const d = distToRoad(vx, vz);
      if (d < 8.5) {
        _color.copy(bankCol).lerp(lowCol, smoothstep(4.2, 8.5, d));
      } else if (vy < 4.5) {
        _color.copy(lowCol).lerp(midCol, vy / 4.5);
      } else {
        _color.copy(midCol).lerp(highCol, Math.min(1, (vy - 4.5) / 8));
      }
      vColors[i * 3] = _color.r;
      vColors[i * 3 + 1] = _color.g;
      vColors[i * 3 + 2] = _color.b;
    }
    posAttr.needsUpdate = true;
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(vColors, 3));
    terrainGeo.computeVertexNormals();
  }
  paintTerrainVertexColors(isDark);

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Highway ribbons (gravel embankment, crisp white edge lines, dark asphalt)
  function addRibbon(halfW, y, color, roughness = 0.85) {
    const verts = [];
    const idx = [];
    const segs = 340;
    for (let j = 0; j <= segs; j++) {
      const t = j / segs;
      const p = curve.getPointAt(t);
      const n = rightVec(t);
      verts.push(p.x - n.x * halfW, y, p.z - n.z * halfW, p.x + n.x * halfW, y, p.z + n.z * halfW);
      if (j < segs) {
        const a = j * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.05, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    scene.add(m);
  }

  addRibbon(3.65, 0.01, 0xbab099, 0.95);
  addRibbon(2.58, 0.028, 0xeef0eb, 0.72);
  addRibbon(2.3, 0.045, 0x35393e, 0.88);

  // Dashed lane centerline
  const dashCount = (stageCount + 4) * 3;
  const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 1.5);
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf4d58d, roughness: 0.5 });
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
  for (let d = 0; d < dashCount; d++) {
    const mt = (d + 0.5) / dashCount;
    const mp = curve.getPointAt(mt);
    const mg = curve.getTangentAt(mt);
    _dummy.position.set(mp.x, 0.065, mp.z);
    _dummy.rotation.set(0, Math.atan2(mg.x, mg.z), 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    dashes.setMatrixAt(d, _dummy.matrix);
  }
  dashes.computeBoundingSphere();
  scene.add(dashes);

  // Stage coordinates for spacing guardrails & signs cleanly
  const stageWorldPts = [];
  for (let k = 0; k < stageCount; k++) {
    stageWorldPts.push(curve.getPointAt(stageToT(k)));
  }
  function nearStage(px, pz, minD = 3.8) {
    for (let k = 0; k < stageWorldPts.length; k++) {
      if (Math.hypot(px - stageWorldPts[k].x, pz - stageWorldPts[k].z) < minD) return true;
    }
    return false;
  }

  // Highway Guardrails along outer curve shoulders (avoiding stage pull-out pads)
  const railSpecs = [];
  const railSamples = 95;
  for (let r = 4; r < railSamples - 4; r++) {
    const rt = r / railSamples;
    const rp = curve.getPointAt(rt);
    if (Math.abs(rp.x) < 4.5) continue;
    const rn = rightVec(rt);
    const rg = curve.getTangentAt(rt);
    const sideSign = rp.x >= 0 ? 1 : -1;
    const gx = rp.x + rn.x * sideSign * 3.05;
    const gz = rp.z + rn.z * sideSign * 3.05;
    if (nearStage(gx, gz, 3.6)) continue;
    railSpecs.push({ x: gx, z: gz, yaw: Math.atan2(rg.x, rg.z) });
  }
  if (railSpecs.length) {
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.3 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.55, roughness: 0.45 });
    const rPosts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.72, 0.09), postMat, railSpecs.length);
    const rBeams = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.22, 2.25), railMat, railSpecs.length);
    for (let i = 0; i < railSpecs.length; i++) {
      const { x, z, yaw } = railSpecs[i];
      _dummy.position.set(x, 0.36, z);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      rPosts.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(x, 0.58, z);
      _dummy.updateMatrix();
      rBeams.setMatrixAt(i, _dummy.matrix);
    }
    rPosts.computeBoundingSphere();
    rBeams.computeBoundingSphere();
    scene.add(rPosts, rBeams);
  }

  // Street lamps on left shoulder staggered between stage indices
  const lampSpecs = [];
  for (let l = 1; l <= pts.length - 3; l++) {
    const lt = (l + 0.5) / (pts.length - 1);
    const lp = curve.getPointAt(lt);
    const lg = curve.getTangentAt(lt);
    const ln = rightVec(lt);
    lampSpecs.push({
      x: lp.x - ln.x * 3.85,
      z: lp.z - ln.z * 3.85,
      yaw: Math.atan2(lg.x, lg.z),
      y: 0,
    });
  }
  const mapLamps = addStreetLamps(scene, lampSpecs);

  // Stage pull-out pads, sleek checkpoint totems, compact badges + clickable hitboxes
  const clickables = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const padMat = new THREE.MeshStandardMaterial({ color: 0x9fa8a3, roughness: 0.85 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.35 });

  for (let k = 0; k < stageCount; k++) {
    const t = stageToT(k);
    const p = curve.getPointAt(t);
    const g = curve.getTangentAt(t);
    const n = rightVec(t);
    const stageNum = k + 1;
    const isProLocked = !isPro && stageNum > freeLimit;
    const hex = doneMap[stageNum]
      ? '#16a34a'
      : isProLocked
        ? '#475569'
        : stageNum === currentStage
          ? '#f59e0b'
          : '#64748b';

    const bx = p.x + n.x * 3.65;
    const bz = p.z + n.z * 3.65;

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.08, 16), padMat);
    pad.position.set(bx, 0.04, bz);
    pad.receiveShadow = true;
    scene.add(pad);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 2.25, 10), poleMat);
    pole.castShadow = true;
    pole.position.set(bx, 1.16, bz);
    scene.add(pole);

    const badgeText = isProLocked ? '🔒' + stageNum : stageNum;
    const badgeTex = makeBadgeTexture(badgeText, hex, '#ffffff', isProLocked);
    badgeTex.anisotropy = maxAniso;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex }));
    sprite.scale.set(1.72, 1.72, 1);
    sprite.position.set(bx, 2.85, bz);
    scene.add(sprite);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 4.0, 2.6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.set(bx, 1.9, bz);
    hit.layers.set(1);
    hit.userData.stageNum = stageNum;
    scene.add(hit);
    clickables.push(hit);

    // Subtle milestone ring on road shoulder
    const capRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.72, 20),
      new THREE.MeshBasicMaterial({ color: doneMap[stageNum] ? 0x22c55e : isProLocked ? 0xf59e0b : 0x94a3b8, side: THREE.DoubleSide })
    );
    capRing.rotation.x = -Math.PI / 2;
    capRing.position.set(bx, 0.088, bz);
    scene.add(capRing);
  }

  // Stylized road signs on left side between stage positions, facing approaching driver
  const signPostMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.55, roughness: 0.35 });
  for (let s = 1; s < stageCount; s += 2) {
    const t = stageToT(s);
    const p = curve.getPointAt(t);
    const g = curve.getTangentAt(t);
    const n = rightVec(t);
    const sg = new THREE.Group();
    sg.position.set(p.x - n.x * 3.45, 0, p.z - n.z * 3.45);
    sg.rotation.y = Math.atan2(-g.x, -g.z);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), signPostMat);
    post.position.y = 1.1;
    post.castShadow = true;
    sg.add(post);

    const board = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.06, s % 4 === 1 ? 8 : 3),
      new THREE.MeshStandardMaterial({
        color: s % 4 === 1 ? 0xdc2626 : 0xfbbf24,
        roughness: 0.35,
      })
    );
    board.rotation.x = Math.PI / 2;
    board.position.y = 2.22;
    board.castShadow = true;
    sg.add(board);
    scene.add(sg);
  }

  // Multi-Tier Pine Trees, Shrubs & Boulders seated strictly on terrainHeightAt(x, z)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true });
  const treeCount = 140;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.22, 1.35, 6), trunkMat, treeCount);
  const lowCrowns = new THREE.InstancedMesh(new THREE.ConeGeometry(1.22, 1.9, 7), crownMat, treeCount);
  const topCrowns = new THREE.InstancedMesh(new THREE.ConeGeometry(0.86, 1.75, 7), crownMat, treeCount);
  trunks.castShadow = !isSoftwareGl;
  lowCrowns.castShadow = !isSoftwareGl;
  topCrowns.castShadow = !isSoftwareGl;

  for (let i = 0; i < treeCount; i++) {
    let tx = 0;
    let tz = 0;
    const sc = 0.82 + Math.random() * 0.55;
    for (let tries = 0; tries < 16; tries++) {
      const t2 = Math.random();
      const pp = curve.getPointAt(t2);
      const n2 = rightVec(t2);
      const side = (Math.random() < 0.5 ? -1 : 1) * (6.8 + Math.random() * 32);
      tx = pp.x + n2.x * side;
      tz = pp.z + n2.z * side;
      if (distToRoad(tx, tz) >= 6.4) break;
    }
    if (distToRoad(tx, tz) < 6.4) tx += (tx >= 0 ? 1 : -1) * 16;
    const ty = terrainHeightAt(tx, tz);

    _dummy.position.set(tx, ty + 0.67 * sc, tz);
    _dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    _dummy.scale.set(sc, sc, sc);
    _dummy.updateMatrix();
    trunks.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(tx, ty + 1.85 * sc, tz);
    _dummy.updateMatrix();
    lowCrowns.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(tx, ty + 2.85 * sc, tz);
    _dummy.updateMatrix();
    topCrowns.setMatrixAt(i, _dummy.matrix);

    _color.setHSL(0.32 + (Math.random() - 0.5) * 0.04, 0.42, 0.31 + Math.random() * 0.11);
    lowCrowns.setColorAt(i, _color);
    _color.offsetHSL(0, 0.02, 0.05);
    topCrowns.setColorAt(i, _color);
  }
  trunks.computeBoundingSphere();
  lowCrowns.computeBoundingSphere();
  topCrowns.computeBoundingSphere();
  scene.add(trunks, lowCrowns, topCrowns);

  // Roadside Shrubs grounded at terrainHeightAt
  const bushCount = 65;
  const bushes = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }),
    bushCount
  );
  for (let i = 0; i < bushCount; i++) {
    let bx = 0;
    let bz = 0;
    const sc = 0.75 + Math.random() * 0.65;
    for (let tries = 0; tries < 14; tries++) {
      const tb = Math.random();
      const pb = curve.getPointAt(tb);
      const nb = rightVec(tb);
      const sb = (Math.random() < 0.5 ? -1 : 1) * (5.4 + Math.random() * 14);
      bx = pb.x + nb.x * sb;
      bz = pb.z + nb.z * sb;
      if (distToRoad(bx, bz) >= 5.2) break;
    }
    if (distToRoad(bx, bz) < 5.2) bx += (bx >= 0 ? 1 : -1) * 10;
    const by = terrainHeightAt(bx, bz);
    _dummy.position.set(bx, by + 0.3 * sc, bz);
    _dummy.rotation.set(0, Math.random() * 3.14, 0);
    _dummy.scale.set(sc * 1.15, sc * 0.8, sc * 1.15);
    _dummy.updateMatrix();
    bushes.setMatrixAt(i, _dummy.matrix);
    _color.setHSL(0.3 + (Math.random() - 0.5) * 0.05, 0.46, 0.38 + Math.random() * 0.08);
    bushes.setColorAt(i, _color);
  }
  bushes.computeBoundingSphere();
  scene.add(bushes);

  // Boulders grounded at terrainHeightAt
  const rockCount = 50;
  const rocks = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({ color: 0x8b908b, roughness: 0.92, flatShading: true }),
    rockCount
  );
  for (let i = 0; i < rockCount; i++) {
    let rx = 0;
    let rz = 0;
    const sc = 0.7 + Math.random() * 0.7;
    for (let tries = 0; tries < 12; tries++) {
      const t3 = Math.random();
      const p3 = curve.getPointAt(t3);
      const n3 = rightVec(t3);
      const s3 = (Math.random() < 0.5 ? -1 : 1) * (5.1 + Math.random() * 12);
      rx = p3.x + n3.x * s3;
      rz = p3.z + n3.z * s3;
      if (distToRoad(rx, rz) >= 4.9) break;
    }
    if (distToRoad(rx, rz) < 4.9) rx += (rx >= 0 ? 1 : -1) * 10;
    const ry = terrainHeightAt(rx, rz);
    _dummy.position.set(rx, ry + 0.16 * sc, rz);
    _dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    _dummy.scale.set(sc, sc * 0.7, sc);
    _dummy.updateMatrix();
    rocks.setMatrixAt(i, _dummy.matrix);
  }
  rocks.computeBoundingSphere();
  scene.add(rocks);

  // Horizon mountain peaks & drifting clouds strictly outside the sculpted valley
  const scenery = addHillsAndClouds(scene, {
    centerZ: -70,
    hillMinR: 86,
    hillMaxR: 132,
    hillCount: 30,
    cloudCount: 20,
    cloudY: 27,
    isBlocked: (hx, hz, hr) => distToRoad(hx, hz) < 36 + hr,
    heightAt: terrainHeightAt,
  });

  // Hero Car seated cleanly atop the asphalt surface (y = 0.048)
  const car = buildCar(skinId, paintOverride, { spoiler });
  scene.add(car);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 5.5;
  controls.maxDistance = 32;
  controls.maxPolarAngle = Math.PI * 0.43;

  let manualControl = false;
  controls.addEventListener('start', () => {
    manualControl = true;
  });

  const state = {
    t: stageToT(fromIdx),
    f: stageToT(fromIdx),
    to: stageToT(toIdx),
    t0: performance.now(),
    dur: 1600,
    mv: fromIdx !== toIdx,
  };

  // Initial car & cinematic chase camera placement
  {
    const p = curve.getPointAt(state.t);
    const g = curve.getTangentAt(state.t);
    const len = Math.hypot(g.x, g.z) || 1;
    const fx = g.x / len;
    const fz = g.z / len;
    const rx = -fz;
    const rz = fx;
    car.position.set(p.x + rx * 0.78, 0.048, p.z + rz * 0.78);
    car.rotation.y = Math.atan2(fx, fz);
    camera.position.set(car.position.x - fx * 8.6 + rx * 3.1, 5.2, car.position.z - fz * 8.6 + rz * 3.1);
    controls.target.set(car.position.x + fx * 3.6, 0.65, car.position.z + fz * 3.6);
    controls.update();
  }

  function applyTheme(dark) {
    const fogHex = dark ? 0x101815 : 0xdfe9df;
    scene.background = new THREE.Color(fogHex);
    scene.fog = new THREE.Fog(fogHex, 36, 126);
    skyDome.update(dark);
    hemi.color.setHex(dark ? 0x5c7c99 : 0xeef7ff);
    hemi.groundColor.setHex(dark ? 0x1d2b21 : 0x58724e);
    hemi.intensity = dark ? 0.78 : 1.05;
    keyLight.intensity = dark ? 0.95 : 1.4;
    paintTerrainVertexColors(dark);
    scenery.applyTheme(dark);
    mapLamps.setNight(dark);
  }
  applyTheme(isDark);

  // Raycast stage badges on short click
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  const onDown = (e) => {
    downX = e.clientX;
    downY = e.clientY;
  };
  const onUp = (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6 || !onStagePick) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, false);
    if (hits.length > 0 && hits[0].object.userData.stageNum) {
      onStagePick(hits[0].object.userData.stageNum);
    }
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  let elapsed = 0;
  let last = performance.now();
  function tick() {
    if (disposed || !host.isConnected) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;

    scenery.tick(elapsed);

    if (state.mv) {
      const u = Math.min(1, (now - state.t0) / state.dur);
      const ease = u * u * (3 - 2 * u);
      state.t = state.f + (state.to - state.f) * ease;
      if (u >= 1) state.mv = false;
      const wheelRot = dt * (state.to >= state.f ? 9 : -9);
      car.userData.wheels.forEach((wh) => {
        wh.rotation.x += wheelRot;
      });
    }

    const tt = Math.min(Math.max(state.t, 0), 1);
    const p = curve.getPointAt(tt);
    const g = curve.getTangentAt(tt);
    const len = Math.hypot(g.x, g.z) || 1;
    const fx = g.x / len;
    const fz = g.z / len;
    const rx = -fz;
    const rz = fx;

    car.position.set(p.x + rx * 0.78, 0.048, p.z + rz * 0.78);
    car.rotation.y = Math.atan2(fx, fz);

    if (!manualControl) {
      _v1.set(car.position.x - fx * 8.6 + rx * 3.1, 5.2, car.position.z - fz * 8.6 + rz * 3.1);
      _v2.set(car.position.x + fx * 3.6, 0.65, car.position.z + fz * 3.6);
      const alpha = 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(_v1, alpha);
      controls.target.lerp(_v2, alpha);
    }
    controls.update();

    keyLight.position.set(car.position.x + 12, 24, car.position.z + 10);
    keyLight.target.position.copy(car.position);
    keyLight.target.updateMatrixWorld();

    renderer.render(scene, camera);

    if (isSoftwareGl) scheduleAfterDraw(renderer, tick, (id) => { timerId = id; });
    else rafId = requestAnimationFrame(tick);
  }

  const onContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    clearTimeout(timerId);
  };
  const onContextRestored = () => {
    if (!disposed) {
      last = performance.now();
      tick();
    }
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const ro = new ResizeObserver(() => {
    if (disposed || !host.clientWidth) return;
    const cw = host.clientWidth;
    const ch = Math.max(host.clientHeight, 200);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
  });
  ro.observe(host);

  if (!isSoftwareGl) renderer.compile(scene, camera);
  tick();

  activeController = {
    applyTheme,
    driveTo(stageIdx) {
      state.f = state.t;
      state.to = stageToT(stageIdx);
      state.t0 = performance.now();
      state.dur = Math.max(850, Math.abs(state.to - state.f) * (stageCount + 2) * 480);
      state.mv = true;
      manualControl = false;
    },
    focusCar() {
      manualControl = false;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeScene(scene, renderer, controls, ro, envTex);
    },
  };
  return activeController;
}

/* ============================================================================
 * 2. INTERACTIVE 3D CITY (8 Raycast Districts, Continuous Multi-Part Traffic)
 * ========================================================================== */
export function mountCity3D(host, { districts = [], openCount = 0, proCount = 0, isPro = true, cityDecor = false, isDark = false, onSelect } = {}) {
  disposeActive3D();
  if (!host) return null;

  let disposed = false;
  let rafId = 0;
  let timerId = 0;
  const { renderer, envTex, w, h } = createBaseRenderer(host);

  const scene = new THREE.Scene();
  scene.environment = envTex;
  const skyDome = addSkyDome(scene, isDark, 195);

  const camera = new THREE.PerspectiveCamera(44, w / h, 0.2, 300);
  camera.position.set(25, 22, 26);

  const hemi = new THREE.HemisphereLight(0xf1f7ff, 0x5c7356, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4de, 1.35);
  keyLight.position.set(24, 36, 20);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  const sk = keyLight.shadow.camera;
  sk.left = -30;
  sk.right = 30;
  sk.top = 30;
  sk.bottom = -30;
  scene.add(keyLight);

  const CANAL_Z = -24.5;
  function cityTerrainHeightAt(px, pz) {
    const canalDist = Math.abs(pz - CANAL_Z);
    const canalMask = 1 - smoothstep(1.8, 4.2, canalDist);
    const plateauX = smoothstep(28, 52, Math.abs(px));
    const plateauZ = pz > 0 ? smoothstep(21, 46, pz) : smoothstep(29, 52, -pz);
    const hillMask = Math.max(plateauX, plateauZ);
    const hills =
      hillMask *
      (2.4 +
        Math.sin(px * 0.055) * Math.cos(pz * 0.05) * 2.8 +
        Math.sin(px * 0.095 - pz * 0.07) * 1.4);
    const trough = -0.85 * canalMask * (1 - smoothstep(2.4, 4.5, Math.abs(px)) * 0);
    return Math.max(-0.9, hills * (1 - canalMask) + trough);
  }

  // Sculpted Vertex-Colored Urban Valley & Park Perimeter
  const terrainGeo = new THREE.PlaneGeometry(340, 340, 92, 92);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  const tCols = new Float32Array(tPos.count * 3);

  function paintCityTerrain(dark) {
    const lawnCol = new THREE.Color(dark ? 0x223325 : 0x8db27c);
    const meadowCol = new THREE.Color(dark ? 0x1c2b20 : 0x6f975f);
    const ridgeCol = new THREE.Color(dark ? 0x263830 : 0x597d56);
    const bankCol = new THREE.Color(dark ? 0x2d3328 : 0xc4bd99);
    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vz = tPos.getZ(i);
      const vy = cityTerrainHeightAt(vx, vz);
      tPos.setY(i, vy - 0.02);
      const canalBank = 1 - smoothstep(2.4, 4.8, Math.abs(vz - CANAL_Z));
      if (canalBank > 0.12) {
        _color.copy(lawnCol).lerp(bankCol, canalBank);
      } else if (vy <= 1.2) {
        _color.copy(lawnCol);
      } else if (vy < 4.2) {
        _color.copy(lawnCol).lerp(meadowCol, (vy - 1.2) / 3);
      } else {
        _color.copy(meadowCol).lerp(ridgeCol, Math.min(1, (vy - 4.2) / 4));
      }
      tCols[i * 3] = _color.r;
      tCols[i * 3 + 1] = _color.g;
      tCols[i * 3 + 2] = _color.b;
    }
    tPos.needsUpdate = true;
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(tCols, 3));
    terrainGeo.computeVertexNormals();
  }
  paintCityTerrain(isDark);

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Scenic Park Canal & Arched North Avenue Bridge
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b86ab,
    roughness: 0.14,
    metalness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(240, 5.2), waterMat);
  canalWater.rotation.x = -Math.PI / 2;
  canalWater.position.set(0, -0.32, CANAL_Z);
  scene.add(canalWater);

  const quayMat = new THREE.MeshStandardMaterial({ color: 0xbac2ba, roughness: 0.85 });
  [CANAL_Z - 2.9, CANAL_Z + 2.9].forEach((qz) => {
    const quay = new THREE.Mesh(new THREE.BoxGeometry(110, 0.34, 0.65), quayMat);
    quay.position.set(0, -0.1, qz);
    quay.receiveShadow = true;
    scene.add(quay);
  });

  // Crisp Urban Road Network, Sidewalk Aprons & Lane Markings (Zero Z-Fighting)
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x343940, roughness: 0.86 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xd5dad2, roughness: 0.82 });

  const apronH = new THREE.Mesh(new THREE.BoxGeometry(64, 0.025, 5.5), sidewalkMat);
  apronH.position.y = 0.002;
  apronH.receiveShadow = true;
  scene.add(apronH);

  const apronV = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.025, 62), sidewalkMat);
  apronV.position.y = 0.004;
  apronV.receiveShadow = true;
  scene.add(apronV);

  const roadH = new THREE.Mesh(new THREE.BoxGeometry(64, 0.036, 4.4), asphaltMat);
  roadH.position.y = 0.018;
  roadH.receiveShadow = true;
  scene.add(roadH);

  const roadV = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.036, 62), asphaltMat);
  roadV.position.y = 0.022;
  roadV.receiveShadow = true;
  scene.add(roadV);

  // Arched Concrete Bridge Deck & Railings where roadV crosses the Canal
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 6.5), quayMat);
  bridgeDeck.position.set(0, -0.21, CANAL_Z);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  scene.add(bridgeDeck);

  [-2.6, 2.6].forEach((bx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 6.2), quayMat);
    rail.position.set(bx, 0.28, CANAL_Z);
    rail.castShadow = true;
    scene.add(rail);
  });

  // Outer Avenue Loop (±15)
  [-15, 15].forEach((offset) => {
    const aH = new THREE.Mesh(new THREE.BoxGeometry(54, 0.02, 4.2), sidewalkMat);
    aH.position.set(0, 0.001, offset);
    aH.receiveShadow = true;
    scene.add(aH);

    const rH = new THREE.Mesh(new THREE.BoxGeometry(54, 0.032, 3.4), asphaltMat);
    rH.position.set(0, 0.014, offset);
    rH.receiveShadow = true;
    scene.add(rH);

    const aV = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.02, 54), sidewalkMat);
    aV.position.set(offset, 0.003, 0);
    aV.receiveShadow = true;
    scene.add(aV);

    const rV = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.032, 54), asphaltMat);
    rV.position.set(offset, 0.016, 0);
    rV.receiveShadow = true;
    scene.add(rV);
  });

  // Dashed Lane Markings (InstancedMesh)
  const laneSpecs = [];
  for (let p = -26; p <= 26; p += 2.6) {
    if (Math.abs(p) >= 9.6) {
      laneSpecs.push({ x: p, z: 0, yaw: Math.PI / 2 });
      laneSpecs.push({ x: 0, z: p, yaw: 0 });
    }
    if (Math.abs(p) <= 22 && Math.abs(p) > 2.4 && Math.abs(Math.abs(p) - 15) > 2.2) {
      laneSpecs.push({ x: p, z: -15, yaw: Math.PI / 2 });
      laneSpecs.push({ x: p, z: 15, yaw: Math.PI / 2 });
      laneSpecs.push({ x: -15, z: p, yaw: 0 });
      laneSpecs.push({ x: 15, z: p, yaw: 0 });
    }
  }
  const laneDashMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const laneDashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.014, 1.35), laneDashMat, laneSpecs.length);
  for (let i = 0; i < laneSpecs.length; i++) {
    _dummy.position.set(laneSpecs[i].x, 0.044, laneSpecs[i].z);
    _dummy.rotation.set(0, laneSpecs[i].yaw, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    laneDashes.setMatrixAt(i, _dummy.matrix);
  }
  laneDashes.computeBoundingSphere();
  scene.add(laneDashes);

  // Central Roundabout Ring, Fountain Basin & Landmark Emblem
  const ringRoad = new THREE.Mesh(new THREE.RingGeometry(4.2, 8.2, 48), asphaltMat);
  ringRoad.rotation.x = -Math.PI / 2;
  ringRoad.position.y = 0.04;
  ringRoad.receiveShadow = true;
  scene.add(ringRoad);

  const ringMark = new THREE.Mesh(
    new THREE.RingGeometry(6.05, 6.18, 48),
    new THREE.MeshBasicMaterial({ color: 0xf4d58d, side: THREE.DoubleSide })
  );
  ringMark.rotation.x = -Math.PI / 2;
  ringMark.position.y = 0.048;
  scene.add(ringMark);

  const island = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.35, 0.28, 36), sidewalkMat);
  island.position.y = 0.14;
  island.receiveShadow = true;
  scene.add(island);

  const islandGrass = new THREE.Mesh(new THREE.CylinderGeometry(3.65, 3.75, 0.34, 36), new THREE.MeshStandardMaterial({ color: 0x6ea662, roughness: 0.88 }));
  islandGrass.position.y = 0.16;
  scene.add(islandGrass);

  const fountainPool = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.05, 0.24, 24), sidewalkMat);
  fountainPool.position.y = 0.38;
  scene.add(fountainPool);
  const fountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.65, 0.26, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.15, clearcoat: 1.0 })
  );
  fountainWater.position.y = 0.39;
  scene.add(fountainWater);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 0.65, 8), sidewalkMat);
  plinth.position.y = 0.68;
  plinth.castShadow = true;
  scene.add(plinth);
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 2.4, 6),
    new THREE.MeshStandardMaterial({ color: 0x16804b, metalness: 0.45, roughness: 0.26 })
  );
  spire.position.y = 2.15;
  spire.castShadow = true;
  scene.add(spire);
  const spireCrown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.2 })
  );
  spireCrown.position.y = 3.5;
  scene.add(spireCrown);

  // Street Lights along main avenues
  const cityLampSpecs = [];
  [-11.5, -4.5, 4.5, 11.5].forEach((pos) => {
    cityLampSpecs.push({ x: pos, z: -2.6, yaw: -Math.PI / 2 });
    cityLampSpecs.push({ x: pos, z: 2.6, yaw: Math.PI / 2 });
    cityLampSpecs.push({ x: -2.6, z: pos, yaw: 0 });
    cityLampSpecs.push({ x: 2.6, z: pos, yaw: Math.PI });
  });
  const cityLamps = addStreetLamps(scene, cityLampSpecs);

  // Animated 4-Way Traffic Signals around roundabout approaches
  const signalPostMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.5 });
  const sigPairs = [];
  [
    [-8.6, 2.5, 0, 'ew'],
    [8.6, -2.5, Math.PI, 'ew'],
    [2.5, 8.6, Math.PI / 2, 'ns'],
    [-2.5, -8.6, -Math.PI / 2, 'ns'],
  ].forEach(([sx, sz, ry, axis]) => {
    const sig = new THREE.Group();
    sig.position.set(sx, 0, sz);
    sig.rotation.y = ry;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.55, 8), signalPostMat);
    pole.position.y = 1.27;
    sig.add(pole);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 0.24), signalPostMat);
    box.position.y = 2.48;
    sig.add(box);
    const redMat = new THREE.MeshStandardMaterial({ color: 0x451212, emissive: 0xef4444, emissiveIntensity: 0.1 });
    const ambMat = new THREE.MeshStandardMaterial({ color: 0x453208, emissive: 0xf59e0b, emissiveIntensity: 0.1 });
    const grnMat = new THREE.MeshStandardMaterial({ color: 0x0f3b1e, emissive: 0x22c55e, emissiveIntensity: 0.1 });
    [
      [redMat, 2.72],
      [ambMat, 2.48],
      [grnMat, 2.24],
    ].forEach(([m, by]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), m);
      b.position.set(0, by, 0.125);
      sig.add(b);
    });
    scene.add(sig);
    sigPairs.push({ axis, redMat, ambMat, grnMat });
  });

  // Distant hills & clouds strictly beyond the city basin
  const cityScenery = addHillsAndClouds(scene, {
    centerZ: 0,
    hillMinR: 64,
    hillMaxR: 105,
    hillCount: 28,
    cloudCount: 18,
    cloudY: 24,
    isBlocked: (hx, hz, hr) => Math.hypot(hx, hz) < 42 + hr,
    heightAt: cityTerrainHeightAt,
  });

  // Zebra Crosswalks at Roundabout & Outer Avenue Intersections
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  [-9.5, 9.5, -17.6, 17.6].forEach((pos) => {
    for (let s = -1.6; s <= 1.6; s += 0.64) {
      const z1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 1.35), stripeMat);
      z1.position.set(pos, 0.045, s);
      scene.add(z1);
      const z2 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.015, 0.32), stripeMat);
      z2.position.set(s, 0.045, pos);
      scene.add(z2);
    }
  });

  // Bespoke 8-District Architectural Landmark Builder
  function buildDistrictLandmark(d, idx, unlocked, isProLocked, accentHex) {
    const grp = new THREE.Group();
    const slateMat = new THREE.MeshStandardMaterial({ color: unlocked ? 0xffffff : 0x9ca3af, roughness: 0.42, metalness: 0.1 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: unlocked ? 0xe5e7eb : 0x7b838c, roughness: 0.72 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      roughness: 0.34,
      metalness: 0.25,
      emissive: unlocked ? accentHex : 0x000000,
      emissiveIntensity: unlocked ? 0.16 : 0,
    });
    const glassWinMat = new THREE.MeshPhysicalMaterial({
      color: unlocked ? 0xfef3c7 : 0x475569,
      emissive: unlocked ? 0xfde68a : 0x000000,
      emissiveIntensity: unlocked ? 0.55 : 0,
      roughness: 0.14,
      metalness: 0.2,
      clearcoat: 0.8,
    });

    // Paved Plaza Pad & Corner Planter Trees
    const curb = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.16, 7.6), new THREE.MeshStandardMaterial({ color: 0xbac2ba, roughness: 0.88 }));
    curb.position.y = 0.08;
    curb.receiveShadow = true;
    grp.add(curb);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.26, 7.1), new THREE.MeshStandardMaterial({ color: unlocked ? 0xf2f4ee : 0xd1d5db, roughness: 0.84 }));
    pad.position.y = 0.16;
    pad.receiveShadow = true;
    grp.add(pad);

    let topY = 4.2;

    if (d.id === 'sg') {
      // Площа знаків: Civic pavilion + giant STOP octagon & priority diamond monument
      const hall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 2.9), slateMat);
      hall.position.set(-0.5, 1.38, -0.7);
      hall.castShadow = true;
      grp.add(hall);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 3.3), accentMat);
      canopy.position.set(-0.5, 2.6, -0.7);
      grp.add(canopy);
      const wBand = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.75, 2.1), glassWinMat);
      wBand.position.set(-0.5, 1.55, -0.7);
      grp.add(wBand);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.1, 10), concreteMat);
      post.position.set(1.85, 1.8, 1.35);
      post.castShadow = true;
      grp.add(post);
      const stopBoard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.82, 0.82, 0.14, 8),
        new THREE.MeshStandardMaterial({ color: unlocked ? 0xdc2626 : 0x6b7280, roughness: 0.35 })
      );
      stopBoard.rotation.x = Math.PI / 2;
      stopBoard.position.set(1.85, 3.45, 1.35);
      stopBoard.castShadow = true;
      grp.add(stopBoard);
      const stopTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.16, 8), slateMat);
      stopTrim.rotation.x = Math.PI / 2;
      stopTrim.position.set(1.85, 3.45, 1.35);
      grp.add(stopTrim);
      topY = 4.35;
    } else if (d.id === 'sc') {
      // Перехрестя: Stepped glass traffic control center + rooftop observation dome
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.4), slateMat);
      base.position.set(-0.2, 1.48, -0.2);
      base.castShadow = true;
      grp.add(base);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 2.0, 12), glassWinMat);
      tower.position.set(-0.2, 3.6, -0.2);
      tower.castShadow = true;
      grp.add(tower);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.2, 0.28, 12), accentMat);
      cap.position.set(-0.2, 4.72, -0.2);
      grp.add(cap);
      const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.05, 8), concreteMat);
      antenna.position.set(-0.2, 5.35, -0.2);
      grp.add(antenna);
      topY = 5.6;
    } else if (d.id === 'tf') {
      // Швидкісний проспект: Twin aerodynamic glass towers joined by skybridge
      [-1.35, 1.35].forEach((tx, ti) => {
        const th = ti === 0 ? 4.3 : 3.5;
        const t = new THREE.Mesh(new THREE.BoxGeometry(1.75, th, 2.2), slateMat);
        t.position.set(tx, 0.28 + th / 2, -0.2);
        t.castShadow = true;
        grp.add(t);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.8, th * 0.72, 1.4), glassWinMat);
        strip.position.set(tx, 0.35 + th / 2, -0.2);
        grp.add(strip);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 2.35), accentMat);
        crown.position.set(tx, 0.4 + th, -0.2);
        grp.add(crown);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 1.35), accentMat);
      bridge.position.set(0, 2.95, -0.2);
      grp.add(bridge);
      topY = 4.9;
    } else if (d.id === 'td') {
      // Станція погоди: Meteorological hall + spherical white radar dome
      const hall = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.3, 3.1), slateMat);
      hall.position.set(-0.3, 1.43, 0.1);
      hall.castShadow = true;
      grp.add(hall);
      const solar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 1.9), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.6, roughness: 0.2 }));
      solar.position.set(-0.3, 2.68, 0.45);
      solar.rotation.x = 0.18;
      grp.add(solar);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.9, 14), concreteMat);
      ped.position.set(0.9, 2.95, -0.65);
      grp.add(ped);
      const radome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), slateMat);
      radome.position.set(0.9, 3.9, -0.65);
      radome.castShadow = true;
      grp.add(radome);
      const radarRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.07, 8, 20), accentMat);
      radarRing.rotation.x = Math.PI / 2;
      radarRing.position.set(0.9, 3.85, -0.65);
      grp.add(radarRing);
      topY = 5.0;
    } else if (d.id === 'au') {
      // Аудіопарк: Curved acoustic amphitheater shell + glowing stage portal
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 0.48, 20), concreteMat);
      base.position.set(0, 0.52, -0.2);
      grp.add(base);
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(2.25, 18, 12, 0, Math.PI, 0, Math.PI * 0.52),
        accentMat
      );
      shell.position.set(0, 0.72, -0.4);
      shell.castShadow = true;
      grp.add(shell);
      const archRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.18, 10, 22, Math.PI), slateMat);
      archRing.position.set(0, 0.75, 0.7);
      grp.add(archRing);
      const stageGlow = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.14, 18), glassWinMat);
      stageGlow.position.set(0, 0.8, 0.15);
      grp.add(stageGlow);
      topY = 3.6;
    } else if (d.id === 'em') {
      // Служба 112: Rescue HQ + twin garage bays + rooftop helipad & beacon lightbar
      const hq = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.65, 3.3), slateMat);
      hq.position.set(0, 1.6, -0.2);
      hq.castShadow = true;
      grp.add(hq);
      const redStripe = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.34, 3.36), accentMat);
      redStripe.position.set(0, 2.55, -0.2);
      grp.add(redStripe);
      [-1.15, 1.15].forEach((gx) => {
        const bay = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.12), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }));
        bay.position.set(gx, 1.0, 1.46);
        grp.add(bay);
      });
      const helipad = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.08, 22), concreteMat);
      helipad.position.set(0, 2.98, -0.2);
      grp.add(helipad);
      const beacon = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.24, 0.32),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: unlocked ? 0xdc2626 : 0x000000, emissiveIntensity: unlocked ? 1.4 : 0 })
      );
      beacon.position.set(0, 3.16, 1.15);
      grp.add(beacon);
      topY = 3.8;
    } else if (d.id === 'ped') {
      // Пішохідний бульвар: Warm pitched-roof townhomes + café awning & benches
      [-1.2, 1.25].forEach((bx, bi) => {
        const bh = bi === 0 ? 2.65 : 2.15;
        const house = new THREE.Mesh(new THREE.BoxGeometry(2.1, bh, 2.5), slateMat);
        house.position.set(bx, 0.28 + bh / 2, -0.65);
        house.castShadow = true;
        grp.add(house);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.15, 4), accentMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(bx, 0.28 + bh + 0.56, -0.65);
        roof.castShadow = true;
        grp.add(roof);
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 2.54), glassWinMat);
        win.position.set(bx, 1.45, -0.65);
        grp.add(win);
      });
      for (let z = -1.8; z <= 1.8; z += 0.9) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 1.1), slateMat);
        strip.position.set(z, 0.3, 1.9);
        grp.add(strip);
      }
      topY = 4.35;
    } else {
      // Центр світлофорів (light): Hub + giant illuminated 3-lamp Traffic Light monument
      const hub = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.8), slateMat);
      hub.position.set(-0.65, 1.38, -0.35);
      hub.castShadow = true;
      grp.add(hub);
      const hubTop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.25, 3.0), accentMat);
      hubTop.position.set(-0.65, 2.58, -0.35);
      grp.add(hubTop);
      const sigPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.2, 10), concreteMat);
      sigPole.position.set(1.75, 1.38, 0.85);
      grp.add(sigPole);
      const sigHousing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.15, 0.66), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 }));
      sigHousing.position.set(1.75, 3.25, 0.85);
      sigHousing.castShadow = true;
      grp.add(sigHousing);
      [
        [0xef4444, 3.92],
        [0xf59e0b, 3.25],
        [0x22c55e, 2.58],
      ].forEach(([col, ly]) => {
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 12, 10),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: unlocked ? 1.5 : 0.25 })
        );
        lamp.position.set(1.75, ly, 1.18);
        grp.add(lamp);
      });
      topY = 4.75;
    }

    // Small landscaped plaza trees on unlocked blocks, or safety cones on locked blocks
    if (unlocked) {
      const miniTreeMat = new THREE.MeshStandardMaterial({ color: 0x3b874f, roughness: 0.85, flatShading: true });
      [
        [-2.85, 2.65],
        [2.85, -2.65],
      ].forEach(([tx, tz]) => {
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 }));
        tr.position.set(tx, 0.55, tz);
        grp.add(tr);
        const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), miniTreeMat);
        cr.position.set(tx, 1.05, tz);
        cr.castShadow = true;
        grp.add(cr);
      });
    } else {
      const coneMat = new THREE.MeshStandardMaterial({ color: isProLocked ? 0xf59e0b : 0xf97316, roughness: 0.48 });
      [-1.8, 0, 1.8].forEach((cx) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 10), coneMat);
        cone.position.set(cx, 0.56, 2.85);
        grp.add(cone);
      });
    }

    return { grp, topY };
  }

  // 8 District Slots around the avenues
  const slots = [
    [-8.5, -8.5],
    [8.5, -8.5],
    [8.5, 8.5],
    [-8.5, 8.5],
    [-21, -8.5],
    [21, -8.5],
    [21, 8.5],
    [-21, 8.5],
  ];
  const palette = [0x16a34a, 0x2563eb, 0xd97706, 0x0d9488, 0x7c3aed, 0xdc2626, 0xea580c, 0x0284c7];

  const districtMeshes = [];
  const clickables = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  districts.forEach((d, idx) => {
    const [dx, dz] = slots[idx % slots.length];
    const isProLocked = !isPro && idx >= proCount;
    const unlocked = !isProLocked && idx < openCount;
    const accentHex = unlocked ? palette[idx % palette.length] : isProLocked ? 0xb45309 : 0x6b7280;

    const { grp, topY } = buildDistrictLandmark(d, idx, unlocked, isProLocked, accentHex);
    grp.position.set(dx, 0, dz);

    const labelTex = makeDistrictLabelTexture(d.name, unlocked, isProLocked);
    labelTex.anisotropy = maxAniso;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true }));
    label.scale.set(5.4, 1.35, 1);
    label.position.set(0, topY + 1.25, 0);
    grp.add(label);

    const ringMat = new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.95, 4.45, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.31;
    grp.add(ring);

    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, topY + 2.2, 7.4),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(0, (topY + 2.2) / 2, 0);
    hitbox.layers.set(1);
    hitbox.userData.districtIdx = idx;
    grp.add(hitbox);

    scene.add(grp);
    districtMeshes.push({ grp, ringMat, unlocked, x: dx, z: dz, id: d.id });
    clickables.push(hitbox);
  });

  // Multi-Tier Park & Boulevard Trees strictly grounded at cityTerrainHeightAt(x, z) and clear of roads/canal
  const treeCount = cityDecor ? 110 : 72;
  const tTrunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.17, 1.1, 6),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 }),
    treeCount
  );
  const tLowCrowns = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.84, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true }),
    treeCount
  );
  const tTopCrowns = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.62, 1.1, 7),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true }),
    treeCount
  );
  tLowCrowns.castShadow = !isSoftwareGl;
  tTopCrowns.castShadow = !isSoftwareGl;

  function onRoadOrCanal(px, pz) {
    if (Math.abs(pz - CANAL_Z) < 4.2) return true;
    if (Math.abs(px) < 3.6 || Math.abs(pz) < 3.6) return true;
    if (Math.abs(Math.abs(px) - 15) < 2.8 && Math.abs(pz) < 28) return true;
    if (Math.abs(Math.abs(pz) - 15) < 2.8 && Math.abs(px) < 28) return true;
    if (Math.hypot(px, pz) < 8.8 && Math.hypot(px, pz) > 3.6) return true;
    for (let k = 0; k < slots.length; k++) {
      if (Math.abs(px - slots[k][0]) < 4.4 && Math.abs(pz - slots[k][1]) < 4.4) return true;
    }
    return false;
  }

  for (let i = 0; i < treeCount; i++) {
    let tx = 0;
    let tz = 0;
    if (i < 6) {
      const ang = (i / 6) * Math.PI * 2;
      tx = Math.cos(ang) * 2.75;
      tz = Math.sin(ang) * 2.75;
    } else {
      for (let tries = 0; tries < 24; tries++) {
        const ringDist = 25.5 + Math.random() * 28;
        const ang = Math.random() * Math.PI * 2;
        tx = Math.cos(ang) * ringDist;
        tz = Math.sin(ang) * ringDist;
        if (!onRoadOrCanal(tx, tz)) break;
      }
      if (onRoadOrCanal(tx, tz)) {
        tx = 32 + (i % 8) * 2.1;
        tz = ((i % 7) - 3) * 4.5;
      }
    }
    const ty = i < 6 ? 0.25 : cityTerrainHeightAt(tx, tz);
    const sc = 0.8 + Math.random() * 0.5;
    _dummy.position.set(tx, ty + 0.55 * sc, tz);
    _dummy.rotation.set(0, Math.random() * 6, 0);
    _dummy.scale.set(sc, sc, sc);
    _dummy.updateMatrix();
    tTrunks.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(tx, ty + 1.45 * sc, tz);
    _dummy.updateMatrix();
    tLowCrowns.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(tx, ty + 2.1 * sc, tz);
    _dummy.updateMatrix();
    tTopCrowns.setMatrixAt(i, _dummy.matrix);

    _color.setHSL(0.33 + (Math.random() - 0.5) * 0.05, 0.44, 0.34 + Math.random() * 0.1);
    tLowCrowns.setColorAt(i, _color);
    _color.offsetHSL(0.01, 0.02, 0.05);
    tTopCrowns.setColorAt(i, _color);
  }
  tTrunks.computeBoundingSphere();
  tLowCrowns.computeBoundingSphere();
  tTopCrowns.computeBoundingSphere();
  scene.add(tTrunks, tLowCrowns, tTopCrowns);

  // Live Multi-Part Stylized Traffic (6 cars + 2 city buses) on continuous avenue loops
  const trafficColors = [0xd93829, 0x1d5ed6, 0xf4b400, 0x06b6d4, 0x3b7a57, 0xea580c, 0x2563eb, 0x16a34a];
  const traffic = [];
  function sampleAvenueLoop(uRaw, laneOffset) {
    const u = ((uRaw % 1) + 1) % 1;
    const s = u * 4;
    const seg = Math.floor(s);
    const f = s - seg;
    const R = 15;
    if (seg === 0) return { x: -R + 2 * R * f, z: -R + laneOffset, yaw: Math.PI / 2 };
    if (seg === 1) return { x: R - laneOffset, z: -R + 2 * R * f, yaw: 0 };
    if (seg === 2) return { x: R - 2 * R * f, z: R - laneOffset, yaw: -Math.PI / 2 };
    return { x: -R + laneOffset, z: R - 2 * R * f, yaw: Math.PI };
  }

  for (let i = 0; i < 8; i++) {
    const isBus = i >= 6;
    const carModel = buildCityTrafficCar(trafficColors[i], { bus: isBus });
    scene.add(carModel);
    traffic.push({
      mesh: carModel,
      mode: i < 2 ? 'roundabout' : 'perimeter',
      phase: i < 2 ? i * Math.PI : ((i - 2) / 6),
      speed: i < 2 ? 0.65 : isBus ? 0.042 : (i % 2 === 0 ? 0.058 : -0.054),
      lane: i % 2 === 0 ? 0.84 : -0.84,
    });
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 10;
  controls.maxDistance = 52;
  controls.maxPolarAngle = Math.PI * 0.44;
  controls.target.set(0, 0.5, 0);
  controls.update();

  let focusTarget = null;
  let focusCamPos = null;
  controls.addEventListener('start', () => {
    focusTarget = null;
    focusCamPos = null;
  });

  let selectedIdx = -1;
  let hoveredIdx = -1;

  function highlight(idx) {
    selectedIdx = idx;
    districtMeshes.forEach((dm, i) => {
      dm.ringMat.opacity = i === selectedIdx ? 0.92 : i === hoveredIdx ? 0.45 : 0;
    });
    if (idx >= 0 && districtMeshes[idx]) {
      const dm = districtMeshes[idx];
      focusTarget = new THREE.Vector3(dm.x, 1.1, dm.z);
      focusCamPos = new THREE.Vector3(dm.x + (dm.x >= 0 ? 11.5 : -11.5), 12.5, dm.z + 13.5);
    }
  }

  function applyTheme(dark) {
    const fogHex = dark ? 0x0f1514 : 0xdce8df;
    scene.background = new THREE.Color(fogHex);
    scene.fog = new THREE.Fog(fogHex, 40, 118);
    skyDome.update(dark);
    hemi.color.setHex(dark ? 0x627c93 : 0xf1f7ff);
    hemi.groundColor.setHex(dark ? 0x1a261e : 0x5c7356);
    hemi.intensity = dark ? 0.72 : 1.05;
    keyLight.intensity = dark ? 0.9 : 1.35;
    paintCityTerrain(dark);
    waterMat.color.setHex(dark ? 0x1e4d66 : 0x3b86ab);
    cityScenery.applyTheme(dark);
    cityLamps.setNight(dark);
  }
  applyTheme(isDark);

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  let lastHover = 0;

  const onDown = (e) => {
    downX = e.clientX;
    downY = e.clientY;
  };
  const onUp = (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.districtIdx;
      highlight(idx);
      if (onSelect && districts[idx]) onSelect(districts[idx], idx);
    }
  };
  const onMove = (e) => {
    const now = performance.now();
    if (now - lastHover < 60) return;
    lastHover = now;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, false);
    const nextHover = hits.length > 0 ? hits[0].object.userData.districtIdx : -1;
    if (nextHover !== hoveredIdx) {
      hoveredIdx = nextHover;
      renderer.domElement.style.cursor = hoveredIdx >= 0 ? 'pointer' : 'grab';
      districtMeshes.forEach((dm, i) => {
        dm.ringMat.opacity = i === selectedIdx ? 0.92 : i === hoveredIdx ? 0.45 : 0;
      });
    }
  };

  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);
  renderer.domElement.addEventListener('pointermove', onMove);

  let elapsed = 0;
  let last = performance.now();
  function tick() {
    if (disposed || !host.isConnected) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;

    cityScenery.tick(elapsed);

    // Cycle 4-way traffic lights smoothly (6s total period: 2.2s green, 0.8s amber, 3s red)
    const cyc = elapsed % 6;
    for (let s = 0; s < sigPairs.length; s++) {
      const sp = sigPairs[s];
      const phase = sp.axis === 'ns' ? cyc : (cyc + 3) % 6;
      sp.grnMat.emissiveIntensity = phase < 2.2 ? 1.8 : 0.08;
      sp.ambMat.emissiveIntensity = phase >= 2.2 && phase < 3.0 ? 1.8 : 0.08;
      sp.redMat.emissiveIntensity = phase >= 3.0 ? 1.8 : 0.08;
    }

    for (let i = 0; i < traffic.length; i++) {
      const tr = traffic[i];
      if (tr.mode === 'roundabout') {
        const ang = elapsed * tr.speed + tr.phase;
        const r = 6.1;
        tr.mesh.position.set(Math.cos(ang) * r, 0.04, Math.sin(ang) * r);
        tr.mesh.rotation.y = -ang;
      } else {
        const u = elapsed * tr.speed + tr.phase;
        const pos = sampleAvenueLoop(u, tr.lane);
        tr.mesh.position.set(pos.x, 0.036, pos.z);
        tr.mesh.rotation.y = tr.speed >= 0 ? pos.yaw : pos.yaw + Math.PI;
      }
    }

    if (focusTarget && focusCamPos) {
      const alpha = 1 - Math.exp(-5 * dt);
      controls.target.lerp(focusTarget, alpha);
      camera.position.lerp(focusCamPos, alpha);
      if (camera.position.distanceTo(focusCamPos) < 0.15) {
        focusTarget = null;
        focusCamPos = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) scheduleAfterDraw(renderer, tick, (id) => { timerId = id; });
    else rafId = requestAnimationFrame(tick);
  }

  const onContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    clearTimeout(timerId);
  };
  const onContextRestored = () => {
    if (!disposed) {
      last = performance.now();
      tick();
    }
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const ro = new ResizeObserver(() => {
    if (disposed || !host.clientWidth) return;
    const cw = host.clientWidth;
    const ch = Math.max(host.clientHeight, 220);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
  });
  ro.observe(host);

  if (!isSoftwareGl) renderer.compile(scene, camera);
  tick();

  activeController = {
    applyTheme,
    selectDistrict(idx) {
      highlight(idx);
    },
    resetCamera() {
      highlight(-1);
      focusTarget = new THREE.Vector3(0, 0.5, 0);
      focusCamPos = new THREE.Vector3(25, 22, 26);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeScene(scene, renderer, controls, ro, envTex);
    },
  };
  return activeController;
}

/* ============================================================================
 * 3. SHOWROOM 3D GARAGE (Turntable, Studio Lighting, OrbitControls, Car Swap)
 * ========================================================================== */
export function mountGarage3D(host, { skinId = 'c0', paintOverride = null, spoiler = false, isDark = false, onManualOrbit } = {}) {
  disposeActive3D();
  if (!host) return null;

  let disposed = false;
  let rafId = 0;
  let timerId = 0;
  const { renderer, envTex, w, h } = createBaseRenderer(host);

  if (!rectAreaInited && !isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    rectAreaInited = true;
  }

  const scene = new THREE.Scene();
  scene.environment = envTex;
  const skyDome = addSkyDome(scene, isDark, 120);

  const camera = new THREE.PerspectiveCamera(38, w / h, 0.15, 140);
  camera.position.set(4.5, 2.35, 5.4);

  const hemi = new THREE.HemisphereLight(0xf3faf5, 0x4b554e, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1d6, 1.7);
  sun.position.set(-4, 8, 5);
  sun.castShadow = !isSoftwareGl;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.95);
  rimLight.position.set(5, 4, -6);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    const softbox = new THREE.RectAreaLight(0xffffff, 2.8, 5, 1.4);
    softbox.position.set(0, 4.8, 0.6);
    softbox.lookAt(0, 0.8, 0);
    scene.add(softbox);
  }

  // Showroom Floor
  const floorTex = makeFloorGridTexture(isDark);
  floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.12 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  // Turntable Podium + subtle perimeter ring + pit-lane safety strips
  const podiumMat = new THREE.MeshStandardMaterial({ color: 0x262d29, roughness: 0.32, metalness: 0.48 });
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.7, 0.1, 48), podiumMat);
  podium.position.y = 0.01;
  podium.receiveShadow = true;
  scene.add(podium);

  const podiumGlow = new THREE.Mesh(
    new THREE.RingGeometry(2.52, 2.62, 48),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
  );
  podiumGlow.rotation.x = -Math.PI / 2;
  podiumGlow.position.y = 0.065;
  scene.add(podiumGlow);

  // Pit-lane yellow/dark floor guide strips leading to turntable
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
  [-1.15, 1.15].forEach((lx) => {
    const guide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 2.8), hazardMat);
    guide.position.set(lx, -0.03, 3.8);
    scene.add(guide);
  });

  // Panoramic Showroom Pavilion
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd8dfd8, roughness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2a3430, metalness: 0.7, roughness: 0.3 });

  const apron = new THREE.Mesh(new THREE.BoxGeometry(18, 0.9, 0.3), wallMat);
  apron.position.set(0, 0.41, -5.6);
  apron.receiveShadow = true;
  scene.add(apron);

  const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(18, 0.45, 0.36), steelMat);
  headerBeam.position.set(0, 5.4, -5.6);
  scene.add(headerBeam);

  [-7.5, -3.2, 3.2, 7.5].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.6, 0.34), steelMat);
    col.position.set(cx, 2.76, -5.6);
    col.castShadow = true;
    scene.add(col);
  });

  const bayGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(15.2, 4.4),
    new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, roughness: 0.08, transparent: true, opacity: 0.14 })
  );
  bayGlass.position.set(0, 3.05, -5.58);
  scene.add(bayGlass);

  const outHillMat = new THREE.MeshStandardMaterial({ color: 0x6b8c6b, roughness: 0.95, flatShading: true });
  [-14, -4, 7, 16].forEach((hx, hi) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(8 + (hi % 2) * 3, 5.5 + (hi % 3) * 1.8, 7), outHillMat);
    hill.position.set(hx, 2.1, -24 - (hi % 2) * 6);
    scene.add(hill);
  });

  const slatPanel = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 4.2, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x3b4740, roughness: 0.72 })
  );
  slatPanel.position.set(0, 2.4, -5.2);
  scene.add(slatPanel);

  // Backlit "ЯВОДІЙ · 3D ГАРАЖ" Brand Sign on rear wall
  {
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 128;
    const sctx = sc.getContext('2d');
    sctx.fillStyle = '#18221d';
    roundRect(sctx, 8, 8, 496, 112, 18);
    sctx.fill();
    sctx.strokeStyle = '#22c55e';
    sctx.lineWidth = 4;
    roundRect(sctx, 8, 8, 496, 112, 18);
    sctx.stroke();
    sctx.fillStyle = '#f8fafc';
    sctx.font = 'bold 46px "Onest", Arial, sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('ЯВОДІЙ · ГАРАЖ', 256, 66);
    const signTex = new THREE.CanvasTexture(sc);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const wallSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.9),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    wallSign.position.set(0, 3.15, -5.06);
    scene.add(wallSign);
  }

  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.04, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.75 })
    );
    bar.position.set(0, 0.9 + i * 0.45, -5.08);
    scene.add(bar);
  }

  const truss = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.16, 0.25), steelMat);
  truss.position.set(0, 5.05, 0.5);
  scene.add(truss);

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.08, 0.75),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 1.5 })
  );
  lamp.position.set(0, 4.9, 0.5);
  scene.add(lamp);

  // 1) 2-Post Hydraulic Lift Columns flanking turntable (open-top so top camera stays clear)
  const liftMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.55, roughness: 0.35 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
  [-3.25, 3.25].forEach((lx) => {
    const postGroup = new THREE.Group();
    postGroup.position.set(lx, 0, -0.35);
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.65), frameMat);
    basePlate.position.y = -0.01;
    postGroup.add(basePlate);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 0.32), liftMat);
    col.position.y = 1.42;
    col.castShadow = true;
    postGroup.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.38), frameMat);
    cap.position.y = 2.88;
    postGroup.add(cap);
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.45, 0.4), frameMat);
    carriage.position.y = 0.55;
    postGroup.add(carriage);
    const armSign = lx < 0 ? 1 : -1;
    [-0.25, 0.25].forEach((az) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.1), frameMat);
      arm.position.set(armSign * 0.28, 0.12, az);
      arm.rotation.y = armSign * (az > 0 ? -0.45 : 0.45);
      postGroup.add(arm);
    });
    scene.add(postGroup);
  });

  // 2) Mechanic's Red Tool Cabinet + Workbench + Monitor (left rear in view)
  const chest = new THREE.Group();
  chest.position.set(-3.45, 0, -2.55);
  chest.rotation.y = 0.38;
  const redCabMat = new THREE.MeshStandardMaterial({ color: 0xc83228, metalness: 0.35, roughness: 0.36 });
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.96, 0.62), redCabMat);
  cabBody.position.y = 0.48;
  cabBody.castShadow = true;
  chest.add(cabBody);
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.66), frameMat);
  cabTop.position.y = 0.99;
  chest.add(cabTop);
  const chromeHandleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
  for (let d = 0; d < 4; d++) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.035, 0.04), chromeHandleMat);
    handle.position.set(0, 0.22 + d * 0.2, 0.32);
    chest.add(handle);
  }
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.38, 0.04), frameMat);
  monitor.position.set(0.15, 1.24, -0.08);
  chest.add(monitor);
  const monGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.3),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  monGlow.position.set(0.15, 1.24, -0.055);
  chest.add(monGlow);
  scene.add(chest);

  // 3) Tire & Alloy Wheel Rack (left foreground/midground)
  const rack = new THREE.Group();
  rack.position.set(-3.25, 0, 1.75);
  rack.rotation.y = 0.52;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.72), frameMat);
  shelf.position.y = 0.85;
  rack.add(shelf);
  [-0.82, 0.82].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.68), frameMat);
    leg.position.set(px, 0.72, 0);
    leg.castShadow = true;
    rack.add(leg);
  });
  const spareTireMat = new THREE.MeshStandardMaterial({ color: 0x181a19, roughness: 0.88 });
  for (let t = 0; t < 4; t++) {
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.21, 16), spareTireMat);
    spare.position.set(-0.54 + t * 0.36, 1.2, 0);
    spare.castShadow = true;
    rack.add(spare);
    const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 12), chromeHandleMat);
    spareRim.position.set(-0.54 + t * 0.36, 1.2, 0);
    rack.add(spareRim);
  }
  scene.add(rack);

  // 4) Right-side EV Diagnostic Charger + Driving School Cones & Mini STOP Sign
  const station = new THREE.Group();
  station.position.set(3.55, 0, -2.35);
  station.rotation.y = -0.42;
  const stBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.58, 0.36), frameMat);
  stBody.position.y = 0.79;
  stBody.castShadow = true;
  station.add(stBody);
  const stScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.28, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.95 })
  );
  stScreen.position.set(0, 1.2, 0.19);
  station.add(stScreen);
  scene.add(station);

  // Driving school training cones + mini STOP sign (right foreground)
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const coneStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  [
    [3.2, 1.35],
    [3.75, 1.9],
    [2.85, 2.1],
  ].forEach(([cx, cz]) => {
    const coneGrp = new THREE.Group();
    coneGrp.position.set(cx, 0, cz);
    const cBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.38), frameMat);
    cBase.position.y = 0.02;
    coneGrp.add(cBase);
    const cBody = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.52, 14), coneMat);
    cBody.position.y = 0.28;
    cBody.castShadow = true;
    coneGrp.add(cBody);
    const cBand = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 0.13, 14), coneStripeMat);
    cBand.position.y = 0.28;
    coneGrp.add(cBand);
    scene.add(coneGrp);
  });

  // Miniature STOP Sign training stand next to cones
  const stopStand = new THREE.Group();
  stopStand.position.set(3.85, 0, 0.85);
  stopStand.rotation.y = -0.55;
  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 16), frameMat);
  sBase.position.y = 0.03;
  stopStand.add(sBase);
  const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), chromeHandleMat);
  sPole.position.y = 0.75;
  stopStand.add(sPole);
  const sBoard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.04, 8),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  sBoard.rotation.x = Math.PI / 2;
  sBoard.position.y = 1.5;
  stopStand.add(sBoard);
  scene.add(stopStand);

  // Potted architectural plants framing pavilion glass
  const potMat = new THREE.MeshStandardMaterial({ color: 0x262928, roughness: 0.7 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7a4d, roughness: 0.82, flatShading: true });
  [-4.9, 4.9].forEach((px) => {
    const plant = new THREE.Group();
    plant.position.set(px, 0, -4.35);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 12), potMat);
    pot.position.y = 0.26;
    plant.add(pot);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), leafMat);
    bush.position.y = 0.82;
    bush.castShadow = true;
    plant.add(bush);
    scene.add(plant);
  });

  // Turntable container holding hero car
  const turntable = new THREE.Group();
  turntable.position.y = 0.06;
  scene.add(turntable);

  let carMesh = buildCar(skinId, paintOverride, { spoiler });
  turntable.add(carMesh);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3.5;
  controls.maxDistance = 10.5;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.target.set(0, 0.65, 0);
  controls.update();

  let targetCamPos = null;
  let targetLook = null;
  let targetTurntableY = null;
  let spinPaused = false;
  controls.addEventListener('start', () => {
    targetCamPos = null;
    targetLook = null;
    targetTurntableY = null;
    spinPaused = true;
    if (onManualOrbit) onManualOrbit();
  });

  function applyTheme(dark) {
    const fogHex = dark ? 0x121815 : 0xe4ece5;
    scene.fog = new THREE.Fog(fogHex, 16, 46);
    skyDome.update(dark);
    hemi.color.setHex(dark ? 0x739282 : 0xf3faf5);
    hemi.groundColor.setHex(dark ? 0x19211d : 0x4b554e);
    hemi.intensity = dark ? 0.85 : 1.15;
    sun.intensity = dark ? 1.2 : 1.7;
    wallMat.color.setHex(dark ? 0x222b26 : 0xd8dfd8);
    outHillMat.color.setHex(dark ? 0x243328 : 0x799a74);
    if (floorMat.map) floorMat.map.dispose();
    const tex = makeFloorGridTexture(dark);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    floorMat.map = tex;
    floorMat.needsUpdate = true;
  }
  applyTheme(isDark);

  let last = performance.now();
  function tick() {
    if (disposed || !host.isConnected) return;
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (targetTurntableY !== null) {
      const rotAlpha = 1 - Math.exp(-7 * dt);
      turntable.rotation.y += (targetTurntableY - turntable.rotation.y) * rotAlpha;
      if (Math.abs(targetTurntableY - turntable.rotation.y) < 0.004) {
        turntable.rotation.y = targetTurntableY;
        targetTurntableY = null;
      }
    } else if (!spinPaused) {
      turntable.rotation.y += dt * 0.22;
    }

    if (targetCamPos && targetLook) {
      const alpha = 1 - Math.exp(-6 * dt);
      camera.position.lerp(targetCamPos, alpha);
      controls.target.lerp(targetLook, alpha);
      if (camera.position.distanceTo(targetCamPos) < 0.05) {
        targetCamPos = null;
        targetLook = null;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) scheduleAfterDraw(renderer, tick, (id) => { timerId = id; });
    else rafId = requestAnimationFrame(tick);
  }

  const onContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    clearTimeout(timerId);
  };
  const onContextRestored = () => {
    if (!disposed) {
      last = performance.now();
      tick();
    }
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const ro = new ResizeObserver(() => {
    if (disposed || !host.clientWidth) return;
    const cw = host.clientWidth;
    const ch = Math.max(host.clientHeight, 240);
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
  });
  ro.observe(host);

  if (!isSoftwareGl) renderer.compile(scene, camera);
  tick();

  const presets = {
    hero: [new THREE.Vector3(4.5, 2.35, 5.4), new THREE.Vector3(0, 0.75, 0)],
    front: [new THREE.Vector3(0, 1.55, 5.8), new THREE.Vector3(0, 0.68, 0)],
    side: [new THREE.Vector3(6.2, 1.45, 0), new THREE.Vector3(0, 0.68, 0)],
    top: [new THREE.Vector3(0.05, 6.9, 1.9), new THREE.Vector3(0, 0.4, 0)],
  };

  activeController = {
    applyTheme,
    setCar(nextSkinId, nextPaintOverride = null, nextSpoiler = false) {
      turntable.remove(carMesh);
      disposeObjectSubtree(carMesh);
      carMesh = buildCar(nextSkinId, nextPaintOverride, { spoiler: !!nextSpoiler });
      turntable.add(carMesh);
    },
    setView(presetName) {
      const p = presets[presetName] || presets.hero;
      targetCamPos = p[0].clone();
      targetLook = p[1].clone();
      targetTurntableY = Math.round(turntable.rotation.y / (Math.PI * 2)) * Math.PI * 2;
      spinPaused = true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeScene(scene, renderer, controls, ro, envTex);
    },
  };
  return activeController;
}

window.PDR3D = {
  CAR_SKINS,
  GARAGE_FINISHES,
  mountMap3D,
  mountCity3D,
  mountGarage3D,
  disposeActive3D,
  setTheme3D,
};
