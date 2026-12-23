import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gameAudio } from './audio.js';
import { updateRivalScout } from './enemies.js';
import { buildCityLevel, buildInvestorBoardroom, CITY_LEVELS } from './levels.js';
import { animateBipedRig, createLukePlayer, updateLuke } from './player.js';
import { GameScreens } from './screens.js';
import { GAME_CONFIG, INVESTOR_PASS_THRESHOLD, INVESTOR_PITCH_STEPS } from './settings.js';

// Detect software WebGL strictly for rendering cost / frame pacing
const isSoftwareGl = (() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

const mount = document.getElementById('canvas-mount');
const uiRoot = document.getElementById('ui-root');
const screens = new GameScreens(uiRoot);

const renderer = new THREE.WebGLRenderer({
  antialias: !isSoftwareGl,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = !isSoftwareGl;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(window.innerWidth, window.innerHeight);
mount.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
pmrem.dispose();

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 210);
camera.position.set(0, 8, 22);

// Pre-allocated math helpers (zero GC in loop)
const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _tetherGeoPts = [new THREE.Vector3(), new THREE.Vector3()];

// Camera modes + drag-to-orbit support
const CAMERA_MODES = [
  { id: 'chase', label: 'Chase', dist: 10.2, height: 5.4, lookY: 1.55 },
  { id: 'close', label: 'Close', dist: 5.6, height: 2.8, lookY: 1.5 },
  { id: 'high', label: 'High', dist: 16.5, height: 13.5, lookY: 1.1 },
];
let camModeIdx = 0;
let cameraYawOffset = 0;
let isDragging = false;
let lastPointerX = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  lastPointerX = e.clientX;
});
window.addEventListener('pointermove', (e) => {
  if (!isDragging || mode !== 'playing') return;
  const dx = e.clientX - lastPointerX;
  lastPointerX = e.clientX;
  cameraYawOffset -= dx * 0.0065;
});
window.addEventListener('pointerup', () => {
  isDragging = false;
});

// Footstep & landing dust puff particle pool
const MAX_DUST = 48;
const dustPool = [];
const dustGeo = new THREE.SphereGeometry(0.16, 6, 6);
function initDustPool() {
  dustPool.length = 0;
  for (let i = 0; i < MAX_DUST; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xc2b29f,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(dustGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    dustPool.push({ mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.5 });
  }
}

function spawnDustBurst(x, y, z, count = 4) {
  let spawned = 0;
  for (const p of dustPool) {
    if (p.life > 0) continue;
    p.life = 0.45 + Math.random() * 0.28;
    p.maxLife = p.life;
    p.mesh.visible = true;
    p.mesh.position.set(x + (Math.random() - 0.5) * 0.6, y + 0.14, z + (Math.random() - 0.5) * 0.6);
    p.mesh.scale.setScalar(0.6 + Math.random() * 0.5);
    p.vx = (Math.random() - 0.5) * 2.2;
    p.vy = 0.8 + Math.random() * 1.4;
    p.vz = (Math.random() - 0.5) * 2.2;
    spawned += 1;
    if (spawned >= count) break;
  }
}

function updateDustPool(dt) {
  for (const p of dustPool) {
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.mesh.visible = false;
      continue;
    }
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.vy *= 0.94;
    const t = p.life / p.maxLife;
    p.mesh.material.opacity = t * 0.42;
    p.mesh.scale.setScalar(0.75 + (1 - t) * 1.35);
  }
}

// Game state
let mode = 'title'; // 'title' | 'playing' | 'investor' | 'victory'
let levelIndex = 0;
let levelData = null;
let boardroomData = null;
let player = null;
let tetherLines = [];

let score = 0;
let users = 0;
let pairsDone = 0;
let rivalStolen = 0;
let inspectedStems = new Set();
let matchedStems = new Set();
let lastHudHash = '';

// Investor pitch state
let pitchStepIdx = 0;
let pitchConfidence = 20;
let pitchFeedback = '';
let pitchFinished = false;
let pitchPassed = false;

const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  sprint: false,
  jumpPressed: false,
  actionPressed: false,
};

