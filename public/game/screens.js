import { ASSETS, BUDGET_ASK } from './settings.js';

/**
 * Manages all UI overlays and screens cleanly above the Three.js canvas:
 * Title screen, HUD, voice captions, checkpoint toasts, Investor Pitch Deck,
 * level completion, and retry/victory screens.
 */
export class GameScreens {
  constructor(rootEl) {
    this.root = rootEl;
    this.toastTimer = null;
    this.captionTimer = null;
    this.activeToast = null;
    this.activeCaption = null;
  }

  clear() {
    this.root.innerHTML = '';
  }

  renderTitle({ onStart, onExit }) {
    const cast = [
      ASSETS.musicians.rapper,
      ASSETS.musicians.producer,
      ASSETS.musicians.lovebirds,
      ASSETS.musicians.mate,
    ];

    this.root.innerHTML = `
      <div class="screen-overlay">
        <div class="screen-card">
          <div class="title-hero">
            <img class="title-portrait" src="${ASSETS.luke.image}" alt="Luke main character" />
            <div style="display:flex;flex-direction:column;gap:8px;">
              <span class="hud-kicker">3D Startup Adventure · Level 1: Tbilisi</span>
              <h1>Linked<span>OUT</span> 3D</h1>
              <p>
                Play as <strong>Luke</strong>. Scout musicians, inspect lost CD players for isolated vocal &amp; beat stems,
                grab matching pairs before rival startups snag them, and hit <strong>100 Tbilisi users</strong> to unlock the <strong>$25,000 Investor Pitch Room</strong>.
              </p>
            </div>
          </div>

          <div class="cast-row">
            ${cast
              .map(
                (m) => `
              <div class="cast-item">
                <img src="${m.image}" alt="${m.name}" />
                <div class="name">${m.name}</div>
                <div class="role">${m.role}</div>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="controls-grid">
            <div class="control-line"><span>Move Luke</span><span class="key-badge">WASD / Arrows</span></div>
            <div class="control-line"><span>Sprint</span><span class="key-badge">Shift</span></div>
            <div class="control-line"><span>Jump over barriers</span><span class="key-badge">Space</span></div>
            <div class="control-line"><span>Grab / Inspect CD</span><span class="key-badge">E or F</span></div>
            <div class="control-line"><span>Switch Camera</span><span class="key-badge">C</span></div>
            <div class="control-line"><span>Orbit Camera</span><span class="key-badge">Drag Mouse</span></div>
          </div>

          <div class="card-footer">
            <button class="btn" id="btn-exit-site" type="button">Back to Website</button>
            <button class="btn btn-primary btn-lg" id="btn-play" type="button">Enter Construction Site</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-play').addEventListener('click', onStart);
    this.root.querySelector('#btn-exit-site').addEventListener('click', onExit);
  }

