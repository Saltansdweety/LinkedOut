import * as THREE from 'three';
import { ASSETS, GAME_CONFIG } from './settings.js';

const faceTextureCache = new Map();
let sharedShadowTex = null;

/**
 * Exact crop windows (normalized 0..1) for each user-supplied character JPEG
 * so the real face portrait maps cleanly onto the front of each 3D sculpted head.
 */
const CHARACTER_SPECS = {
  luke: {
    image: ASSETS.luke.image,
    faceCrop: { x: 0.43, y: 0.088, w: 0.145, h: 0.085 },
    skinColor: 0xd6b097,
    beanieColor: 0x3b4d34, // olive green beanie
    beaniePins: [0xd97706, 0x94a3b8, 0x7c3aed],
    hairColor: 0x2b221e,
    hasPurpleHair: false,
    headphoneColor: 0x181b20,
    headphoneGlow: 0x38bdf8, // glowing cyan LED ring
    jacketColor: 0x1e3a5f, // deep navy puffer
    yokeColor: 0x181a20, // black shoulder yoke
    hoodieColor: 0x8b9099, // grey pullover hoodie
    pantsColor: 0x2f3338, // charcoal cargo pants
    shoeColor: 0x2a2d32,
    laceColor: 0xf97316, // signature orange laces!
    soleColor: 0xe5e7eb,
    gloveColor: 0x2b2e33,
    bagColor: 0x373c32,
    bagStyle: 'satchel',
    hasLanyard: true,
    hasKeys: true,
    hasScannerPhone: true,
    hasWalkie: false,
    hasBoomMic: false,
    paintSplatter: false,
    pantStraps: true,
  },
  rapper: {
    image: ASSETS.musicians.rapper.image,
    faceCrop: { x: 0.435, y: 0.082, w: 0.135, h: 0.082 },
    skinColor: 0xcaa085,
    beanieColor: 0x1f2b3a, // dark navy beanie
    beaniePins: [],
    hairColor: 0x261f1b,
    hasPurpleHair: false,
    headphoneColor: 0x3e4738, // olive headset
    headphoneGlow: null,
    jacketColor: 0x8b2d2d, // crimson/maroon puffer
    yokeColor: 0x26262a,
    hoodieColor: 0x2d2e32,
    pantsColor: 0x6b6a66, // warm grey cargo pants
    shoeColor: 0x383a3e,
    laceColor: 0xdc2626, // red lace accent
    soleColor: 0x4b4e54,
    gloveColor: 0x3a4033,
    bagColor: 0x4b533b,
    bagStyle: 'chestFanny',
    hasLanyard: false,
    hasKeys: false,
    hasScannerPhone: false,
    hasWalkie: true,
    hasBoomMic: true,
    paintSplatter: false,
    pantStraps: false,
  },
  producer: {
    image: ASSETS.musicians.producer.image,
    faceCrop: { x: 0.43, y: 0.088, w: 0.145, h: 0.088 },
    skinColor: 0xd6b29a,
    beanieColor: 0xc29224, // mustard beanie
    beaniePins: [],
    hairColor: 0x291e1a,
    hasPurpleHair: false,
    headphoneColor: 0x1f6e73, // teal headphones
    headphoneGlow: null,
    jacketColor: 0xb84724, // burnt orange puffer
    yokeColor: 0x1b1d22,
    hoodieColor: 0x1a1c20,
    pantsColor: 0x3d4a35, // olive cargo joggers
    shoeColor: 0x26292e,
    laceColor: 0xeab308, // yellow laces
    soleColor: 0x3f434a,
    gloveColor: 0x444b38,
    bagColor: 0x242628,
    bagStyle: 'chestHarness',
    hasLanyard: false,
    hasKeys: true,
    hasScannerPhone: false,
    hasWalkie: true,
    hasBoomMic: false,
    paintSplatter: false,
    pantStraps: false,
  },
  lovebirds: {
    image: ASSETS.musicians.lovebirds.image,
    faceCrop: { x: 0.435, y: 0.098, w: 0.14, h: 0.082 },
    skinColor: 0xdebca4,
    beanieColor: 0x303338, // dark grey beanie
    beaniePins: [0x60a5fa, 0xc084fc, 0xfbbf24],
    hairColor: 0x7e3fa8, // signature purple hair!
    hasPurpleHair: true,
    headphoneColor: 0xdce1e8, // sleek white headphones
    headphoneGlow: 0xd2bbff,
    jacketColor: 0xa281b8, // lavender puffer
    yokeColor: 0x5c3663, // plum shoulder yoke
    hoodieColor: 0xc2beb6, // cream hoodie
    pantsColor: 0x334e6f, // blue denim cargo jeans
    shoeColor: 0x5b3782, // purple skate sneakers
    laceColor: 0xf1f5f9,
    soleColor: 0xf1f5f9,
    gloveColor: 0x34363b,
    bagColor: 0x3a3736,
    bagStyle: 'satchel',
    hasLanyard: true,
    hasKeys: true,
    hasScannerPhone: false,
    hasWalkie: false,
    hasBoomMic: false,
    paintSplatter: true,
    pantStraps: false,
  },
  mate: {
    image: ASSETS.musicians.mate.image,
    faceCrop: { x: 0.432, y: 0.085, w: 0.14, h: 0.082 },
    skinColor: 0xd8b198,
    beanieColor: 0x591f2d, // maroon beanie
    beaniePins: [0xeab308, 0x38bdf8, 0xf8fafc],
    hairColor: 0x2e231d,
    hasPurpleHair: false,
    headphoneColor: 0x1c1d21, // black + gold headphones
    headphoneGlow: 0xfacc15,
    jacketColor: 0xc9961d, // mustard/gold puffer
    yokeColor: 0x1c1f24,
    hoodieColor: 0x1f2d45, // navy hoodie
    pantsColor: 0x31343a,
    shoeColor: 0x1f2126,
    laceColor: 0xe5e7eb,
    soleColor: 0x9c7244, // gum sole!
    gloveColor: 0x26282e,
    bagColor: 0x333730,
    bagStyle: 'satchel',
    hasLanyard: false,
    hasKeys: true,
    hasScannerPhone: false,
    hasWalkie: false,
    hasBoomMic: false,
    paintSplatter: false,
    pantStraps: true,
  },
};

