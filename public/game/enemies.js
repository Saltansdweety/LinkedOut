import * as THREE from 'three';
import { createLabelSprite } from './player.js';

/**
 * Builds a composite articulated 3D Rival Startup Scout with real
 * hip/knee/ankle & shoulder/elbow walking kinematics.
 * Rivals match broadly (without genre differentiation), rushing any
 * ungrabbed musician back to their Rival Corp Staging Trailer.
 */
export function createRivalScout(index, x, z, speed = 5.0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x1d1c24,
    roughness: 0.68,
    metalness: 0.14,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.85,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.25,
    metalness: 0.6,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd4b29a,
    roughness: 0.6,
  });
  const briefcaseMat = new THREE.MeshStandardMaterial({
    color: 0x3b3545,
    roughness: 0.3,
    metalness: 0.72,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    roughness: 0.32,
    metalness: 0.3,
  });

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.72, 0.9, 32),
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(ring);

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.95;
  group.add(pelvis);

  const hipBlock = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.32), suitMat);
  pelvis.add(hipBlock);

  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.16, -0.1, 0);
    pelvis.add(hip);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.44, 0.24), suitMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hip.add(knee);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.22), suitMat);
    shin.position.y = -0.2;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.36), shoeMat);
    shoe.position.set(0, -0.39, 0.06);
    knee.add(shoe);

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const spine = new THREE.Group();
  spine.position.y = 0.1;
  pelvis.add(spine);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.72, 0.38), suitMat);
  torso.position.y = 0.36;
  torso.castShadow = true;
  spine.add(torso);

  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.4), shirtMat);
  collar.position.set(0, 0.54, 0.01);
  spine.add(collar);

  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.42), crimsonMat);
  tie.position.set(0, 0.38, 0.01);
  spine.add(tie);

  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.42, 0.62, 0);
    spine.add(shoulder);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.36, 0.2), suitMat);
    upper.position.y = -0.15;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.33, 0);
    shoulder.add(elbow);
    const fore = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.32, 0.18), suitMat);
    fore.position.y = -0.13;
    fore.castShadow = true;
    elbow.add(fore);

    if (side === 1) {
      const briefcase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.12), briefcaseMat);
      briefcase.position.set(0.05, -0.44, 0.04);
      briefcase.castShadow = true;
      elbow.add(briefcase);
    }

    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Head + crimson scanner visor
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.78, 0);
  spine.add(headPivot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.38), skinMat);
  head.position.y = 0.21;
  head.castShadow = true;
  headPivot.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.16, 0.42), suitMat);
  hair.position.y = 0.42;
  headPivot.add(hair);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.08), crimsonMat);
  visor.position.set(0, 0.25, 0.19);
  headPivot.add(visor);

  const label = createLabelSprite(`RIVAL SCOUT #${index + 1}`, 'BROAD MATCHER', '#ff7b82');
  label.position.y = 2.68;
  label.scale.set(1.9, 0.47, 1);
  group.add(label);

  return {
    id: `rival-${index}`,
    group,
    pelvis,
    spine,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    speed,
    homeX: x,
    homeZ: z,
    targetNpc: null,
    carryingNpc: null,
    stunTimer: 0,
    walkPhase: Math.random() * Math.PI * 2,
    patrolAngle: Math.random() * Math.PI * 2,
    reset() {
      group.position.set(this.homeX, 0, this.homeZ);
      this.targetNpc = null;
      this.carryingNpc = null;
      this.stunTimer = 0;
    },
  };
}

/**
 * Updates Rival Scout AI with articulated knee/elbow/pelvis walking animation.
 */