  renderHud(state, handlers) {
    const pct = Math.min(100, Math.round((state.users / state.targetUsers) * 100));
    const escortHtml =
      state.escorts.length === 0
        ? `<span class="escort-item" style="color:var(--outline);">Following: None — press E near musicians</span>`
        : state.escorts
            .map(
              (n) => `
            <span class="escort-item">
              <span class="dot-swatch" style="background:#${n.config.ringColor.toString(16).padStart(6, '0')}"></span>
              ${n.config.name} (${n.config.role})
            </span>
          `
            )
            .join('<span class="escort-sep">+</span>');

    const stemHtml = state.matchedStems.length
      ? state.matchedStems
          .map(
            (g) =>
              `<span class="stem-item matched">${g === 'hiphop' ? 'Kairo + Jules (92 BPM)' : 'Lovebirds + Alfie (112 BPM)'} Revealed</span>`
          )
          .join('')
      : `<span class="stem-item">CD Stems: ${state.inspectedStemsCount}/4 inspected</span>`;

    const captionHtml = this.activeCaption
      ? `
        <div class="voice-caption">
          <img class="voice-avatar" src="${this.activeCaption.image}" alt="${this.activeCaption.speaker}" />
          <div class="voice-body">
            <div class="voice-speaker">${this.activeCaption.speaker}</div>
            <div class="voice-text">"${this.activeCaption.text}"</div>
          </div>
        </div>
      `
      : '';

    const toastHtml = this.activeToast
      ? `
        <div class="checkpoint-toast">
          <div class="title">${this.activeToast.title}</div>
          <div class="sub">${this.activeToast.sub}</div>
        </div>
      `
      : '';

    this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-panel interactive">
          <div class="hud-row">
            <span class="hud-title">${state.levelName}</span>
            <span class="hud-kicker">${state.levelSubtitle}</span>
          </div>
          <div class="hud-row">
            <div class="hud-stat">
              <span class="hud-stat-label">Users</span>
              <span class="hud-stat-val accent">${state.users} / ${state.targetUsers}</span>
            </div>
            <div class="progress-track" aria-label="User quota progress">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-label">Pairs</span>
              <span class="hud-stat-val">${state.pairsDone} / ${state.pairsRequired}</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-label">Score</span>
              <span class="hud-stat-val success">${state.score}</span>
            </div>
            ${
              state.rivalStolen > 0
                ? `<div class="hud-stat">
                    <span class="hud-stat-label">Lost</span>
                    <span class="hud-stat-val danger">${state.rivalStolen}</span>
                  </div>`
                : ''
            }
          </div>
        </div>

        <div class="hud-actions interactive">
          <button class="btn btn-sm" id="hud-cam" type="button">Cam: ${state.cameraLabel}</button>
          <button class="btn btn-sm" id="hud-mute" type="button">${state.muted ? 'Unmute' : 'Audio On'}</button>
          <button class="btn btn-sm" id="hud-restart" type="button">Restart</button>
          <button class="btn btn-sm" id="hud-exit" type="button">Exit</button>
        </div>
      </div>

      ${toastHtml}

      <div class="hud-bottom">
        ${captionHtml}

        ${
          state.prompt
            ? `<div class="prompt-bar interactive">
                <span class="key-badge">E</span>
                <span class="prompt-text">${state.prompt}</span>
              </div>`
            : ''
        }

        <div class="escort-strip">
          ${escortHtml}
          <span class="escort-sep">|</span>
          <div class="stem-badge-row">${stemHtml}</div>
        </div>
      </div>

      <div class="touch-controls">
        <div class="touch-group">
          <button class="touch-btn" data-touch="left" type="button">L</button>
          <button class="touch-btn" data-touch="up" type="button">U</button>
          <button class="touch-btn" data-touch="down" type="button">D</button>
          <button class="touch-btn" data-touch="right" type="button">R</button>
        </div>
        <div class="touch-group">
          <button class="touch-btn" data-touch="sprint" type="button">Run</button>
          <button class="touch-btn" data-touch="jump" type="button">Jump</button>
          <button class="touch-btn" data-touch="action" type="button">Grab</button>
        </div>
      </div>
    `;

    this.root.querySelector('#hud-cam').addEventListener('click', handlers.onCycleCamera);
    this.root.querySelector('#hud-mute').addEventListener('click', handlers.onToggleMute);
    this.root.querySelector('#hud-restart').addEventListener('click', handlers.onRestart);
    this.root.querySelector('#hud-exit').addEventListener('click', handlers.onExit);

    // Wire touch controls
    this.root.querySelectorAll('[data-touch]').forEach((btn) => {
      const key = btn.getAttribute('data-touch');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handlers.onTouch(key, true);
      });
      btn.addEventListener('pointerup', (e) => {
        e.preventDefault();
        handlers.onTouch(key, false);
      });
      btn.addEventListener('pointercancel', () => handlers.onTouch(key, false));
    });
  }

  showToast(title, sub, durationMs = 2800) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.activeToast = { title, sub };
    this.toastTimer = setTimeout(() => {
      this.activeToast = null;
    }, durationMs);
  }

  showCaption(speaker, text, image, durationMs = 4200) {
    if (this.captionTimer) clearTimeout(this.captionTimer);
    this.activeCaption = { speaker, text, image };
    this.captionTimer = setTimeout(() => {
      this.activeCaption = null;
    }, durationMs);
  }

  renderInvestorPitch({
    step,
    stepIndex,
    totalSteps,
    confidence,
    feedback,
    finished,
    passed,
    nextCityName,
    onPickOption,
    onAdvance,
    onRetryPitch,
    onExit,
  }) {
    const budgetHtml = step?.showBudget
      ? `
        <div class="budget-grid">
          ${BUDGET_ASK.items
            .map(
              (item) => `
            <div class="budget-cell">
              <span class="label">${item.label}</span>
              <span class="amt">$${item.amount.toLocaleString()}</span>
              <span class="pct">${item.pct}% of $${BUDGET_ASK.total.toLocaleString()}</span>
            </div>
          `
            )
            .join('')}
        </div>
      `
      : '';

    this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-panel interactive">
          <span class="hud-kicker">LEVEL GATE · INVESTOR BOARDROOM</span>
          <span class="hud-title">Seed Round Pitch — $${BUDGET_ASK.total.toLocaleString()} Ask</span>
        </div>
        <div class="hud-actions interactive">
          <button class="btn btn-sm" id="pitch-exit" type="button">Exit to Website</button>
        </div>
      </div>

      <div class="pitch-dock">
        <div class="pitch-header">
          <div style="display:flex;flex-direction:column;gap:4px;flex:1;">
            <span class="hud-kicker">
              ${finished ? 'INVESTOR DECISION' : `${step.title} · Step ${stepIndex + 1} of ${totalSteps}`}
            </span>
            <div class="pitch-question">
              ${
                finished
                  ? passed
                    ? `Funded! Investors approved the $${BUDGET_ASK.total.toLocaleString()} round.`
                    : 'Not quite funded yet. Tighten your positioning and re-pitch.'
                  : step.investorLine
              }
            </div>
            ${feedback ? `<div class="pitch-sub" style="color:var(--primary);">${feedback}</div>` : ''}
          </div>
          <div class="pitch-meter-wrap">
            <span class="hud-stat-label">Investor Confidence</span>
            <span class="hud-stat-val ${confidence >= 70 ? 'success' : confidence >= 45 ? '' : 'danger'}">
              ${confidence}% / 70% needed
            </span>
            <div class="progress-track" style="width:160px;">
              <div class="progress-fill" style="width:${Math.max(0, Math.min(100, confidence))}%;"></div>
            </div>
          </div>
        </div>

        ${budgetHtml}

        ${
          finished
            ? `<div class="card-footer">
                <span class="pitch-sub">
                  ${
                    passed
                      ? 'New city opportunities unlocked: <strong>Berlin, London &amp; Atlanta</strong>.'
                      : 'Tip: Focus on genre/sub-genre stem matching and the exact $25,000 budget split.'
                  }
                </span>
                <div style="display:flex;gap:8px;">
                  ${
                    passed
                      ? `<button class="btn btn-primary btn-lg" id="pitch-advance" type="button">Finish Pitch &amp; View Cities</button>`
                      : `<button class="btn btn-primary btn-lg" id="pitch-retry" type="button">Re-Pitch Investors</button>`
                  }
                </div>
              </div>`
            : `<div class="pitch-options">
                ${step.options
                  .map(
                    (opt, idx) => `
                  <button class="pitch-option" data-opt="${idx}" type="button">
                    <strong>${opt.label}</strong>
                    <span>${opt.detail}</span>
                  </button>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>
    `;

    this.root.querySelector('#pitch-exit').addEventListener('click', onExit);
    if (finished) {
      const adv = this.root.querySelector('#pitch-advance');
      if (adv) adv.addEventListener('click', onAdvance);
      const ret = this.root.querySelector('#pitch-retry');
      if (ret) ret.addEventListener('click', onRetryPitch);
    } else {
      this.root.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onPickOption(Number(btn.getAttribute('data-opt')));
        });
      });
    }
  }

  renderVictory({ score, onReplay, onExit }) {
    this.root.innerHTML = `
      <div class="screen-overlay">
        <div class="screen-card" style="text-align:center;align-items:center;">
          <span class="hud-kicker">ROUND FUNDED · END OF DEMO</span>
          <h1>Linked<span>OUT</span> Goes Global!</h1>
          <p>
            You paired the first 100 musicians in Tbilisi and won the <strong>$25,000 Seed Round</strong>.
            The story continues—global expansion possibilities are now open:
          </p>
          <div style="padding:14px 28px;border-radius:10px;background:#15121b;border:1px solid var(--primary);">
            <div class="hud-stat-label">Final Score</div>
            <div class="hud-stat-val success" style="font-size:32px;">${score}</div>
          </div>
          <div class="expansion-section">
            <span class="hud-stat-label">Next City Possibilities</span>
            <div class="city-buttons-row">
              <button class="btn btn-city" type="button">Berlin</button>
              <button class="btn btn-city" type="button">London</button>
              <button class="btn btn-city" type="button">Atlanta</button>
            </div>
          </div>
          <div class="card-footer" style="justify-content:center;width:100%;">
            <button class="btn" id="vic-exit" type="button">Back to Website</button>
            <button class="btn btn-primary btn-lg" id="vic-replay" type="button">Play Again</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#vic-replay').addEventListener('click', onReplay);
    this.root.querySelector('#vic-exit').addEventListener('click', onExit);
  }
}