function getContactShadowTex() {
  if (sharedShadowTex) return sharedShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  sharedShadowTex = new THREE.CanvasTexture(c);
  return sharedShadowTex;
}

/**
 * Crops the REAL face from the user's attached character photo and paints it
 * onto a soft-blended CanvasTexture so every character genuinely uses their
 * actual uploaded photo mapped onto their sculpted 3D head.
 */
function loadFaceTexture(spec, renderer) {
  if (faceTextureCache.has(spec.image)) return faceTextureCache.get(spec.image);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Seed with matching skin tone while photo loads
  const skinHex = `#${spec.skinColor.toString(16).padStart(6, '0')}`;
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (renderer) tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const sx = spec.faceCrop.x * img.width;
    const sy = spec.faceCrop.y * img.height;
    const sw = spec.faceCrop.w * img.width;
    const sh = spec.faceCrop.h * img.height;

    ctx.fillStyle = skinHex;
    ctx.fillRect(0, 0, 256, 256);

    // Draw face portrait centered with slight zoom for crisp facial readability
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(128, 134, 118, 124, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 256);
    ctx.restore();

    // Soft feathered skin border around cheeks/chin so seam blends into 3D head
    const vignette = ctx.createRadialGradient(128, 132, 72, 128, 132, 132);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(0.75, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, skinHex);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 256, 256);

    tex.needsUpdate = true;
  };
  img.src = spec.image;

  faceTextureCache.set(spec.image, tex);
  return tex;
}

/**
 * Generates subtle quilted puffer-jacket baffle normal/shading CanvasTexture
 * so every jacket reads like real padded nylon streetwear up close.
 */
function createPufferTexture(hexColor, paintSplatter = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const base = `#${hexColor.toString(16).padStart(6, '0')}`;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);

  // 4 quilted horizontal puffer baffles with soft gradient volume
  const bands = 4;
  const bh = 256 / bands;
  for (let i = 0; i < bands; i++) {
    const y0 = i * bh;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + bh);
    g.addColorStop(0, 'rgba(0,0,0,0.28)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.12)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.03)');
    g.addColorStop(0.88, 'rgba(0,0,0,0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, 256, bh);
  }

  // Subtle woven ripstop grain
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  if (paintSplatter) {
    const colors = ['#f472b6', '#38bdf8', '#facc15', '#4ade80', '#fb923c'];
    for (let i = 0; i < 28; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(Math.random() * 256, 175 + Math.random() * 80, 1.8 + Math.random() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates floating nameplate sprite cleanly above characters.
 */
export function createLabelSprite(title, subtitle, accentHex = '#d2bbff') {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 384, 96);
  ctx.fillStyle = 'rgba(21, 18, 27, 0.9)';
  roundRect(ctx, 16, 12, 352, 72, 16);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  roundRect(ctx, 16, 12, 352, 72, 16);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8dfee';
  ctx.font = '700 26px "Instrument Sans", sans-serif';
  ctx.fillText(title, 192, 44);

  ctx.fillStyle = accentHex;
  ctx.font = '600 17px "Source Code Pro", monospace';
  ctx.fillText(subtitle, 192, 70);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true })
  );
  sprite.scale.set(2.3, 0.57, 1);
  return sprite;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Constructs a rich, articulated 3D character rig matching every clothing detail
 * of the user's attached photos + real cropped photo mapped onto the 3D head.
 * Joint hierarchy supports authentic knee/elbow bending, pelvis bounce, hip/shoulder
 * counter-rotation, jump tuck, and breathing idle animations.
 */