export function updateRivalScout(rival, npcs, rivalHqPos, dt, halfSize, onSnag) {
  if (rival.stunTimer > 0) {
    rival.stunTimer -= dt;
    rival.group.rotation.y += dt * 7;
    rival.spine.rotation.x = 0.28;
    return;
  }
  rival.spine.rotation.x = THREE.MathUtils.damp(rival.spine.rotation.x, 0.12, 8, dt);

  if (rival.carryingNpc) {
    const npc = rival.carryingNpc;
    if (npc.state !== 'snagged' || npc.snaggedBy !== rival) {
      rival.carryingNpc = null;
    } else {
      const dx = rivalHqPos.x - rival.group.position.x;
      const dz = rivalHqPos.z - rival.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 1.2) {
        const carrySpeed = rival.speed * 0.72;
        rival.group.position.x += (dx / dist) * carrySpeed * dt;
        rival.group.position.z += (dz / dist) * carrySpeed * dt;
        rival.group.rotation.y = Math.atan2(dx, dz);
        animateRivalGait(rival, dt, 9.5);
      }

      npc.group.position.x = THREE.MathUtils.damp(
        npc.group.position.x,
        rival.group.position.x - (dx / Math.max(dist, 1)) * 1.45,
        10,
        dt
      );
      npc.group.position.z = THREE.MathUtils.damp(
        npc.group.position.z,
        rival.group.position.z - (dz / Math.max(dist, 1)) * 1.45,
        10,
        dt
      );

      if (dist < 2.4) {
        npc.state = 'idle';
        npc.snaggedBy = null;
        npc.group.position.set(npc.homeX, 0, npc.homeZ);
        rival.carryingNpc = null;
        rival.targetNpc = null;
        if (onSnag) onSnag(npc);
      }
      return;
    }
  }

  let target = rival.targetNpc;
  if (!target || target.state !== 'idle') {
    let bestDist = Infinity;
    target = null;
    for (const npc of npcs) {
      if (npc.state !== 'idle') continue;
      const d = Math.hypot(
        npc.group.position.x - rival.group.position.x,
        npc.group.position.z - rival.group.position.z
      );
      if (d < bestDist) {
        bestDist = d;
        target = npc;
      }
    }
    rival.targetNpc = target;
  }

  if (target) {
    const dx = target.group.position.x - rival.group.position.x;
    const dz = target.group.position.z - rival.group.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 1.25) {
      rival.group.position.x += (dx / dist) * rival.speed * dt;
      rival.group.position.z += (dz / dist) * rival.speed * dt;
      rival.group.rotation.y = Math.atan2(dx, dz);
      animateRivalGait(rival, dt, 11.2);
    } else {
      target.state = 'snagged';
      target.snaggedBy = rival;
      rival.carryingNpc = target;
      rival.targetNpc = null;
    }
  } else {
    rival.patrolAngle += dt * 0.6;
    const px = Math.cos(rival.patrolAngle) * Math.min(10, halfSize - 6);
    const pz = Math.sin(rival.patrolAngle) * Math.min(10, halfSize - 6);
    const dx = px - rival.group.position.x;
    const dz = pz - rival.group.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.2) {
      rival.group.position.x += (dx / d) * rival.speed * 0.55 * dt;
      rival.group.position.z += (dz / d) * rival.speed * 0.55 * dt;
      rival.group.rotation.y = Math.atan2(dx, dz);
      animateRivalGait(rival, dt, 7.5);
    }
  }

  rival.group.position.x = THREE.MathUtils.clamp(
    rival.group.position.x,
    -halfSize + 1.5,
    halfSize - 1.5
  );
  rival.group.position.z = THREE.MathUtils.clamp(
    rival.group.position.z,
    -halfSize + 1.5,
    halfSize - 1.5
  );
}

function animateRivalGait(rival, dt, freq) {
  rival.walkPhase += dt * freq;
  const p = rival.walkPhase;
  const lSwing = Math.sin(p);
  const rSwing = Math.sin(p + Math.PI);

  rival.leftLeg.hip.rotation.x = lSwing * 0.58;
  rival.rightLeg.hip.rotation.x = rSwing * 0.58;
  rival.leftLeg.knee.rotation.x = Math.max(0.06, Math.sin(p + Math.PI * 0.38)) * 0.85;
  rival.rightLeg.knee.rotation.x = Math.max(0.06, Math.sin(p + Math.PI * 1.38)) * 0.85;

  rival.pelvis.position.y = 0.94 + Math.abs(Math.sin(p)) * 0.075;
  rival.spine.rotation.y = -Math.sin(p) * 0.14;

  rival.leftArm.shoulder.rotation.x = rSwing * 0.5;
  rival.leftArm.elbow.rotation.x = -0.35;
  rival.rightArm.shoulder.rotation.x = lSwing * 0.3;
  rival.rightArm.elbow.rotation.x = -0.2;
}
