import * as THREE from 'three';
import { ASSETS } from './settings.js';
import { createLabelSprite, createMusicianNPC } from './player.js';
import { createRivalScout } from './enemies.js';

/**
 * Playable levels:
 * - Level 1: Tbilisi — Abandoned Construction Zone (First 100 Users)
 * - Level Gate: 3D Investor Pitch Meeting Room ($25,000 Seed Round)
 * - Level 2: London — Camden Abandoned Rail Yard
 * - Level 3: Atlanta — Midnight Warehouse Lot
 */
export const CITY_LEVELS = [
  {
    id: 'tbilisi',
    name: 'Tbilisi',
    subtitle: 'Abandoned Construction Site · First 100 Users',
    isConstructionZone: true,
    skyColor: 0x1e1a28,
    fogColor: 0x221d2d,
    fogNear: 26,
    fogFar: 94,
    groundColor: 0x3b3837,
    stripeColor: 0x524c48,
    lampColor: 0xffb35c,
    keyColor: 0xffd7a8,
    hemiSky: 0x7b7899,
    hemiGround: 0x26201b,
    targetUsers: 100,
    pairsRequired: 2,
    rivalCount: 1,
    rivalSpeed: 4.5,
    obstacles: [
      { x: -1.8, z: 4.2, w: 4.6, d: 1.0, h: 1.25, style: 'jersey' },
      { x: 4.5, z: 4.2, w: 4.6, d: 1.0, h: 1.25, style: 'jersey' },
      { x: -8.5, z: -2.5, w: 3.2, d: 2.2, h: 1.4, style: 'pallets' },
      { x: 8.5, z: -3.2, w: 4.2, d: 2.0, h: 1.38, style: 'pipes' },
      { x: -1.0, z: -7.5, w: 4.6, d: 2.4, h: 1.5, style: 'dumpster' },
      { x: -14.5, z: 6.5, w: 2.8, d: 2.2, h: 1.3, style: 'pallets' },
      { x: 14.5, z: -9.0, w: 3.2, d: 2.0, h: 1.25, style: 'jersey' },
    ],
  },
  {
    id: 'london',
    name: 'London',
    subtitle: 'Camden Rail Yard · 250 Users',
    isConstructionZone: false,
    skyColor: 0x121928,
    fogColor: 0x121928,
    fogNear: 24,
    fogFar: 86,
    groundColor: 0x232a36,
    stripeColor: 0x333e52,
    lampColor: 0x93c5fd,
    keyColor: 0xdbeafe,
    hemiSky: 0x64748b,
    hemiGround: 0x0f172a,
    targetUsers: 250,
    pairsRequired: 2,
    rivalCount: 2,
    rivalSpeed: 5.6,
    obstacles: [
      { x: -5, z: 4, w: 4.4, d: 1.2, h: 1.35, style: 'jersey' },
      { x: 5, z: 4, w: 4.4, d: 1.2, h: 1.35, style: 'jersey' },
      { x: 0, z: -2.5, w: 4.0, d: 2.4, h: 1.55, style: 'dumpster' },
      { x: -9, z: -7, w: 3.2, d: 2.0, h: 1.35, style: 'pallets' },
      { x: 9, z: -7, w: 3.2, d: 2.0, h: 1.35, style: 'pallets' },
    ],
  },
  {
    id: 'atlanta',
    name: 'Atlanta',
    subtitle: 'Midnight Warehouse Lot · 500 Users',
    isConstructionZone: false,
    skyColor: 0x1e1326,
    fogColor: 0x1e1326,
    fogNear: 26,
    fogFar: 88,
    groundColor: 0x291e30,
    stripeColor: 0x3f2e4a,
    lampColor: 0xf472b6,
    keyColor: 0xffd7ba,
    hemiSky: 0xa78bfa,
    hemiGround: 0x1c1221,
    targetUsers: 500,
    pairsRequired: 2,
    rivalCount: 3,
    rivalSpeed: 6.4,
    obstacles: [
      { x: 0, z: 6.5, w: 6.2, d: 1.2, h: 1.45, style: 'jersey' },
      { x: -8, z: 0, w: 2.4, d: 4.8, h: 1.45, style: 'pipes' },
      { x: 8, z: 0, w: 2.4, d: 4.8, h: 1.45, style: 'dumpster' },
      { x: 0, z: -5.5, w: 5.0, d: 1.6, h: 1.55, style: 'jersey' },
    ],
  },
];

/**
 * Generates gritty cracked concrete / gravel construction-site ground texture.
 */
function createConstructionGroundTexture(baseHex, stripeHex, isConstruction, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = `#${baseHex.toString(16).padStart(6, '0')}`;
  ctx.fillRect(0, 0, 1024, 1024);

  // Concrete slab expansion joints
  const tile = 128;
  ctx.strokeStyle = 'rgba(15, 13, 18, 0.48)';
  ctx.lineWidth = 4;
  for (let y = 0; y < 1024; y += tile) {
    for (let x = 0; x < 1024; x += tile) {
      const shade = ((x * 17 + y * 11) % 24) - 12;
      ctx.fillStyle = `rgba(${shade > 0 ? 255 : 0},${shade > 0 ? 245 : 0},${shade > 0 ? 230 : 0},${Math.abs(shade) / 210})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      ctx.strokeRect(x, y, tile, tile);
    }
  }

  // Dusty gravel speckles, oil stains & weathered grit
  if (isConstruction) {
    for (let i = 0; i < 65; i++) {
      const px = Math.random() * 1024;
      const py = Math.random() * 1024;
      const r = 18 + Math.random() * 64;
      const g = ctx.createRadialGradient(px, py, 2, px, py, r);
      g.addColorStop(0, Math.random() > 0.4 ? 'rgba(92, 78, 62, 0.25)' : 'rgba(22, 20, 20, 0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - r, py - r, r * 2, r * 2);
    }

    // Cracked concrete fracture lines
    ctx.strokeStyle = 'rgba(14, 12, 16, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      let cx = Math.random() * 1024;
      let cy = Math.random() * 1024;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (Math.random() - 0.5) * 44;
        cy += (Math.random() - 0.5) * 44;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Subtle faded yellow construction lane marks
    ctx.strokeStyle = 'rgba(245, 180, 50, 0.26)';
    ctx.lineWidth = 8;
    ctx.setLineDash([28, 22]);
    ctx.strokeRect(48, 48, 928, 928);
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = `#${stripeHex.toString(16).padStart(6, '0')}`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);
    }
  }

  // Fine stone aggregate grain
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,245,230,0.045)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  if (renderer) tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