function createArticulatedCharacter(charId, renderer) {
  const spec = CHARACTER_SPECS[charId] || CHARACTER_SPECS.luke;
  const root = new THREE.Group();

  // Soft contact shadow disc on ground
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTex(),
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Materials (varied roughness >= 0.25 across adjacent fabrics/metals/soles)
  const pufferTex = createPufferTexture(spec.jacketColor, spec.paintSplatter);
  const jacketMat = new THREE.MeshStandardMaterial({
    map: pufferTex,
    roughness: 0.48,
    metalness: 0.08,
  });
  const yokeMat = new THREE.MeshStandardMaterial({
    color: spec.yokeColor,
    roughness: 0.74,
    metalness: 0.05,
  });
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: spec.hoodieColor,
    roughness: 0.92,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: spec.pantsColor,
    roughness: 0.86,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: spec.shoeColor,
    roughness: 0.62,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: spec.soleColor,
    roughness: 0.75,
  });
  const laceMat = new THREE.MeshStandardMaterial({
    color: spec.laceColor,
    roughness: 0.65,
  });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: spec.gloveColor,
    roughness: 0.82,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: spec.skinColor,
    roughness: 0.58,
  });
  const beanieMat = new THREE.MeshStandardMaterial({
    color: spec.beanieColor,
    roughness: 0.95,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.9,
  });
  const bagMat = new THREE.MeshStandardMaterial({
    color: spec.bagColor,
    roughness: 0.8,
  });
  const headphoneMat = new THREE.MeshStandardMaterial({
    color: spec.headphoneColor,
    roughness: 0.28,
    metalness: 0.45,
  });

  // Hip / Pelvis Pivot (y = 0.96 above ground)
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.96;
  root.add(pelvis);

  const hipBlock = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.34), pantsMat);
  hipBlock.position.y = -0.02;
  hipBlock.castShadow = true;
  pelvis.add(hipBlock);

  // Hip carabiner + keys detail
  if (spec.hasKeys) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 12), metalMat);
    ring.position.set(0.24, -0.08, 0.19);
    pelvis.add(ring);
    const key1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.015), metalMat);
    key1.position.set(0.24, -0.17, 0.19);
    key1.rotation.z = 0.15;
    pelvis.add(key1);
    const key2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.015), metalMat);
    key2.position.set(0.26, -0.16, 0.2);
    key2.rotation.z = -0.18;
    pelvis.add(key2);
  }

  // Helper to build articulated leg with thigh, knee, cargo pocket, shin, ankle & sneaker
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.17, -0.1, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.44, 0.27), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    // Signature cargo pocket + optional tactical strap
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.19), pantsMat);
    pocket.position.set(side * 0.14, -0.24, 0.02);
    hip.add(pocket);

    if (spec.pantStraps) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.045, 0.29), yokeMat);
      strap.position.y = -0.3;
      hip.add(strap);
    }

    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.4, 0.25), pantsMat);
    shin.position.y = -0.19;
    shin.castShadow = true;
    knee.add(shin);

    // Articulated sneaker pivoted at ankle
    const ankle = new THREE.Group();
    ankle.position.set(0, -0.4, 0);
    knee.add(ankle);

    const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.38), shoeMat);
    shoeBody.position.set(0, 0.03, 0.06);
    shoeBody.castShadow = true;
    ankle.add(shoeBody);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.055, 0.4), soleMat);
    sole.position.set(0, -0.025, 0.06);
    ankle.add(sole);

    // Bright signature shoelaces on top of shoe!
    const laces = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.16), laceMat);
    laces.position.set(0, 0.1, 0.07);
    ankle.add(laces);

    return { hip, knee, ankle };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Spine & Upper Torso
  const spine = new THREE.Group();
  spine.position.y = 0.1;
  pelvis.add(spine);

  // Quilted Puffer Torso
  const torsoMain = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.42), jacketMat);
  torsoMain.position.y = 0.34;
  torsoMain.castShadow = true;
  spine.add(torsoMain);

  // Puffer shoulder yoke
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.22, 0.45), yokeMat);
  yoke.position.y = 0.59;
  yoke.castShadow = true;
  spine.add(yoke);

  // Pullover hoodie visible inside open front collar
  const hoodieFront = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.44), hoodieMat);
  hoodieFront.position.set(0, 0.37, 0.015);
  spine.add(hoodieFront);

  // Bunched hood resting at back of neck
  const hoodBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.2), hoodieMat);
  hoodBack.position.set(0, 0.68, -0.2);
  spine.add(hoodBack);

  // Backpack straps & front buckles
  [-0.2, 0.2].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.52, 0.465), yokeMat);
    strap.position.set(sx, 0.44, 0);
    spine.add(strap);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.06, 0.03), metalMat);
    buckle.position.set(sx, 0.49, 0.235);
    spine.add(buckle);
  });

  // Lanyard + tiny ID badge (Luke & Lovebirds)
  if (spec.hasLanyard) {
    const lLeft = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.02), yokeMat);
    lLeft.position.set(-0.07, 0.52, 0.235);
    lLeft.rotation.z = -0.22;
    spine.add(lLeft);
    const lRight = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.02), yokeMat);
    lRight.position.set(0.07, 0.52, 0.235);
    lRight.rotation.z = 0.22;
    spine.add(lRight);
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.14, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
    );
    badge.position.set(0, 0.35, 0.245);
    spine.add(badge);
    const badgeHeader = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.035, 0.025),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    badgeHeader.position.set(0, 0.4, 0.248);
    spine.add(badgeHeader);
  }

  // Signature Crossbody Bag / Chest Rig
  if (spec.bagStyle === 'satchel') {
    const crossStrap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.47), bagMat);
    crossStrap.position.set(0.03, 0.34, 0.01);
    crossStrap.rotation.z = -0.68;
    spine.add(crossStrap);

    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.12), bagMat);
    bag.position.set(-0.24, 0.16, 0.25);
    bag.castShadow = true;
    spine.add(bag);

    // Paint splatter or cassette patch accent
    const patch = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, 0.02),
      new THREE.MeshBasicMaterial({ color: spec.paintSplatter ? 0xf472b6 : 0xf59e0b })
    );
    patch.position.set(-0.24, 0.16, 0.315);
    spine.add(patch);
  } else if (spec.bagStyle === 'chestFanny') {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.12), bagMat);
    pack.position.set(0, 0.34, 0.24);
    pack.rotation.z = -0.3;
    spine.add(pack);
  } else if (spec.bagStyle === 'chestHarness') {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.08), bagMat);
    pouch.position.set(0, 0.36, 0.24);
    spine.add(pouch);
  }

  // Walkie-talkie on hip/waist (Rapper & Producer)
  if (spec.hasWalkie) {
    const radio = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.07), yokeMat);
    radio.position.set(0.34, 0.04, 0.18);
    spine.add(radio);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.18, 6), yokeMat);
    ant.position.set(0.37, 0.23, 0.18);
    spine.add(ant);
  }

  // Backpack on back
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.2), yokeMat);
  backpack.position.set(0, 0.38, -0.29);
  backpack.castShadow = true;
  spine.add(backpack);

  // Arms (shoulder -> upper arm -> elbow -> forearm -> glove/prop)
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.44, 0.57, 0);
    spine.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.24), jacketMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.32, 0);
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.31, 0.22), jacketMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.14), gloveMat);
    hand.position.y = -0.32;
    elbow.add(hand);

    // Luke's glowing cyan audio-scanner phone!
    if (side === -1 && spec.hasScannerPhone) {
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.21, 0.03),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.8 })
      );
      phone.position.set(0, -0.36, 0.1);
      phone.rotation.x = -0.5;
      elbow.add(phone);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.1, 0.16),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      screen.position.set(0, -0.355, 0.118);
      screen.rotation.x = -0.5;
      elbow.add(screen);
    }

    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Neck & Head Pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0.02);
  spine.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 12), skinMat);
  neck.position.y = 0.04;
  headPivot.add(neck);

  // 3D Head core + REAL PHOTO FACE TEXTURE on front face!
  const faceTex = loadFaceTexture(spec, renderer);
  const headGeo = new THREE.BoxGeometry(0.38, 0.41, 0.36);
  const headSideMat = new THREE.MeshStandardMaterial({ color: spec.skinColor, roughness: 0.6 });
  const headBackMat = new THREE.MeshStandardMaterial({ color: spec.hairColor, roughness: 0.85 });
  const faceFrontMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.55,
    metalness: 0.02,
  });
  const headMesh = new THREE.Mesh(headGeo, [
    headSideMat, // +x
    headSideMat, // -x
    headBackMat, // +y
    headSideMat, // -y
    faceFrontMat, // +z FRONT — REAL UPLOADED PHOTO!
    headBackMat, // -z
  ]);
  headMesh.position.y = 0.25;
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Lovebirds' signature purple hair strands peeking below beanie
  if (spec.hasPurpleHair) {
    const hairMat = new THREE.MeshStandardMaterial({ color: spec.hairColor, roughness: 0.75 });
    [-0.18, 0.18].forEach((hx) => {
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.18), hairMat);
      lock.position.set(hx, 0.16, -0.02);
      headPivot.add(lock);
    });
  }

  // Knit Beanie + Cuff + Enamel Pins
  const beanieDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    beanieMat
  );
  beanieDome.position.set(0, 0.37, -0.01);
  beanieDome.scale.set(1.04, 1.0, 1.02);
  headPivot.add(beanieDome);

  const beanieCuff = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.43), beanieMat);
  beanieCuff.position.set(0, 0.39, 0);
  headPivot.add(beanieCuff);

  spec.beaniePins.forEach((pinColor, i) => {
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.016, 10),
      new THREE.MeshStandardMaterial({ color: pinColor, roughness: 0.2, metalness: 0.85 })
    );
    pin.rotation.x = Math.PI / 2;
    pin.position.set(-0.08 + i * 0.08, 0.4, 0.22);
    headPivot.add(pin);
  });

  // Chunky Studio Over-Ear Headphones + Glowing LED Ring + Optional Boom Mic
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.032, 8, 22, Math.PI), headphoneMat);
  band.position.set(0, 0.32, 0);
  headPivot.add(band);

  [-0.24, 0.24].forEach((ex) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.09, 16), headphoneMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(ex, 0.27, 0);
    headPivot.add(cup);

    if (spec.headphoneGlow) {
      const led = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.012, 6, 16),
        new THREE.MeshBasicMaterial({ color: spec.headphoneGlow })
      );
      led.rotation.y = Math.PI / 2;
      led.position.set(ex + (ex > 0 ? 0.048 : -0.048), 0.27, 0);
      headPivot.add(led);
    }
  });

  if (spec.hasBoomMic) {
    const micArm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.22), headphoneMat);
    micArm.position.set(0.22, 0.16, 0.13);
    headPivot.add(micArm);
    const micTip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), yokeMat);
    micTip.position.set(0.16, 0.15, 0.24);
    headPivot.add(micTip);
  }

  return {
    root,
    shadow,
    pelvis,
    spine,
    headPivot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    gaitPhase: Math.random() * Math.PI * 2,
    idlePhase: Math.random() * Math.PI * 2,
    holdingScanner: spec.hasScannerPhone,
  };
}