function exitToWebsite() {
  gameAudio.stopVoice();
  gameAudio.stopStem();
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'linkedout:exit-game' }, '*');
  } else {
    window.location.href = '../';
  }
}

function cycleCamera() {
  camModeIdx = (camModeIdx + 1) % CAMERA_MODES.length;
  lastHudHash = '';
  forceHudRender();
}

function setKeyState(code, isDown) {
  if (code === 'KeyA' || code === 'ArrowLeft') input.left = isDown;
  if (code === 'KeyD' || code === 'ArrowRight') input.right = isDown;
  if (code === 'KeyW' || code === 'ArrowUp') input.up = isDown;
  if (code === 'KeyS' || code === 'ArrowDown') input.down = isDown;
  if (code === 'ShiftLeft' || code === 'ShiftRight') input.sprint = isDown;
  if (isDown && code === 'Space') input.jumpPressed = true;
  if (isDown && (code === 'KeyE' || code === 'KeyF')) input.actionPressed = true;
  if (isDown && code === 'KeyC' && mode === 'playing') cycleCamera();
}

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  setKeyState(e.code, true);
});
window.addEventListener('keyup', (e) => setKeyState(e.code, false));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function clearTethers() {
  tetherLines.forEach((line) => {
    scene.remove(line);
    line.geometry.dispose();
  });
  tetherLines = [];
}

function startCityLevel(idx) {
  levelIndex = idx;
  const cfg = CITY_LEVELS[levelIndex];
  mode = 'playing';
  gameAudio.stopVoice();
  gameAudio.stopStem();
  clearTethers();

  users = 0;
  pairsDone = 0;
  rivalStolen = 0;
  inspectedStems = new Set();
  matchedStems = new Set();
  cameraYawOffset = 0;
  lastHudHash = '';

  levelData = buildCityLevel(scene, cfg, renderer, isSoftwareGl);
  initDustPool();
  player = createLukePlayer(renderer);
  player.reset(0, 12.2);
  scene.add(player.group);

  for (let i = 0; i < 2; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const mat = new THREE.LineBasicMaterial({ color: 0xd2bbff, transparent: true, opacity: 0.92 });
    const line = new THREE.Line(geo, mat);
    line.visible = false;
    scene.add(line);
    tetherLines.push(line);
  }

  camera.position.set(0, 5.4, 22.4);
  screens.showToast(
    `Level ${levelIndex + 1}: ${cfg.name}`,
    cfg.isConstructionZone
      ? 'Abandoned Construction Site — inspect Lost CDs & pair musicians to hit 100 users!'
      : `Pair matching musicians to hit ${cfg.targetUsers} users!`
  );
  forceHudRender();
}

function enterInvestorPitch() {
  mode = 'investor';
  gameAudio.stopVoice();
  gameAudio.stopStem();
  clearTethers();

  pitchStepIdx = 0;
  pitchConfidence = 20;
  pitchFeedback = 'Use your Tbilisi traction to win over the boardroom.';
  pitchFinished = false;
  pitchPassed = false;

  boardroomData = buildInvestorBoardroom(scene, renderer, isSoftwareGl);
  camera.position.set(0, 3.05, 4.35);
  camera.lookAt(0, 2.25, -2.9);
  renderPitchUI();
}