/**
 * Generates diagonal yellow/black or orange/white hazard stripes for barriers.
 */
function createHazardStripeTexture(colorA = '#e58a24', colorB = '#ece8df') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = colorB;
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = colorA;
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 24, 64);
    ctx.lineTo(x + 48, 0);
    ctx.lineTo(x + 24, 0);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Builds the gritty abandoned construction site (Level 1: Tbilisi) and global cities.
 */
export function buildCityLevel(scene, levelConfig, renderer, isSoftwareGl) {
  while (scene.children.length > 0) {
    scene.remove(scene.children[0]);
  }

  scene.background = new THREE.Color(levelConfig.skyColor);
  scene.fog = new THREE.Fog(levelConfig.fogColor, levelConfig.fogNear, levelConfig.fogFar);

  // Warm floodlights vs cool twilight sky fill
  const hemi = new THREE.HemisphereLight(levelConfig.hemiSky, levelConfig.hemiGround, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(levelConfig.keyColor, 1.9);
  keyLight.position.set(16, 26, 20);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -30;
    keyLight.shadow.camera.right = 30;
    keyLight.shadow.camera.top = 30;
    keyLight.shadow.camera.bottom = -30;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8b75c2, 0.9);
  rimLight.position.set(-22, 14, -18);
  scene.add(rimLight);

  // Extended dusty concrete/terrain beyond arena (zero floating void!)
  const groundTex = createConstructionGroundTexture(
    levelConfig.groundColor,
    levelConfig.stripeColor,
    levelConfig.isConstructionZone,
    renderer
  );
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const animatedProps = {};

  if (levelConfig.isConstructionZone) {
    // Rain puddles reflecting twilight sky on the cracked slab
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x1b2230,
      roughness: 0.06,
      metalness: 0.85,
      transparent: true,
      opacity: 0.72,
    });
    [
      [-5.5, 9.5, 2.8, 1.6],
      [7.2, 1.8, 3.2, 1.9],
      [-12.2, -7.8, 2.5, 1.4],
      [3.2, -12.5, 2.2, 1.2],
    ].forEach(([px, pz, rx, rz]) => {
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 20), puddleMat);
      puddle.rotation.x = -Math.PI / 2;
      puddle.scale.set(rx, rz, 1);
      puddle.position.set(px, 0.02, pz);
      scene.add(puddle);
    });

    // Chain-link perimeter fencing with steel posts
    buildPerimeterFence(scene, 23.8);

    // Towering Steel Lattice Tower Crane (with rotating jib & red aviation light!)
    const crane = createTowerCrane(-26, -24);
    scene.add(crane.group);
    animatedProps.craneJib = crane.jib;
    animatedProps.craneBeacon = crane.beaconMat;

    // Unfinished Concrete Building Skeleton framing the northern horizon
    const skeleton = createUnfinishedBuilding(0, -33);
    scene.add(skeleton);

    // Multi-level Steel Scaffolding along West & East flanks
    scene.add(createScaffolding(-24.8, -5, 0, Math.PI / 2));
    scene.add(createScaffolding(24.8, 4, 0, -Math.PI / 2));

    // Spinning Cement Mixer prop near eastern work area
    const mixer = createCementMixer(19.5, 11.5);
    scene.add(mixer.group);
    animatedProps.mixerDrum = mixer.drum;

    // Instanced orange Traffic Cones scattered authentically around site
    const conePositions = [
      [-4.6, 4.2], [7.2, 4.2], [-11.4, -2.5], [11.8, -3.2],
      [-16.2, 8.2], [17.5, -6.5], [-6.8, 12.6], [6.8, 12.6],
      [-18.8, -1.5], [18.8, 2.5], [-3.8, -10.8], [3.8, -10.8],
      [-12.0, 14.5], [12.0, 14.5], [-20.5, -14.5], [20.5, -14.5],
    ];
    addTrafficConesInstanced(scene, conePositions);

    // Tripod Halogen Construction Floodlights casting warm amber pools
    [
      [-17.5, 12.5, 0.7],
      [17.5, 12.5, -0.7],
      [-18.5, -12.5, 2.2],
      [18.5, -12.5, -2.2],
    ].forEach(([fx, fz, rotY]) => {
      scene.add(createWorkFloodlight(fx, fz, rotY, levelConfig.lampColor));
    });
  } else {
    // Non-construction city backdrop for London & Atlanta
    buildCitySkyline(scene, levelConfig.lampColor);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x3b3545, roughness: 0.4, metalness: 0.8 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: levelConfig.lampColor });
    [[-20, -20], [20, -20], [-20, 20], [20, 20]].forEach(([lx, lz]) => {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 10), poleMat);
      pole.position.y = 3.1;
      lamp.add(pole);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bulbMat);
      bulb.position.set(0, 6.1, 0);
      lamp.add(bulb);
      lamp.position.set(lx, 0, lz);
      scene.add(lamp);
      const pt = new THREE.PointLight(levelConfig.lampColor, 20, 24);
      pt.position.set(lx, 5.6, lz);
      scene.add(pt);
    });
  }

  // Atmospheric drifting dust motes (adds gritty depth in floodlight beams)
  const dustCount = 160;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 48;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 10;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 46;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: levelConfig.isConstructionZone ? 0xd9c7ad : 0xc4b5fd,
      size: 0.14,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  scene.add(dustPoints);
  animatedProps.dustPoints = dustPoints;

  // LinkedOut Shipping-Container Studio Hub (South-Center)
  const hubPos = new THREE.Vector3(0, 0, 15.8);
  const hubGroup = createShippingContainerHub(hubPos);
  scene.add(hubGroup);

  // Rival Corp Staging Trailer (North-Center)
  const rivalHqPos = new THREE.Vector3(0, 0, -17.5);
  const rivalHqGroup = createRivalTrailer(rivalHqPos);
  scene.add(rivalHqGroup);

  // Jumpable Construction Obstacles (Jersey barriers, pallets, pipes, dumpsters)
  const hazardTex = createHazardStripeTexture('#f59e0b', '#e7e5e4');
  levelConfig.obstacles.forEach((obs) => {
    scene.add(createObstacleMesh(obs, hazardTex));
  });

  // Scattered Lost CD Players on upturned paint buckets / flight cases
  const cdSpecs = [
    { id: 'cd-hh-vocal', pairGroup: 'hiphop', stemRole: 'vocal', bpm: 92, label: 'VOCAL CD · 92 BPM', color: 0xf87171, x: -13.5, z: 9.0 },
    { id: 'cd-hh-beat', pairGroup: 'hiphop', stemRole: 'beat', bpm: 92, label: 'BEAT CD · 92 BPM', color: 0xfb923c, x: 13.5, z: -1.8 },
    { id: 'cd-duet-vocal', pairGroup: 'duet', stemRole: 'vocal', bpm: 112, label: 'VOCAL CD · 112 BPM', color: 0xd2bbff, x: 13.2, z: 9.8 },
    { id: 'cd-duet-beat', pairGroup: 'duet', stemRole: 'beat', bpm: 112, label: 'BEAT CD · 112 BPM', color: 0xfacc15, x: -13.2, z: -6.2 },
  ];
  const cdPlayers = cdSpecs.map((spec) => {
    const cd = createCdPlayer(spec);
    scene.add(cd.group);
    return cd;
  });

  // Spawn the 4 real photo-rigged musicians
  const musicianPositions = [
    { key: 'rapper-1', config: ASSETS.musicians.rapper, x: -16.8, z: 1.5 },
    { key: 'producer-1', config: ASSETS.musicians.producer, x: 15.8, z: 4.5 },
    { key: 'lovebirds-1', config: ASSETS.musicians.lovebirds, x: -10.5, z: -12.5 },
    { key: 'mate-1', config: ASSETS.musicians.mate, x: 11.5, z: -12.0 },
  ];
  const npcs = musicianPositions.map((p) => {
    const npc = createMusicianNPC(p.config, p.x, p.z, renderer, p.key);
    scene.add(npc.group);
    return npc;
  });

  // Spawn articulated Rival Startup Scouts
  const rivals = [];
  const rivalSpawns = [[0, -11.5], [-8.5, -13.5], [8.5, -13.5]];
  for (let i = 0; i < levelConfig.rivalCount; i++) {
    const [rx, rz] = rivalSpawns[i % rivalSpawns.length];
    const scout = createRivalScout(i, rx, rz, levelConfig.rivalSpeed);
    scene.add(scout.group);
    rivals.push(scout);
  }

  return {
    hubPos,
    rivalHqPos,
    hubGroup,
    obstacles: levelConfig.obstacles,
    cdPlayers,
    npcs,
    rivals,
    animatedProps,
    halfSize: 22.8,
  };
}