/**
 * Animates ANY articulated character rig with lifelike biped walking physics:
 * hip/knee/ankle gait phases, pelvic double-bounce, counter-rotating spine,
 * natural elbow flex, jump knee-tuck, landing compression, and breathing idle.
 */
export function animateBipedRig(rig, speedRatio, grounded, dt, elapsed) {
  const moving = speedRatio > 0.06;

  if (!grounded) {
    // Airborne dynamic pose: knees tuck, arms lift for balance
    rig.leftLeg.hip.rotation.x = THREE.MathUtils.damp(rig.leftLeg.hip.rotation.x, -0.52, 10, dt);
    rig.leftLeg.knee.rotation.x = THREE.MathUtils.damp(rig.leftLeg.knee.rotation.x, 0.85, 10, dt);
    rig.leftLeg.ankle.rotation.x = THREE.MathUtils.damp(rig.leftLeg.ankle.rotation.x, 0.25, 10, dt);

    rig.rightLeg.hip.rotation.x = THREE.MathUtils.damp(rig.rightLeg.hip.rotation.x, -0.25, 10, dt);
    rig.rightLeg.knee.rotation.x = THREE.MathUtils.damp(rig.rightLeg.knee.rotation.x, 0.65, 10, dt);
    rig.rightLeg.ankle.rotation.x = THREE.MathUtils.damp(rig.rightLeg.ankle.rotation.x, 0.2, 10, dt);

    rig.leftArm.shoulder.rotation.x = THREE.MathUtils.damp(rig.leftArm.shoulder.rotation.x, -0.55, 8, dt);
    rig.rightArm.shoulder.rotation.x = THREE.MathUtils.damp(rig.rightArm.shoulder.rotation.x, -0.45, 8, dt);
    rig.spine.rotation.x = THREE.MathUtils.damp(rig.spine.rotation.x, 0.16, 8, dt);
    return;
  }

  if (moving) {
    const strideFreq = 7.2 + speedRatio * 5.8;
    rig.gaitPhase += dt * strideFreq;
    const p = rig.gaitPhase;
    const amp = Math.min(1.0, 0.35 + speedRatio * 0.7);

    // Legs: opposite-phase hip swing + natural backward knee flexion on swing phase
    const lSwing = Math.sin(p);
    const rSwing = Math.sin(p + Math.PI);

    rig.leftLeg.hip.rotation.x = lSwing * 0.62 * amp;
    rig.rightLeg.hip.rotation.x = rSwing * 0.62 * amp;

    // Knees bend backward (positive X rotation) during swing forward
    const lKnee = Math.max(0.05, Math.sin(p + Math.PI * 0.38)) * 0.92 * amp;
    const rKnee = Math.max(0.05, Math.sin(p + Math.PI * 1.38)) * 0.92 * amp;
    rig.leftLeg.knee.rotation.x = lKnee;
    rig.rightLeg.knee.rotation.x = rKnee;

    // Ankle pitch compensates heel-strike / toe-off
    rig.leftLeg.ankle.rotation.x = -lKnee * 0.35 - lSwing * 0.18 * amp;
    rig.rightLeg.ankle.rotation.x = -rKnee * 0.35 - rSwing * 0.18 * amp;

    // Pelvis vertical bounce (twice per full cycle) + subtle hip sway
    rig.pelvis.position.y = 0.94 + Math.abs(Math.sin(p)) * 0.085 * amp;
    rig.pelvis.rotation.y = Math.sin(p) * 0.11 * amp;
    rig.pelvis.rotation.z = Math.cos(p) * 0.04 * amp;

    // Spine counter-rotates against hips + forward athletic sprint lean!
    rig.spine.rotation.y = -Math.sin(p) * 0.14 * amp;
    rig.spine.rotation.x = 0.06 + speedRatio * 0.2;

    // Arms swing opposite to legs with natural bent elbows
    rig.rightArm.shoulder.rotation.x = lSwing * 0.56 * amp;
    rig.rightArm.elbow.rotation.x = -0.35 - Math.max(0, -lSwing) * 0.55 * amp;

    if (rig.holdingScanner) {
      // Luke keeps scanner slightly forward/ready while jogging
      rig.leftArm.shoulder.rotation.x = -0.38 + rSwing * 0.22 * amp;
      rig.leftArm.elbow.rotation.x = -0.78;
    } else {
      rig.leftArm.shoulder.rotation.x = rSwing * 0.56 * amp;
      rig.leftArm.elbow.rotation.x = -0.35 - Math.max(0, -rSwing) * 0.55 * amp;
    }

    // Head stabilizes forward against torso twist
    rig.headPivot.rotation.y = Math.sin(p) * 0.05 * amp;
    rig.headPivot.rotation.x = -rig.spine.rotation.x * 0.55;
  } else {
    // Relaxed breathing & subtle head look-around idle
    rig.idlePhase += dt * 1.9;
    const breath = Math.sin(rig.idlePhase);

    rig.pelvis.position.y = THREE.MathUtils.damp(rig.pelvis.position.y, 0.95 + breath * 0.015, 8, dt);
    rig.pelvis.rotation.y = THREE.MathUtils.damp(rig.pelvis.rotation.y, 0, 8, dt);
    rig.pelvis.rotation.z = THREE.MathUtils.damp(rig.pelvis.rotation.z, 0, 8, dt);

    rig.spine.rotation.x = THREE.MathUtils.damp(rig.spine.rotation.x, 0.015 + breath * 0.018, 8, dt);
    rig.spine.rotation.y = THREE.MathUtils.damp(rig.spine.rotation.y, 0, 8, dt);

    [rig.leftLeg, rig.rightLeg].forEach((leg) => {
      leg.hip.rotation.x = THREE.MathUtils.damp(leg.hip.rotation.x, 0, 10, dt);
      leg.knee.rotation.x = THREE.MathUtils.damp(leg.knee.rotation.x, 0.04, 10, dt);
      leg.ankle.rotation.x = THREE.MathUtils.damp(leg.ankle.rotation.x, -0.02, 10, dt);
    });

    rig.rightArm.shoulder.rotation.x = THREE.MathUtils.damp(rig.rightArm.shoulder.rotation.x, 0.04, 8, dt);
    rig.rightArm.elbow.rotation.x = THREE.MathUtils.damp(rig.rightArm.elbow.rotation.x, -0.18, 8, dt);

    if (rig.holdingScanner) {
      rig.leftArm.shoulder.rotation.x = THREE.MathUtils.damp(rig.leftArm.shoulder.rotation.x, -0.45, 8, dt);
      rig.leftArm.elbow.rotation.x = THREE.MathUtils.damp(rig.leftArm.elbow.rotation.x, -0.85, 8, dt);
    } else {
      rig.leftArm.shoulder.rotation.x = THREE.MathUtils.damp(rig.leftArm.shoulder.rotation.x, 0.04, 8, dt);
      rig.leftArm.elbow.rotation.x = THREE.MathUtils.damp(rig.leftArm.elbow.rotation.x, -0.18, 8, dt);
    }

    rig.headPivot.rotation.y = Math.sin(elapsed * 0.7 + rig.idlePhase) * 0.14;
    rig.headPivot.rotation.x = THREE.MathUtils.damp(rig.headPivot.rotation.x, 0, 6, dt);
  }
}