function renderPitchUI() {
  const nextCity = CITY_LEVELS[Math.min(CITY_LEVELS.length - 1, levelIndex + 1)];
  screens.renderInvestorPitch({
    step: INVESTOR_PITCH_STEPS[pitchStepIdx],
    stepIndex: pitchStepIdx,
    totalSteps: INVESTOR_PITCH_STEPS.length,
    confidence: pitchConfidence,
    feedback: pitchFeedback,
    finished: pitchFinished,
    passed: pitchPassed,
    nextCityName: nextCity.name,
    onPickOption: (optIdx) => {
      const step = INVESTOR_PITCH_STEPS[pitchStepIdx];
      const choice = step.options[optIdx];
      pitchConfidence = THREE.MathUtils.clamp(pitchConfidence + choice.impact, 0, 100);
      pitchFeedback = choice.reply;

      const color =
        choice.reaction === 'good'
          ? 0x4ade80
          : choice.reaction === 'bad'
            ? 0xff7b82
            : 0xffb784;
      boardroomData.investors.forEach((inv) => {
        inv.mood = choice.reaction;
        inv.auraMat.color.setHex(color);
      });

      gameAudio.playSfx(choice.reaction === 'good' ? 'pitchGood' : 'pitchBad');

      if (pitchStepIdx + 1 >= INVESTOR_PITCH_STEPS.length) {
        pitchFinished = true;
        pitchPassed = pitchConfidence >= INVESTOR_PASS_THRESHOLD;
        if (pitchPassed) {
          score += 1000;
          gameAudio.playSfx('match');
        }
      } else {
        pitchStepIdx += 1;
      }
      renderPitchUI();
    },
    onAdvance: () => {
      mode = 'victory';
      screens.renderVictory({
        score,
        onReplay: () => {
          score = 0;
          startCityLevel(0);
        },
        onExit: exitToWebsite,
      });
    },
    onRetryPitch: () => enterInvestorPitch(),
    onExit: exitToWebsite,
  });
}

function showTitleScreen() {
  mode = 'title';
  levelIndex = 0;
  score = 0;
  const cfg = CITY_LEVELS[0];
  levelData = buildCityLevel(scene, cfg, renderer, isSoftwareGl);
  initDustPool();
  player = createLukePlayer(renderer);
  player.reset(0, 10.6);
  player.yaw = 0; // face camera cleanly on title showcase!
  player.targetYaw = 0;
  player.group.rotation.y = 0;
  scene.add(player.group);

  screens.renderTitle({
    onStart: () => {
      gameAudio.ensureContext();
      startCityLevel(0);
    },
    onExit: exitToWebsite,
  });
}

function handleAction() {
  if (!levelData || !player) return;

  // 1) Lost CD Player inspection
  let closestCd = null;
  let closestCdDist = GAME_CONFIG.cdInspectRadius;
  for (const cd of levelData.cdPlayers) {
    const d = Math.hypot(
      cd.group.position.x - player.position.x,
      cd.group.position.z - player.position.z
    );
    if (d < closestCdDist) {
      closestCdDist = d;
      closestCd = cd;
    }
  }
  if (closestCd) {
    const wasNew = !closestCd.inspected;
    closestCd.inspected = true;
    inspectedStems.add(closestCd.id);
    if (wasNew) score += GAME_CONFIG.pointsPerStem;

    const groupCds = levelData.cdPlayers.filter((c) => c.pairGroup === closestCd.pairGroup);
    if (groupCds.every((c) => c.inspected) && !matchedStems.has(closestCd.pairGroup)) {
      matchedStems.add(closestCd.pairGroup);
      score += GAME_CONFIG.pointsPerStemMatch;
      gameAudio.playStemPreview(closestCd.pairGroup, 'both', closestCd.bpm);
      gameAudio.playSfx('match');
      for (const npc of levelData.npcs) {
        if (npc.config.pairGroup === closestCd.pairGroup) {
          npc.revealed = true;
          npc.beacon.material.opacity = 0.3;
        }
      }
      screens.showToast(
        'Stem Match Revealed!',
        closestCd.pairGroup === 'hiphop'
          ? 'Kairo (Rapper) + Jules (Producer) beacon lit!'
          : 'Lovebirds (Singer) + Alfie beacon lit!'
      );
    } else {
      gameAudio.playStemPreview(closestCd.pairGroup, closestCd.stemRole, closestCd.bpm);
      screens.showToast(
        `CD Inspected: ${closestCd.label}`,
        `Find the matching ${closestCd.stemRole === 'vocal' ? 'BEAT' : 'VOCAL'} CD at ${closestCd.bpm} BPM!`
      );
    }
    return;
  }

  // 2) Musician grab / release / rescue
  let closestNpc = null;
  let closestNpcDist = GAME_CONFIG.grabRadius;
  for (const npc of levelData.npcs) {
    if (npc.state === 'paired') continue;
    const d = Math.hypot(
      npc.group.position.x - player.position.x,
      npc.group.position.z - player.position.z
    );
    if (d < closestNpcDist) {
      closestNpcDist = d;
      closestNpc = npc;
    }
  }

  if (closestNpc) {
    if (closestNpc.state === 'snagged' && closestNpc.snaggedBy) {
      closestNpc.snaggedBy.stunTimer = 2.6;
      closestNpc.snaggedBy.carryingNpc = null;
      closestNpc.snaggedBy = null;
      score += GAME_CONFIG.pointsPerRescue;
      gameAudio.playSfx('bump');
      spawnDustBurst(closestNpc.group.position.x, 0, closestNpc.group.position.z, 8);
      screens.showToast('Musician Rescued!', `+${GAME_CONFIG.pointsPerRescue} pts — rival scout stunned`);
    }

    if (closestNpc.state === 'following') {
      closestNpc.state = 'idle';
      player.escorts = player.escorts.filter((n) => n !== closestNpc);
      screens.showToast(`${closestNpc.config.name} paused`, 'Press E to grab again.');
      return;
    }

    if (player.escorts.length >= GAME_CONFIG.maxEscorts) {
      screens.showToast('Already escorting 2 artists', 'Bring them to the LinkedOut Hub!');
      return;
    }

    closestNpc.state = 'following';
    player.escorts.push(closestNpc);
    gameAudio.playSfx('grab');
    screens.showToast(
      `Grabbed ${closestNpc.config.name}`,
      closestNpc.config.partnerId
        ? `Find their match and escort both to the LinkedOut Hub!`
        : 'Escort them to the LinkedOut Hub!'
    );
  }
}