function buildPerimeterFence(scene, half) {
  const postMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.45, metalness: 0.85 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.55, metalness: 0.8 });
  const meshMat = new THREE.MeshBasicMaterial({
    color: 0x9ca3af,
    transparent: true,
    opacity: 0.16,
    wireframe: true,
  });

  const sides = [
    { x: 0, z: -half, rotY: 0, len: half * 2 },
    { x: 0, z: half, rotY: 0, len: half * 2 },
    { x: -half, z: 0, rotY: Math.PI / 2, len: half * 2 },
    { x: half, z: 0, rotY: Math.PI / 2, len: half * 2 },
  ];

  sides.forEach((s) => {
    const fg = new THREE.Group();
    fg.position.set(s.x, 0, s.z);
    fg.rotation.y = s.rotY;

    const meshPlane = new THREE.Mesh(new THREE.PlaneGeometry(s.len, 2.3, 24, 4), meshMat);
    meshPlane.position.y = 1.2;
    fg.add(meshPlane);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(s.len, 0.08, 0.08), railMat);
    topRail.position.y = 2.35;
    fg.add(topRail);

    const step = 6;
    for (let x = -s.len / 2; x <= s.len / 2; x += step) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8), postMat);
      post.position.set(x, 1.25, 0);
      fg.add(post);
    }
    scene.add(fg);
  });
}

function createTowerCrane(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd98a2b,
    roughness: 0.55,
    metalness: 0.65,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x2d2c33,
    roughness: 0.45,
    metalness: 0.78,
  });

  // Concrete footing pad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.6, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x4b4744, roughness: 0.92 })
  );
  pad.position.y = 0.3;
  group.add(pad);

  // Mast lattice tower (4 corner chords + cross tiers)
  const height = 26;
  const off = 0.78;
  [[-off, -off], [off, -off], [-off, off], [off, off]].forEach(([cx, cz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, height, 0.2), steelMat);
    leg.position.set(cx, height / 2, cz);
    group.add(leg);
  });
  for (let y = 2.5; y < height; y += 3.0) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 1.75), steelMat);
    frame.position.y = y;
    group.add(frame);
  }

  // Rotating top jib assembly
  const jib = new THREE.Group();
  jib.position.y = height;
  group.add(jib);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(28, 0.7, 1.2), steelMat);
  arm.position.set(10, 0.35, 0);
  jib.add(arm);

  const counterWeight = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.8, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x5c5752, roughness: 0.9 })
  );
  counterWeight.position.set(-4.8, 0.2, 0);
  jib.add(counterWeight);

  const peak = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.5, 4), steelMat);
  peak.position.set(0, 2.7, 0);
  peak.rotation.y = Math.PI / 4;
  jib.add(peak);

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), beaconMat);
  beacon.position.set(0, 5.1, 0);
  jib.add(beacon);

  // Hanging steel cable & hook block
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 14, 6), darkSteel);
  cable.position.set(18, -7, 0);
  jib.add(cable);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.45), steelMat);
  hook.position.set(18, -14.1, 0);
  jib.add(hook);

  return { group, jib, beaconMat };
}

function createUnfinishedBuilding(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x4a4643, roughness: 0.92, metalness: 0.05 });
  const darkCoreMat = new THREE.MeshStandardMaterial({ color: 0x26242a, roughness: 0.9 });
  const rebarMat = new THREE.MeshStandardMaterial({ color: 0x6c4230, roughness: 0.72, metalness: 0.65 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x1e4d7b, roughness: 0.85, side: THREE.DoubleSide });

  const width = 34;
  const depth = 11;
  const floors = 3;
  const fh = 4.6;

  // Floor slabs
  for (let f = 0; f <= floors; f++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.55, depth), concreteMat);
    slab.position.y = f * fh + 0.25;
    slab.receiveShadow = true;
    g.add(slab);
  }

  // Exposed structural columns + top rebar spikes
  for (let cx = -15; cx <= 15; cx += 6) {
    [-4.6, 4.6].forEach((cz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.85, floors * fh, 0.85), concreteMat);
      col.position.set(cx, (floors * fh) / 2, cz);
      col.castShadow = true;
      g.add(col);

      // Rebar rods sticking out the unfinished roof!
      [-0.2, 0.2].forEach((rx) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), rebarMat);
        rod.position.set(cx + rx, floors * fh + 1.2, cz);
        g.add(rod);
      });
    });
  }

  // Partial interior wall core
  const core = new THREE.Mesh(new THREE.BoxGeometry(10, floors * fh - 0.5, 4), darkCoreMat);
  core.position.set(-4, (floors * fh) / 2, -2);
  g.add(core);

  // Hanging weathered blue construction tarp
  const tarp = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.2), tarpMat);
  tarp.position.set(9, 7.2, 4.85);
  tarp.rotation.z = -0.04;
  g.add(tarp);

  // Warm work light strips inside open bays
  const glow = new THREE.MeshBasicMaterial({ color: 0xffc88a });
  [-12, 0, 12].forEach((lx) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.25), glow);
    lamp.position.set(lx, fh - 0.25, 3.8);
    g.add(lamp);
  });

  return g;
}