/**
 * Builds Luke (playable protagonist) with full 3D outfit + real uploaded face photo.
 */
export function createLukePlayer(renderer) {
  const rig = createArticulatedCharacter('luke', renderer);
  const group = rig.root;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.84, 36),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const label = createLabelSprite('LUKE', 'FOUNDER · SCANNER', '#38bdf8');
  label.position.y = 2.65;
  label.scale.set(1.75, 0.44, 1);
  group.add(label);

  return {
    group,
    rig,
    shadow: rig.shadow,
    ring,
    position: group.position,
    velocity: new THREE.Vector3(),
    yaw: Math.PI, // face toward camera on spawn / away when moving north (-Z)
    targetYaw: Math.PI,
    grounded: true,
    bumpCooldown: 0,
    sprinting: false,
    escorts: [],
    stepDustTimer: 0,
    reset(spawnX = 0, spawnZ = 13) {
      group.position.set(spawnX, 0, spawnZ);
      this.velocity.set(0, 0, 0);
      this.grounded = true;
      this.yaw = Math.PI;
      this.targetYaw = Math.PI;
      rig.root.rotation.y = Math.PI;
      this.bumpCooldown = 0;
      this.escorts = [];
    },
  };
}

/**
 * Shortest-angle smooth yaw interpolation for crisp, weighted turning.
 */