function checkHubDelivery() {
  if (!player || !levelData || player.escorts.length < 2) return;
  const distToHub = Math.hypot(
    player.position.x - levelData.hubPos.x,
    player.position.z - levelData.hubPos.z
  );
  if (distToHub > GAME_CONFIG.hubRadius) return;

  const [a, b] = player.escorts;
  const isCorrectPair = a.config.partnerId === b.id || a.config.pairGroup === b.config.pairGroup;
  const cfg = CITY_LEVELS[levelIndex];

  if (isCorrectPair) {
    const usersPerPair = Math.ceil(cfg.targetUsers / cfg.pairsRequired);
    const stemBonus = matchedStems.has(a.config.pairGroup) ? GAME_CONFIG.pointsPerGenreBonus : 0;
    pairsDone += 1;
    users = Math.min(cfg.targetUsers, users + usersPerPair);
    score += GAME_CONFIG.pointsPerPairMatch + stemBonus;

    gameAudio.playSfx('match');
    spawnDustBurst(levelData.hubPos.x, 0.2, levelData.hubPos.z, 12);
    screens.showToast(
      `Pair Matched! ${a.config.name} + ${b.config.name}`,
      `+${usersPerPair} users · +${GAME_CONFIG.pointsPerPairMatch + stemBonus} pts`
    );

    // Mark both musicians as permanently paired & remove from field (never respawn!)
    [a, b].forEach((npc) => {
      npc.state = 'paired';
      npc.snaggedBy = null;
      npc.revealed = false;
      npc.group.visible = false;
    });

    player.escorts = [];
    if (pairsDone >= cfg.pairsRequired) {
      if (levelIndex === 0) {
        screens.showToast('Tbilisi 100 Users Reached!', 'Entering Investor Pitch Meeting Room...', 2600);
        setTimeout(() => {
          if (mode === 'playing') enterInvestorPitch();
        }, 1200);
      } else if (levelIndex + 1 < CITY_LEVELS.length) {
        screens.showToast(`${cfg.name} Complete!`, `Advancing to ${CITY_LEVELS[levelIndex + 1].name}...`, 2400);
        setTimeout(() => {
          if (mode === 'playing') startCityLevel(levelIndex + 1);
        }, 1300);
      } else {
        mode = 'victory';
        screens.renderVictory({
          score,
          onReplay: () => {
            score = 0;
            startCityLevel(0);
          },
          onExit: exitToWebsite,
        });
      }
    }
  } else {
    score = Math.max(0, score + GAME_CONFIG.pointsPerMismatchPenalty);
    gameAudio.playSfx('warning');
    screens.showToast(
      'Sub-Genre Mismatch!',
      `${a.config.name} & ${b.config.name} want different partners. Check the Lost CDs!`
    );
    [a, b].forEach((npc) => {
      npc.state = 'idle';
      npc.group.position.set(
        npc.group.position.x + (Math.random() > 0.5 ? 3 : -3),
        0,
        npc.group.position.z - 4
      );
    });
    player.escorts = [];
  }
}