function createScaffolding(x, z, y, rotY) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.42, metalness: 0.85 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x7c5a3c, roughness: 0.92 });

  const width = 14;
  const levels = 3;
  for (let px = -width / 2; px <= width / 2; px += 3.5) {
    [-0.9, 0.9].forEach((pz) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 9.6, 8), pipeMat);
      pole.position.set(px, 4.8, pz);
      g.add(pole);
    });
  }
  for (let l = 1; l <= levels; l++) {
    const ly = l * 3.0;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.14, 1.8), plankMat);
    plank.position.set(0, ly, 0);
    g.add(plank);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.06, 0.06), pipeMat);
    rail.position.set(0, ly + 1.0, 0.9);
    g.add(rail);
  }
  return g;
}

function createCementMixer(x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xc2611d, roughness: 0.5, metalness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x26252b, roughness: 0.65, metalness: 0.6 });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 1.1), darkMat);
  frame.position.y = 0.4;
  group.add(frame);

  [-0.55, 0.55].forEach((wz) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 14), darkMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(-0.4, 0.32, wz);
    group.add(wheel);
  });

  const drum = new THREE.Group();
  drum.position.set(0.15, 1.18, 0);
  drum.rotation.z = -0.5;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.25, 16), orangeMat);
  drum.add(barrel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 8, 16), darkMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.62;
  drum.add(rim);
  group.add(drum);

  return { group, drum };
}

function addTrafficConesInstanced(scene, positions) {
  const coneGeo = new THREE.ConeGeometry(0.24, 0.68, 12);
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.48, metalness: 0.05 });
  const inst = new THREE.InstancedMesh(coneGeo, coneMat, positions.length);
  const dummy = new THREE.Object3D();

  const baseGeo = new THREE.BoxGeometry(0.56, 0.08, 0.56);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1f2024, roughness: 0.9 });
  const baseInst = new THREE.InstancedMesh(baseGeo, baseMat, positions.length);

  positions.forEach(([x, z], i) => {
    const s = 0.92 + ((i * 7) % 10) * 0.015;
    dummy.position.set(x, 0.36 * s, z);
    dummy.scale.setScalar(s);
    dummy.rotation.y = i * 0.7;
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 0.04, z);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    baseInst.setMatrixAt(i, dummy.matrix);
  });
  inst.computeBoundingSphere();
  baseInst.computeBoundingSphere();
  scene.add(inst);
  scene.add(baseInst);
}

function createWorkFloodlight(x, z, rotY, colorHex) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.55 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.4, metalness: 0.8 });

  // Tripod legs
  [0, 2.09, 4.18].forEach((a) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.35, 6), yellowMat);
    leg.position.set(Math.cos(a) * 0.35, 0.58, Math.sin(a) * 0.35);
    leg.rotation.z = Math.cos(a) * 0.42;
    leg.rotation.x = -Math.sin(a) * 0.42;
    g.add(leg);
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.6, 8), poleMat);
  stem.position.y = 2.1;
  g.add(stem);

  // Dual lamp housing
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.12), yellowMat);
  bar.position.y = 3.9;
  g.add(bar);

  [-0.36, 0.36].forEach((lx) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.24), yellowMat);
    housing.position.set(lx, 4.02, 0.05);
    g.add(housing);
    const bulb = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.24),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    bulb.position.set(lx, 4.02, 0.18);
    g.add(bulb);
  });

  const pt = new THREE.PointLight(colorHex, 24, 24);
  pt.position.set(0, 3.9, 0.8);
  g.add(pt);

  return g;
}

function buildCitySkyline(scene, lampColor) {
  const bldgMatA = new THREE.MeshStandardMaterial({ color: 0x1e1b29, roughness: 0.82, metalness: 0.15 });
  const bldgMatB = new THREE.MeshStandardMaterial({ color: 0x2a2438, roughness: 0.72, metalness: 0.25 });
  const winMat = new THREE.MeshBasicMaterial({ color: lampColor });
  [
    [-34, -22, 10, 18, 10], [-20, -34, 14, 24, 9], [0, -36, 16, 15, 10],
    [18, -34, 12, 27, 10], [34, -22, 11, 20, 11], [-36, 0, 10, 16, 14],
    [36, 0, 10, 22, 14], [-34, 22, 12, 14, 12], [34, 22, 12, 17, 12],
  ].forEach(([x, z, w, h, d], idx) => {
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), idx % 2 === 0 ? bldgMatA : bldgMatB);
    bldg.position.set(x, h / 2, z);
    scene.add(bldg);
    const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.35, d + 0.15), winMat);
    band.position.set(x, h * 0.68, z);
    scene.add(band);
  });
}

/**
 * Repurposed shipping-container underground studio — the LinkedOut Match Hub!
 */