function dampAngle(current, target, lambda, dt) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

/**
 * Realistic movement physics: inertia/acceleration, turn banking, jump over
 * construction barriers, stand-on-top collision, and dust puff callbacks.
 */
export function updateLuke(player, input, obstacles, dt, halfSize, elapsed, cameraYawOffset = 0, onDust = null) {
  player.bumpCooldown = Math.max(0, player.bumpCooldown - dt);

  let rawX = 0;
  let rawZ = 0;
  if (input.left) rawX -= 1;
  if (input.right) rawX += 1;
  if (input.up) rawZ -= 1;
  if (input.down) rawZ += 1;

  // Align WASD directions with the active camera orbit angle
  const sinC = Math.sin(cameraYawOffset);
  const cosC = Math.cos(cameraYawOffset);
  const moveX = rawX * cosC + rawZ * sinC;
  const moveZ = -rawX * sinC + rawZ * cosC;

  const moving = Math.hypot(moveX, moveZ) > 0.01;
  player.sprinting = moving && input.sprint;
  const targetSpeed = player.sprinting ? GAME_CONFIG.sprintSpeed : GAME_CONFIG.walkSpeed;

  if (moving) {
    const len = Math.hypot(moveX, moveZ);
    const nx = moveX / len;
    const nz = moveZ / len;
    // Slightly looser acceleration on dusty ground for weighted realism
    const accel = player.grounded ? 11.5 : 4.8;
    player.velocity.x = THREE.MathUtils.damp(player.velocity.x, nx * targetSpeed, accel, dt);
    player.velocity.z = THREE.MathUtils.damp(player.velocity.z, nz * targetSpeed, accel, dt);
    player.targetYaw = Math.atan2(nx, nz);
  } else {
    const decel = player.grounded ? 10.5 : 2.5;
    player.velocity.x = THREE.MathUtils.damp(player.velocity.x, 0, decel, dt);
    player.velocity.z = THREE.MathUtils.damp(player.velocity.z, 0, decel, dt);
  }

  // Smoothly turn body toward movement direction + slight turn bank
  const prevYaw = player.yaw;
  player.yaw = dampAngle(player.yaw, player.targetYaw, 11, dt);
  player.rig.root.rotation.y = player.yaw;

  const horizSpeed = Math.hypot(player.velocity.x, player.velocity.z);
  const speedRatio = Math.min(1, horizSpeed / GAME_CONFIG.sprintSpeed);

  // Subtle lean into turns
  let turnRate = (player.yaw - prevYaw) / Math.max(dt, 0.001);
  turnRate = THREE.MathUtils.clamp(turnRate, -6, 6);
  player.rig.spine.rotation.z = THREE.MathUtils.damp(
    player.rig.spine.rotation.z,
    -turnRate * 0.04 * speedRatio,
    10,
    dt
  );

  // Horizontal integration & jumpable obstacle collisions
  const nextX = THREE.MathUtils.clamp(
    player.position.x + player.velocity.x * dt,
    -halfSize + 1.0,
    halfSize - 1.0
  );
  const nextZ = THREE.MathUtils.clamp(
    player.position.z + player.velocity.z * dt,
    -halfSize + 1.0,
    halfSize - 1.0
  );

  let resolvedX = nextX;
  let resolvedZ = nextZ;
  let floorY = 0;

  for (const obs of obstacles) {
    const pad = GAME_CONFIG.playerRadius;
    const minX = obs.x - obs.w / 2 - pad;
    const maxX = obs.x + obs.w / 2 + pad;
    const minZ = obs.z - obs.d / 2 - pad;
    const maxZ = obs.z + obs.d / 2 + pad;

    const insideXZ = resolvedX > minX && resolvedX < maxX && resolvedZ > minZ && resolvedZ < maxZ;
    if (!insideXZ) continue;

    if (player.position.y >= obs.h - 0.36 && player.velocity.y <= 0.6) {
      floorY = Math.max(floorY, obs.h);
      continue;
    }
    if (player.position.y >= obs.h - 0.22) continue;

    const pushL = Math.abs(resolvedX - minX);
    const pushR = Math.abs(maxX - resolvedX);
    const pushT = Math.abs(resolvedZ - minZ);
    const pushB = Math.abs(maxZ - resolvedZ);
    const m = Math.min(pushL, pushR, pushT, pushB);

    if (m === pushL) resolvedX = minX;
    else if (m === pushR) resolvedX = maxX;
    else if (m === pushT) resolvedZ = minZ;
    else resolvedZ = maxZ;
  }

  player.position.x = resolvedX;
  player.position.z = resolvedZ;

  // Jump impulse + takeoff dust
  let jumped = false;
  if (input.jumpPressed && player.grounded) {
    player.velocity.y = GAME_CONFIG.jumpVelocity;
    player.grounded = false;
    jumped = true;
    if (onDust) onDust(player.position.x, player.position.y, player.position.z, 6);
  }
  input.jumpPressed = false;

  // Gravity & landing impact
  player.velocity.y -= GAME_CONFIG.gravity * dt;
  player.position.y += player.velocity.y * dt;

  if (player.position.y <= floorY) {
    if (!player.grounded && player.velocity.y < -5.5) {
      player.rig.pelvis.position.y = 0.72; // physical landing crouch!
      if (onDust) onDust(player.position.x, floorY, player.position.z, 8);
    }
    player.position.y = floorY;
    player.velocity.y = 0;
    player.grounded = true;
  } else {
    player.grounded = false;
  }

  // Contact shadow remains anchored on underlying ground/obstacle
  const heightAboveGround = player.position.y;
  player.shadow.position.y = -heightAboveGround + 0.025;
  player.shadow.scale.setScalar(Math.max(0.42, 1 - heightAboveGround * 0.14));
  player.ring.position.y = -heightAboveGround + 0.04;

  // Footstep dust puffs while sprinting
  if (player.grounded && player.sprinting && horizSpeed > 5.5) {
    player.stepDustTimer -= dt;
    if (player.stepDustTimer <= 0) {
      player.stepDustTimer = 0.18;
      if (onDust) onDust(player.position.x, player.position.y, player.position.z, 2);
    }
  }

  // Drive full articulated biped gait animation
  animateBipedRig(player.rig, speedRatio, player.grounded, dt, elapsed);

  return { jumped };
}

/**
 * Spawns one of the 4 real musician NPCs using their photo-accurate 3D rig
 * with full articulated walking physics & real voice clip metadata.
 */
export function createMusicianNPC(config, x, z, renderer, instanceKey) {
  const rig = createArticulatedCharacter(config.id, renderer);
  const group = rig.root;
  group.position.set(x, 0, z);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 0.88, 36),
    new THREE.MeshBasicMaterial({
      color: config.ringColor,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 1.1, 7.5, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: config.ringColor,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beacon.position.y = 3.75;
  group.add(beacon);

  const hex = `#${config.ringColor.toString(16).padStart(6, '0')}`;
  const label = createLabelSprite(config.name.toUpperCase(), config.subGenre.toUpperCase(), hex);
  label.position.y = 2.7;
  group.add(label);

  return {
    key: instanceKey,
    id: config.id,
    config,
    rig,
    group,
    ring,
    beacon,
    homeX: x,
    homeZ: z,
    state: 'idle', // 'idle' | 'following' | 'snagged' | 'paired'
    snaggedBy: null,
    revealed: false,
    yaw: Math.random() * Math.PI * 2,
    speed: 0,
  };
}