function computeContextualPrompt() {
  if (!player || !levelData) return '';
  if (player.escorts.length === 2) {
    const [a, b] = player.escorts;
    const ok = a.config.partnerId === b.id;
    return ok
      ? `Escort ${a.config.name} + ${b.config.name} to the LinkedOut Shipping-Container Hub!`
      : `Mismatch: ${a.config.name} needs ${a.config.pairGroup === 'hiphop' ? 'Jules/Kairo' : 'Lovebirds/Alfie'} — press E to swap.`;
  }
  for (const cd of levelData.cdPlayers) {
    const d = Math.hypot(cd.group.position.x - player.position.x, cd.group.position.z - player.position.z);
    if (d < GAME_CONFIG.cdInspectRadius) {
      return `Inspect ${cd.label} (${cd.inspected ? 'replay stem' : '+' + GAME_CONFIG.pointsPerStem + ' pts'})`;
    }
  }
  for (const npc of levelData.npcs) {
    if (npc.state === 'paired') continue;
    const d = Math.hypot(npc.group.position.x - player.position.x, npc.group.position.z - player.position.z);
    if (d < GAME_CONFIG.grabRadius) {
      if (npc.state === 'snagged') return `Rescue ${npc.config.name} from Rival Scout!`;
      if (npc.state === 'following') return `Pause ${npc.config.name}`;
      return `Grab ${npc.config.name} (${npc.config.role} · ${npc.config.subGenre})`;
    }
  }
  if (player.escorts.length === 1) {
    const n = player.escorts[0];
    return `Find ${n.config.name}'s matching ${n.config.pairGroup === 'hiphop' ? 'Hip-Hop partner' : 'Alt-Pop / UK Garage partner'}!`;
  }
  return '';
}

function forceHudRender() {
  if (mode !== 'playing') return;
  const cfg = CITY_LEVELS[levelIndex];
  const prompt = computeContextualPrompt();
  const state = {
    levelName: cfg.name,
    levelSubtitle: cfg.subtitle,
    users,
    targetUsers: cfg.targetUsers,
    pairsDone,
    pairsRequired: cfg.pairsRequired,
    score,
    rivalStolen,
    escorts: player.escorts,
    inspectedStemsCount: inspectedStems.size,
    matchedStems: Array.from(matchedStems),
    muted: gameAudio.muted,
    cameraLabel: CAMERA_MODES[camModeIdx].label,
    prompt,
  };
  const hash = JSON.stringify([
    state.levelName,
    state.users,
    state.pairsDone,
    state.score,
    state.rivalStolen,
    state.escorts.map((e) => e.id).join(','),
    state.inspectedStemsCount,
    state.matchedStems.join(','),
    state.muted,
    state.cameraLabel,
    state.prompt,
    screens.activeToast?.title || '',
    screens.activeCaption?.speaker || '',
  ]);
  if (hash === lastHudHash) return;
  lastHudHash = hash;

  screens.renderHud(state, {
    onCycleCamera: cycleCamera,
    onToggleMute: () => {
      gameAudio.toggleMute();
      forceHudRender();
    },
    onRestart: () => startCityLevel(levelIndex),
    onExit: exitToWebsite,
    onTouch: (key, isDown) => {
      if (key === 'jump') {
        if (isDown) input.jumpPressed = true;
      } else if (key === 'action') {
        if (isDown) input.actionPressed = true;
      } else {
        input[key] = isDown;
      }
    },
  });
}

// Frame loop with software WebGL pacing guard
const clock = new THREE.Clock();
let frameId = 0;

function afterDraw(cb) {
  const gl = renderer.getContext();
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      frameId = window.setTimeout(poll, 5);
    } else {
      gl.deleteSync(sync);
      frameId = window.setTimeout(cb, 80);
    }
  };
  frameId = window.setTimeout(poll, 5);
}