function createShippingContainerHub(pos) {
  const g = new THREE.Group();
  g.position.copy(pos);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(3.4, 4.25, 48),
    new THREE.MeshBasicMaterial({
      color: 0xd2bbff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.04;
  g.add(floorRing);

  const pad = new THREE.Mesh(
    new THREE.CircleGeometry(3.45, 48),
    new THREE.MeshStandardMaterial({
      color: 0x3b1e6f,
      roughness: 0.5,
      emissive: 0x5b21b6,
      emissiveIntensity: 0.38,
    })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.025;
  pad.receiveShadow = true;
  g.add(pad);

  // Corrugated dark-violet shipping container backdrop behind match pad
  const containerMat = new THREE.MeshStandardMaterial({ color: 0x2c2044, roughness: 0.52, metalness: 0.45 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 2.8), containerMat);
  body.position.set(0, 1.6, 3.9);
  body.castShadow = true;
  g.add(body);

  const interior = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.4),
    new THREE.MeshBasicMaterial({ color: 0x7c3aed })
  );
  interior.position.set(0, 1.5, 2.48);
  interior.rotation.y = Math.PI;
  g.add(interior);

  const neon = new THREE.Mesh(
    new THREE.BoxGeometry(7.4, 0.16, 0.2),
    new THREE.MeshBasicMaterial({ color: 0xd2bbff })
  );
  neon.position.set(0, 3.22, 2.48);
  g.add(neon);

  const label = createLabelSprite('LINKEDOUT HUB', 'BRING MATCHING PAIR', '#d2bbff');
  label.position.set(0, 4.35, 2.3);
  label.scale.set(3.8, 0.9, 1);
  g.add(label);

  return g;
}

/**
 * Rival Corp dark staging trailer on the north perimeter.
 */
function createRivalTrailer(pos) {
  const g = new THREE.Group();
  g.position.copy(pos);

  const pad = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 36),
    new THREE.MeshStandardMaterial({
      color: 0x451116,
      roughness: 0.65,
      emissive: 0x991b1b,
      emissiveIntensity: 0.32,
    })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.025;
  g.add(pad);

  const trailer = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 2.8, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x1e1a22, roughness: 0.55, metalness: 0.55 })
  );
  trailer.position.set(0, 1.4, -2.2);
  trailer.castShadow = true;
  g.add(trailer);

  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(6.9, 0.18, 2.9),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  strip.position.set(0, 2.82, -2.2);
  g.add(strip);

  const label = createLabelSprite('RIVAL CORP HQ', 'STOP THEM SNAGGING', '#ff7b82');
  label.position.set(0, 3.9, -1.6);
  label.scale.set(3.2, 0.78, 1);
  g.add(label);

  return g;
}

function createObstacleMesh(obs, hazardTex) {
  const g = new THREE.Group();
  g.position.set(obs.x, 0, obs.z);

  if (obs.style === 'jersey') {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x6b6764, roughness: 0.92 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(obs.w, obs.h * 0.42, obs.d), concreteMat);
    base.position.y = obs.h * 0.21;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(obs.w, obs.h * 0.58, obs.d * 0.52), concreteMat);
    upper.position.y = obs.h * 0.71;
    upper.castShadow = true;
    g.add(upper);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(obs.w + 0.04, 0.22, obs.d * 0.56),
      new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.55 })
    );
    stripe.position.y = obs.h * 0.85;
    g.add(stripe);
  } else if (obs.style === 'pallets') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x855e3b, roughness: 0.94 });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x5c5754, roughness: 0.92 });

    const pallet = new THREE.Mesh(new THREE.BoxGeometry(obs.w, 0.22, obs.d), woodMat);
    pallet.position.y = 0.11;
    pallet.castShadow = true;
    g.add(pallet);

    const blocks = new THREE.Mesh(new THREE.BoxGeometry(obs.w * 0.9, obs.h - 0.22, obs.d * 0.88), brickMat);
    blocks.position.y = 0.22 + (obs.h - 0.22) / 2;
    blocks.castShadow = true;
    blocks.receiveShadow = true;
    g.add(blocks);
  } else if (obs.style === 'pipes') {
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x5e6268, roughness: 0.62, metalness: 0.35 });
    const radius = obs.h * 0.34;
    const len = Math.max(obs.w, obs.d);
    const rotY = obs.w >= obs.d ? Math.PI / 2 : 0;

    [-radius * 0.98, radius * 0.98].forEach((off) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 18), pipeMat);
      p.rotation.x = Math.PI / 2;
      p.rotation.z = rotY;
      p.position.set(rotY ? 0 : off, radius, rotY ? off : 0);
      p.castShadow = true;
      p.receiveShadow = true;
      g.add(p);
    });
    const topPipe = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 18), pipeMat);
    topPipe.rotation.x = Math.PI / 2;
    topPipe.rotation.z = rotY;
    topPipe.position.set(0, obs.h - radius, 0);
    topPipe.castShadow = true;
    g.add(topPipe);
  } else {
    // Weathered yellow construction dumpster / generator crate
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xb4781f, roughness: 0.52, metalness: 0.45 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.6, metalness: 0.6 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(obs.w, obs.h, obs.d), steelMat);
    body.position.y = obs.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const rim = new THREE.Mesh(new THREE.BoxGeometry(obs.w + 0.1, 0.14, obs.d + 0.1), trimMat);
    rim.position.y = obs.h - 0.08;
    g.add(rim);
  }

  return g;
}

function createCdPlayer(spec) {
  const g = new THREE.Group();
  g.position.set(spec.x, 0, spec.z);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.8, 32),
    new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);

  // Upturned construction paint bucket pedestal!
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.62, 16),
    new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.55, metalness: 0.08 })
  );
  bucket.position.y = 0.31;
  bucket.castShadow = true;
  g.add(bucket);

  const cdGroup = new THREE.Group();
  cdGroup.position.y = 0.94;
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.06, 28),
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.12,
      metalness: 0.95,
      emissive: spec.color,
      emissiveIntensity: 0.35,
    })
  );
  cdGroup.add(disc);

  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16),
    new THREE.MeshBasicMaterial({ color: spec.color })
  );
  cdGroup.add(hole);
  g.add(cdGroup);

  const label = createLabelSprite('LOST CD PLAYER', spec.label, `#${spec.color.toString(16).padStart(6, '0')}`);
  label.position.y = 1.9;
  label.scale.set(2.3, 0.56, 1);
  g.add(label);

  return {
    ...spec,
    group: g,
    discGroup: cdGroup,
    ring,
    inspected: false,
    matched: false,
  };
}

/**
 * 3D Investor Pitch Meeting Room (Level Gate between Tbilisi and global cities).
 */