function tickAnimatedProps(elapsed, dt) {
  const p = levelData?.animatedProps;
  if (!p) return;
  if (p.craneJib) p.craneJib.rotation.y = Math.sin(elapsed * 0.14) * 0.35 + 0.5;
  if (p.craneBeacon) p.craneBeacon.color.setHex(Math.sin(elapsed * 4) > 0 ? 0xff4d4f : 0x7f1d1d);
  if (p.mixerDrum) p.mixerDrum.rotation.y += dt * 1.4;
  if (p.dustPoints) p.dustPoints.rotation.y += dt * 0.015;
}

function tick() {
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;

  if (mode === 'title' && levelData && player) {
    // Showcase Luke's real photo face & detailed 3D puffer outfit in front of construction site
    animateBipedRig(player.rig, 0, true, dt, elapsed);
    tickAnimatedProps(elapsed, dt);
    camera.position.x = Math.sin(elapsed * 0.28) * 3.8;
    camera.position.z = player.position.z + 5.8;
    camera.position.y = 2.7;
    camera.lookAt(0, 1.45, player.position.z);
    levelData.cdPlayers.forEach((cd) => {
      cd.discGroup.rotation.y += dt * 1.6;
    });
  } else if (mode === 'investor' && boardroomData) {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, Math.sin(elapsed * 0.35) * 0.72, 3, dt);
    camera.lookAt(0, 2.25, -2.9);
    boardroomData.investors.forEach((inv, idx) => {
      if (inv.mood === 'good') {
        inv.head.rotation.x = Math.sin(elapsed * 6 + idx) * 0.14;
      } else if (inv.mood === 'bad') {
        inv.head.rotation.y = Math.sin(elapsed * 5 + idx) * 0.16;
      } else {
        inv.head.rotation.x = THREE.MathUtils.damp(inv.head.rotation.x, 0, 5, dt);
        inv.head.rotation.y = THREE.MathUtils.damp(inv.head.rotation.y, 0, 5, dt);
      }
    });
  } else if (mode === 'playing' && levelData && player) {
    const moveRes = updateLuke(
      player,
      input,
      levelData.obstacles,
      dt,
      levelData.halfSize,
      elapsed,
      cameraYawOffset,
      spawnDustBurst
    );
    if (moveRes.jumped) gameAudio.playSfx('jump');

    if (input.actionPressed) {
      input.actionPressed = false;
      handleAction();
    }

    tickAnimatedProps(elapsed, dt);
    updateDustPool(dt);

    // Spin Lost CD Players
    for (const cd of levelData.cdPlayers) {
      cd.discGroup.rotation.y += dt * (cd.inspected ? 3.8 : 1.6);
      cd.discGroup.position.y = 0.94 + Math.sin(elapsed * 2.6 + cd.x) * 0.08;
    }

    // Update escorted musicians with full articulated biped gait & yaw facing!
    player.escorts.forEach((npc, idx) => {
      const targetX = player.position.x - Math.sin(player.yaw) * (1.75 + idx * 1.35) + (idx === 0 ? -0.45 : 0.45);
      const targetZ = player.position.z - Math.cos(player.yaw) * (1.75 + idx * 1.35);
      const prevX = npc.group.position.x;
      const prevZ = npc.group.position.z;

      npc.group.position.x = THREE.MathUtils.damp(prevX, targetX, 5.8, dt);
      npc.group.position.z = THREE.MathUtils.damp(prevZ, targetZ, 5.8, dt);

      const moveDx = npc.group.position.x - prevX;
      const moveDz = npc.group.position.z - prevZ;
      const npcSpeed = Math.hypot(moveDx, moveDz) / Math.max(dt, 0.001);
      if (npcSpeed > 0.3) {
        npc.yaw = Math.atan2(moveDx, moveDz);
        npc.group.rotation.y = npc.yaw;
      }
      animateBipedRig(npc.rig, Math.min(1, npcSpeed / GAME_CONFIG.sprintSpeed), true, dt, elapsed);

      const line = tetherLines[idx];
      if (line) {
        line.visible = true;
        _tetherGeoPts[0].set(player.position.x, player.position.y + 1.05, player.position.z);
        _tetherGeoPts[1].set(npc.group.position.x, 1.05, npc.group.position.z);
        line.geometry.setFromPoints(_tetherGeoPts);
        line.material.color.setHex(npc.config.ringColor);
      }
    });
    for (let i = player.escorts.length; i < tetherLines.length; i++) {
      tetherLines[i].visible = false;
    }

    // Idle breathing, approach greeting voice lines (BEFORE pressing E!), & revealed beacons
    for (const npc of levelData.npcs) {
      if (npc.state === 'paired') continue;

      if (npc.state === 'idle') {
        const dx = player.position.x - npc.group.position.x;
        const dz = player.position.z - npc.group.position.z;
        const dist = Math.hypot(dx, dz);

        // Gently face Luke & speak real voice line on approach (before grabbing!)
        if (dist < 4.8) {
          npc.yaw = Math.atan2(dx, dz);
          npc.group.rotation.y = npc.yaw;
          if (!npc.hasGreeted) {
            npc.hasGreeted = true;
            gameAudio.playVoice(npc.config.audio);
            screens.showCaption(
              `${npc.config.name} (${npc.config.role})`,
              npc.config.transcript,
              npc.config.image
            );
          }
        } else if (dist > 8.5) {
          npc.hasGreeted = false;
        }

        animateBipedRig(npc.rig, 0, true, dt, elapsed);
      } else if (npc.state === 'snagged') {
        animateBipedRig(npc.rig, 0.55, true, dt, elapsed);
      }
      if (npc.revealed) {
        npc.beacon.material.opacity = 0.22 + Math.sin(elapsed * 3.5) * 0.08;
      }
    }

    // Rival startup scout AI + rescue bump check
    for (const rival of levelData.rivals) {
      updateRivalScout(rival, levelData.npcs, levelData.rivalHqPos, dt, levelData.halfSize, (lostNpc) => {
        rivalStolen += 1;
        gameAudio.playSfx('warning');
        screens.showToast('Rival Snagged an Artist!', `${lostNpc.config.name} reset — sprint to grab them first!`);
      });

      const distR = Math.hypot(
        rival.group.position.x - player.position.x,
        rival.group.position.z - player.position.z
      );
      if (distR < 1.9 && rival.carryingNpc && rival.stunTimer <= 0 && player.bumpCooldown <= 0) {
        const rescued = rival.carryingNpc;
        rescued.state = 'idle';
        rescued.snaggedBy = null;
        rival.carryingNpc = null;
        rival.stunTimer = 2.8;
        player.bumpCooldown = 1.0;
        score += GAME_CONFIG.pointsPerRescue;
        gameAudio.playSfx('bump');
        spawnDustBurst(rescued.group.position.x, 0.1, rescued.group.position.z, 10);
        screens.showToast('Intercepted Rival!', `Rescued ${rescued.config.name} (+${GAME_CONFIG.pointsPerRescue} pts)`);
      }
    }

    checkHubDelivery();

    // Smooth camera orbit around Luke based on active mode & drag offset
    const camCfg = CAMERA_MODES[camModeIdx];
    const camX = player.position.x + Math.sin(cameraYawOffset) * camCfg.dist;
    const camZ = player.position.z + Math.cos(cameraYawOffset) * camCfg.dist;
    _camTarget.set(camX, player.position.y + camCfg.height, camZ);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTarget.x, 6.2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTarget.y, 6.2, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTarget.z, 6.2, dt);
    _lookTarget.set(player.position.x, player.position.y + camCfg.lookY, player.position.z);
    camera.lookAt(_lookTarget);

    forceHudRender();
  }

  renderer.render(scene, camera);
  if (isSoftwareGl) afterDraw(tick);
  else frameId = requestAnimationFrame(tick);
}

showTitleScreen();
tick();

window.addEventListener('beforeunload', () => {
  cancelAnimationFrame(frameId);
  clearTimeout(frameId);
  gameAudio.stopVoice();
  gameAudio.stopStem();
  renderer.dispose();
});