export function buildInvestorBoardroom(scene, renderer, isSoftwareGl) {
  while (scene.children.length > 0) {
    scene.remove(scene.children[0]);
  }

  scene.background = new THREE.Color(0x0f0c16);
  scene.fog = new THREE.Fog(0x0f0c16, 16, 48);

  const hemi = new THREE.HemisphereLight(0xc4b5fd, 0x1a1523, 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe7cc, 1.9);
  keyLight.position.set(4, 9, 6);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
  }
  scene.add(keyLight);

  const accentLight = new THREE.PointLight(0x7c3aed, 24, 24);
  accentLight.position.set(0, 5.5, -2.5);
  scene.add(accentLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 22),
    new THREE.MeshStandardMaterial({ color: 0x261f2b, roughness: 0.38, metalness: 0.14 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a1622, roughness: 0.8 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 0.5), wallMat);
  backWall.position.set(0, 4.5, -7.2);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9, 20), wallMat);
  leftWall.position.set(-10.5, 4.5, 1);
  scene.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 9, 20), wallMat);
  rightWall.position.set(10.5, 4.5, 1);
  scene.add(rightWall);

  // Large pitch screen displaying the exact $25,000 budget ask
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 512;
  const ctx = screenCanvas.getContext('2d');
  ctx.fillStyle = '#14101d';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = '#7c3aed';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 1000, 488);

  ctx.fillStyle = '#d2bbff';
  ctx.font = '700 32px "Instrument Sans", sans-serif';
  ctx.fillText('LINKEDOUT · SEED ROUND ASK', 56, 78);

  ctx.fillStyle = '#e8dfee';
  ctx.font = '700 72px "Instrument Sans", sans-serif';
  ctx.fillText('$25,000', 56, 158);

  ctx.fillStyle = '#958da1';
  ctx.font = '500 22px "Source Code Pro", monospace';
  ctx.fillText('FIRST 100 USERS IN TBILISI ACHIEVED', 368, 146);

  [
    { label: 'Platform development', amt: '$10,000', pct: 0.4, color: '#7c3aed' },
    { label: 'Marketing & acquisition', amt: '$6,000', pct: 0.24, color: '#a855f7' },
    { label: 'Infrastructure & contingency', amt: '$4,000', pct: 0.16, color: '#38bdf8' },
    { label: 'Design & branding', amt: '$3,000', pct: 0.12, color: '#d2bbff' },
    { label: 'Legal & administration', amt: '$2,000', pct: 0.08, color: '#ffb784' },
  ].forEach((it, idx) => {
    const y = 224 + idx * 54;
    ctx.fillStyle = '#ccc3d8';
    ctx.font = '600 22px "Instrument Sans", sans-serif';
    ctx.fillText(it.label, 56, y);
    ctx.fillStyle = '#221e28';
    ctx.fillRect(390, y - 18, 440, 24);
    ctx.fillStyle = it.color;
    ctx.fillRect(390, y - 18, 440 * (it.pct / 0.42), 24);
    ctx.fillStyle = '#e8dfee';
    ctx.font = '600 22px "Source Code Pro", monospace';
    ctx.fillText(it.amt, 855, y);
  });

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  if (renderer) screenTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 4.3),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.set(0, 4.2, -6.85);
  scene.add(screenMesh);

  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 0.22, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x3a2520, roughness: 0.18, metalness: 0.18 })
  );
  tableTop.position.set(0, 1.15, -1.2);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  scene.add(tableTop);

  const frontFill = new THREE.DirectionalLight(0xe6dcff, 1.05);
  frontFill.position.set(-3, 5, 7);
  scene.add(frontFill);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x201d28, roughness: 0.35, metalness: 0.8 });
  [-3.1, 3.1].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, 1.6), legMat);
    leg.position.set(lx, 0.57, -1.2);
    scene.add(leg);
  });

  // Table surface polish: subtle edge trim + executive props
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x6b4b3e, roughness: 0.28, metalness: 0.25 });
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(8.24, 0.05, 0.06), trimMat);
  frontTrim.position.set(0, 1.24, 0.3);
  scene.add(frontTrim);

  const chairLeatherMat = new THREE.MeshStandardMaterial({ color: 0x16141a, roughness: 0.42, metalness: 0.08 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xbac2cf, roughness: 0.22, metalness: 0.9 });
  const whiteShirtMat = new THREE.MeshStandardMaterial({ color: 0xf0eef4, roughness: 0.58 });
  const creamBlouseMat = new THREE.MeshStandardMaterial({ color: 0xede6de, roughness: 0.52 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.25, metalness: 0.88 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xe6e2ea, roughness: 0.85 });
  const folioMat = new THREE.MeshStandardMaterial({ color: 0x26202b, roughness: 0.48, metalness: 0.1 });
  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xf3f0f5, roughness: 0.2, metalness: 0.05 });
  const espressoMat = new THREE.MeshStandardMaterial({ color: 0x24130c, roughness: 0.12 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.3, metalness: 0.78 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf2f0f5 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x191520 });

  function addExecutiveChair(parent) {
    const chair = new THREE.Group();
    chair.position.set(0, 0, -0.28);

    const basePost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.65, 10), chromeMat);
    basePost.position.set(0, 0.32, 0);
    chair.add(basePost);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.78), chairLeatherMat);
    seat.position.set(0, 0.66, 0.12);
    chair.add(seat);

    const backMain = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.38, 0.14), chairLeatherMat);
    backMain.position.set(0, 1.42, -0.22);
    backMain.rotation.x = -0.08;
    backMain.castShadow = true;
    chair.add(backMain);

    // Subtle tufted headrest cushion
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.17), chairLeatherMat);
    headrest.position.set(0, 2.15, -0.28);
    headrest.rotation.x = -0.06;
    chair.add(headrest);

    [-0.46, 0.46].forEach((ax) => {
      const armSupport = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.06), chromeMat);
      armSupport.position.set(ax, 0.88, 0.08);
      chair.add(armSupport);
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.56), chairLeatherMat);
      armPad.position.set(ax, 1.07, 0.14);
      chair.add(armPad);
    });

    parent.add(chair);
  }

  function addDeskProps(parent, propType) {
    const deskY = 1.26;
    const deskZ = 0.86;

    // Closed leather portfolio folder
    const folio = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.025, 0.42), folioMat);
    folio.position.set(propType === 'laptop' ? -0.68 : 0, deskY + 0.013, deskZ);
    folio.rotation.y = propType === 'laptop' ? 0.16 : propType === 'left' ? -0.1 : 0.08;
    parent.add(folio);

    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.012, 0.34), paperMat);
    sheet.position.set(folio.position.x, deskY + 0.029, deskZ);
    sheet.rotation.y = folio.rotation.y;
    parent.add(sheet);

    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 6), goldMat);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = folio.rotation.y + 0.45;
    pen.position.set(folio.position.x + 0.14, deskY + 0.04, deskZ + 0.06);
    parent.add(pen);

    if (propType === 'laptop') {
      // Sleek silver executive laptop facing Marcus
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.022, 0.44), chromeMat);
      base.position.set(0.0, deskY + 0.011, deskZ + 0.14);
      parent.add(base);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.42, 0.02), darkMetalMat);
      lid.position.set(0.0, deskY + 0.2, deskZ + 0.37);
      lid.rotation.x = 0.22;
      lid.castShadow = true;
      parent.add(lid);
      const logoDot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.008, 12), chromeMat);
      logoDot.rotation.x = Math.PI / 2 + 0.22;
      logoDot.position.set(0.0, deskY + 0.21, deskZ + 0.385);
      parent.add(logoDot);
    }

    // Espresso cup & saucer
    const cupX = propType === 'left' ? 0.56 : propType === 'right' ? -0.56 : 0.66;
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.018, 14), porcelainMat);
    saucer.position.set(cupX, deskY + 0.009, deskZ + 0.02);
    parent.add(saucer);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.09, 14), porcelainMat);
    cup.position.set(cupX, deskY + 0.06, deskZ + 0.02);
    parent.add(cup);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), espressoMat);
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.set(cupX, deskY + 0.104, deskZ + 0.02);
    parent.add(coffee);
  }

  function addNameplate(parent, auraMat) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.09), darkMetalMat);
    plate.position.set(0, 1.32, 1.54);
    plate.rotation.x = -0.25;
    parent.add(plate);

    const statusBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.022, 0.02), auraMat);
    statusBar.position.set(0, 1.38, 1.57);
    parent.add(statusBar);
  }

  const investorSpecs = [
    {
      name: 'ELENA · PARTNER',
      x: -2.6,
      suitColor: 0x262936,
      skinColor: 0xe3bfa6,
      hairColor: 0x281c16,
      lipColor: 0xa45f66,
      style: 'elena',
      hasTie: false,
      blouse: true,
      hasGlasses: true,
      hasPearls: true,
      propType: 'left',
    },
    {
      name: 'MARCUS · LEAD VC',
      x: 0,
      suitColor: 0x1a2232,
      skinColor: 0xd9ad90,
      hairColor: 0x1f1916,
      lipColor: 0x9b6b5d,
      style: 'marcus',
      hasTie: true,
      tieColor: 0x6f1f2b,
      blouse: false,
      hasGlasses: true,
      hasPearls: false,
      propType: 'laptop',
    },
    {
      name: 'NINO · ANGEL',
      x: 2.6,
      suitColor: 0x33202d,
      skinColor: 0xdcb498,
      hairColor: 0x452b1e,
      lipColor: 0xa96268,
      style: 'nino',
      hasTie: false,
      blouse: true,
      hasGlasses: false,
      hasPearls: false,
      hasScarf: true,
      scarfColor: 0xd4c3b4,
      propType: 'right',
    },
  ];

  const investors = investorSpecs.map((inv) => {
    const g = new THREE.Group();
    g.position.set(inv.x, 0, -2.92);

    addExecutiveChair(g);

    const suitMat = new THREE.MeshStandardMaterial({ color: inv.suitColor, roughness: 0.72, metalness: 0.04 });
    const skinMat = new THREE.MeshStandardMaterial({ color: inv.skinColor, roughness: 0.56 });
    const hairMat = new THREE.MeshStandardMaterial({ color: inv.hairColor, roughness: 0.65 });
    const lipMat = new THREE.MeshStandardMaterial({ color: inv.lipColor, roughness: 0.45 });
    const auraMat = new THREE.MeshBasicMaterial({ color: 0xd2bbff });

    // Seated lower torso / legs tucked under table
    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.44), suitMat);
    hips.position.set(0, 0.84, 0.06);
    g.add(hips);
    [-0.18, 0.18].forEach((lx) => {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.56, 10), suitMat);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(lx, 0.86, 0.36);
      g.add(thigh);
    });

    // Structured tailored suit jacket torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.96, 16), suitMat);
    torso.scale.set(1.22, 1, 0.68);
    torso.position.set(0, 1.38, 0.02);
    torso.castShadow = true;
    g.add(torso);

    // Classic shoulder pads
    [-0.36, 0.36].forEach((sx) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), suitMat);
      shoulder.scale.set(1.05, 0.78, 0.85);
      shoulder.position.set(sx, 1.76, 0.02);
      shoulder.castShadow = true;
      g.add(shoulder);
    });

    // Crisp shirt / silk blouse V-front inside blazer
    const innerMat = inv.blouse ? creamBlouseMat : whiteShirtMat;
    const shirtFront = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 4), innerMat);
    shirtFront.rotation.x = Math.PI;
    shirtFront.rotation.y = Math.PI / 4;
    shirtFront.scale.set(0.95, 1, 0.35);
    shirtFront.position.set(0, 1.62, 0.21);
    g.add(shirtFront);

    // Shirt collar wings
    [-0.08, 0.08].forEach((cx) => {
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.08), innerMat);
      collar.position.set(cx, 1.88, 0.14);
      collar.rotation.z = cx < 0 ? -0.35 : 0.35;
      collar.rotation.y = cx < 0 ? -0.25 : 0.25;
      g.add(collar);
    });

    // Angled classic notch lapels
    [-0.14, 0.14].forEach((lx) => {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.48, 0.045), suitMat);
      lapel.position.set(lx, 1.64, 0.23);
      lapel.rotation.z = lx < 0 ? 0.28 : -0.28;
      lapel.rotation.x = -0.14;
      g.add(lapel);
    });

    // Lapel pin (reacts subtly to investor mood via auraMat)
    const lapelPin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), auraMat);
    lapelPin.position.set(0.18, 1.67, 0.265);
    g.add(lapelPin);

    // Silk necktie + pocket square for Marcus
    if (inv.hasTie) {
      const tieMat = new THREE.MeshStandardMaterial({ color: inv.tieColor, roughness: 0.32, metalness: 0.15 });
      const tieKnot = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.072, 0.05), tieMat);
      tieKnot.position.set(0, 1.82, 0.255);
      g.add(tieKnot);
      const tieBlade = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.42, 0.028), tieMat);
      tieBlade.position.set(0, 1.58, 0.262);
      g.add(tieBlade);
      const tieBar = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.014, 0.018), goldMat);
      tieBar.position.set(0, 1.6, 0.28);
      g.add(tieBar);
      const pocketSq = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.02), whiteShirtMat);
      pocketSq.position.set(0.24, 1.52, 0.25);
      pocketSq.rotation.z = 0.08;
      g.add(pocketSq);
    }

    // Subtle pearl necklace for Elena
    if (inv.hasPearls) {
      for (let i = -3; i <= 3; i += 1) {
        const ang = i * 0.24;
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), porcelainMat);
        pearl.position.set(Math.sin(ang) * 0.14, 1.81 - Math.cos(ang) * 0.035, 0.17 + Math.cos(ang) * 0.07);
        g.add(pearl);
      }
    }

    // Soft silk scarf accent for Nino
    if (inv.hasScarf) {
      const scarfMat = new THREE.MeshStandardMaterial({ color: inv.scarfColor, roughness: 0.42 });
      const scarfLoop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 8, 18), scarfMat);
      scarfLoop.rotation.x = Math.PI / 2 - 0.25;
      scarfLoop.position.set(0, 1.82, 0.08);
      g.add(scarfLoop);
      const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.025), scarfMat);
      scarfTail.position.set(0.05, 1.68, 0.25);
      scarfTail.rotation.z = -0.14;
      g.add(scarfTail);
    }

    // Jacket brass/horn buttons
    [1.36, 1.24].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 10), goldMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, by, 0.24);
      g.add(btn);
    });

    // Tailored arms angled forward with forearms & hands resting neatly on the conference table
    [-1, 1].forEach((side) => {
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.56, 12), suitMat);
      upperArm.position.set(side * 0.42, 1.5, 0.14);
      upperArm.rotation.x = 0.45;
      upperArm.rotation.z = side * 0.16;
      upperArm.castShadow = true;
      g.add(upperArm);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.56, 12), suitMat);
      forearm.position.set(side * 0.3, 1.335, 0.56);
      forearm.rotation.x = Math.PI / 2 - 0.04;
      forearm.rotation.z = side * 0.32;
      forearm.castShadow = true;
      g.add(forearm);

      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.07, 0.06, 10), innerMat);
      cuff.position.set(side * 0.21, 1.325, 0.81);
      cuff.rotation.x = Math.PI / 2;
      cuff.rotation.z = side * 0.32;
      g.add(cuff);

      if (side === -1 && inv.hasTie) {
        const watch = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.012, 8, 16), goldMat);
        watch.position.set(side * 0.215, 1.325, 0.79);
        watch.rotation.y = 0.32;
        g.add(watch);
      }

      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.15), skinMat);
      hand.position.set(side * 0.16, 1.315, 0.89);
      hand.rotation.y = -side * 0.38;
      g.add(hand);
    });

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.22, 12), skinMat);
    neck.position.set(0, 1.94, 0.03);
    g.add(neck);

    // Sculpted head pivot (nods/shakes dynamically in main.js)
    const head = new THREE.Group();
    head.position.set(0, 2.18, 0.05);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), skinMat);
    cranium.scale.set(0.92, 1.12, 0.98);
    cranium.castShadow = true;
    head.add(cranium);

    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), skinMat);
    jaw.scale.set(inv.style === 'marcus' ? 0.98 : 0.86, 0.78, 0.88);
    jaw.position.set(0, -0.11, 0.04);
    head.add(jaw);

    // Ears
    [-0.22, 0.22].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
      ear.scale.set(0.5, 1, 0.7);
      ear.position.set(ex, -0.01, -0.01);
      head.add(ear);
      if (inv.blouse) {
        const earring = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), goldMat);
        earring.position.set(ex * 1.02, -0.07, 0.0);
        head.add(earring);
      }
    });

    // Eyes, pupils, brows, nose & mouth
    [-0.082, 0.082].forEach((ex) => {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), eyeWhiteMat);
      eyeW.scale.set(1.15, 0.72, 0.55);
      eyeW.position.set(ex, 0.02, 0.215);
      head.add(eyeW);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), pupilMat);
      pupil.position.set(ex, 0.02, 0.232);
      head.add(pupil);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.016, 0.022), hairMat);
      brow.position.set(ex, 0.075, 0.22);
      brow.rotation.z = ex < 0 ? 0.08 : -0.08;
      head.add(brow);
    });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 6), skinMat);
    nose.position.set(0, -0.03, 0.242);
    nose.rotation.x = 0.22;
    head.add(nose);

    const lips = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.02), lipMat);
    lips.position.set(0, -0.125, 0.205);
    head.add(lips);

    // Classic glasses
    if (inv.hasGlasses) {
      const rimMat = inv.style === 'elena' ? goldMat : darkMetalMat;
      [-0.084, 0.084].forEach((gx) => {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.009, 6, 16), rimMat);
        rim.position.set(gx, 0.022, 0.24);
        head.add(rim);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.009, 0.009), rimMat);
      bridge.position.set(0, 0.032, 0.242);
      head.add(bridge);
    }

    // Distinct classic hairstyles
    if (inv.style === 'marcus') {
      const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.248, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      topHair.scale.set(0.95, 1.08, 1.0);
      topHair.position.set(0, 0.04, -0.01);
      head.add(topHair);
      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.22), hairMat);
      backHair.position.set(0, 0.0, -0.14);
      head.add(backHair);
      // Side part wave
      const wave = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.085, 0.14), hairMat);
      wave.position.set(-0.04, 0.22, 0.12);
      wave.rotation.z = -0.18;
      head.add(wave);
    } else if (inv.style === 'elena') {
      // Sleek classic bob
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.262, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
      cap.scale.set(0.96, 1.08, 1.02);
      cap.position.set(0, 0.04, -0.015);
      head.add(cap);
      [-0.22, 0.22].forEach((hx) => {
        const sideBob = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.34), hairMat);
        sideBob.position.set(hx, -0.05, -0.02);
        sideBob.rotation.z = hx < 0 ? 0.08 : -0.08;
        head.add(sideBob);
      });
      const backBob = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.18), hairMat);
      backBob.position.set(0, -0.06, -0.18);
      head.add(backBob);
    } else {
      // Classic low chignon updo with soft side waves
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.258, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
      cap.scale.set(0.96, 1.08, 1.02);
      cap.position.set(0, 0.04, -0.015);
      head.add(cap);
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), hairMat);
      bun.position.set(0, -0.08, -0.26);
      head.add(bun);
      [-0.19, 0.19].forEach((hx) => {
        const wisp = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.32, 0.18), hairMat);
        wisp.position.set(hx, 0.01, 0.03);
        wisp.rotation.z = hx < 0 ? 0.18 : -0.18;
        head.add(wisp);
      });
    }

    g.add(head);

    addDeskProps(g, inv.propType);
    addNameplate(g, auraMat);

    const lbl = createLabelSprite(inv.name, 'INVESTOR', '#d2bbff');
    lbl.position.set(0, 2.95, 0);
    lbl.scale.set(1.9, 0.48, 1);
    g.add(lbl);

    scene.add(g);
    return { group: g, head, auraMat, mood: 'neutral' };
  });

  return { investors };
}
