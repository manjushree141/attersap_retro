/**
 * Daytime 8-Bit Arcade Monitor Animation
 * Original, Nintendo-safe pixel art scene:
 * Sam (plumber / small-business owner in plain red cap & blue overalls, no emblems)
 * battles waves of flying invoices/paperwork and gets tired until Atter-Bot
 * flies in to zap and sync everything cleanly, then loops seamlessly.
 */

const WIDTH = 320;
const HEIGHT = 200;
const GROUND_Y = 156;
const LOOP_DURATION = 11.4; // seconds per full loop

const C = {
  ink: '#15152E',
  cream: '#FFF6DF',
  white: '#FFFFFF',
  gold: '#FFD000',
  coral: '#FF4D2E',
  coralDark: '#C93016',
  cyan: '#22D3EE',
  mint: '#10E89B',
  cobalt: '#1E5EFF',
  cobaltDark: '#133EB3',
  skin: '#FFD1A9',
  skinShade: '#E8AC7E',
  hair: '#5A3820',
  steel: '#B8C4D9',
  steelDark: '#7D8AA3',
  grassTop: '#7EE081',
  grassMid: '#31B854',
  dirt: '#D89B64',
  dirtDark: '#B37542',
  hill: '#56C870',
  hillDark: '#38A855',
};

// 14x16 Hero Sprite ("Sam" - plain red cap, clean-shaven face, blue overalls)
// Legend:
// . = transparent
// K = ink (#15152E)
// R = red cap/shirt trim (#FF4D2E)
// r = red shade (#C93016)
// H = hair (#5A3820)
// S = skin (#FFD1A9)
// s = skin shade (#E8AC7E)
// W = white/cream shirt (#FFF6DF)
// B = blue overalls (#1E5EFF)
// b = blue shade (#133EB3)
// G = gold button (#FFD000)
const HERO_PALETTE = {
  K: C.ink,
  R: C.coral,
  r: C.coralDark,
  H: C.hair,
  S: C.skin,
  s: C.skinShade,
  W: C.cream,
  B: C.cobalt,
  b: C.cobaltDark,
  G: C.gold,
};

const HERO_STAND = [
  '....KKKKKK....',
  '...KRRRRRRK...',
  '..KRRRRRRRRrK.',
  '..KHHHHHHHHKK.',
  '.KHSSSSKSSKSK.',
  '.KHSSSSSSSSSK.',
  '..KSSSSssSSK..',
  '...KKKKKKKK...',
  '..KWWBBBBWWK..',
  '.KWWKGBBBGKWWK',
  '.KSSKBBBBBBKSS',
  '..KKKBBBBBBKKK',
  '...KBBBBBBBBK.',
  '...KBBb..bBBK.',
  '..KKKK....KKKK',
  '.KKKKK....KKKK',
];

const HERO_SWING = [
  '....KKKKKK....',
  '...KRRRRRRK...',
  '..KRRRRRRRRrK.',
  '..KHHHHHHHHKK.',
  '.KHSSSSKSSKSK.',
  '.KHSSSSSSSSSK.',
  '..KSSSSssSSK..',
  '...KKKKKKKK...',
  '..KWWBBBBWWKK.',
  '.KWWKGBBBGKSSK',
  '.KSSKBBBBBBKK.',
  '..KKKBBBBBBK..',
  '...KBBBBBBBBK.',
  '..KBBb....bBBK',
  '.KKKK......KKK',
  'KKKKK......KKK',
];

const HERO_TIRED = [
  '..............',
  '..............',
  '....KKKKKK....',
  '...KRRRRRRK...',
  '..KRRRRRRRRrK.',
  '..KHHHHHHHHKK.',
  '.KHSSSKSSKSSK.',
  '.KHSSSSSSSSSK.',
  '..KSSSSssSSK..',
  '..KKKKKKKKKK..',
  '.KWWBBBBBBWWK.',
  '.KSSKGBBBGKSSK',
  '..KKKBBBBBBKKK',
  '..KBBBB..BBBBK',
  '.KKKKK....KKKK',
  '..............',
];

const HERO_CHEER = [
  '.KK........KK.',
  'KSSK.KKKK.KSSK',
  '.KWWKRRRRKWWK.',
  '..KKRRRRRRrKK.',
  '...KHHHHHHKK..',
  '..KHSSKSSKSSK.',
  '..KHSSSSSSSSK.',
  '...KSSSSssSK..',
  '...KKKKKKKKK..',
  '..KWWBBBBBBWWK',
  '...KKGBBBBGKK.',
  '...KBBBBBBBBK.',
  '...KBBb..bBBK.',
  '...KKK....KKK.',
  '..KKKK....KKKK',
  '..............',
];

// 16x16 Atter-Bot sprite matching site logo
const BOT_PALETTE = {
  K: C.ink,
  R: C.coral,
  W: C.white,
  C: C.cyan,
  G: C.gold,
  M: C.mint,
};

const BOT_SPRITE = [
  '.......RR.......',
  '.......KK.......',
  '.......KK.......',
  '...KKKKKKKKKK...',
  '...KWWWWWWWWK...',
  '...KWCCWWCCWK...',
  '...KWWWWWWWWK...',
  '...KKKKKKKKKK...',
  '..KKKKKKKKKKKK..',
  '.RKGMMMMMMMMGKR.',
  '.RKGGGGGGGGGGKR.',
  '.RKGGGGGGGGGGKR.',
  '..KKKKKKKKKKKK..',
  '....KKK..KKK....',
  '....KKK..KKK....',
  '................',
];

function drawPixelSprite(ctx, rows, palette, x, y, scale, flipX = false) {
  const px = Math.round(x);
  const py = Math.round(y);
  const h = rows.length;
  const w = rows[0].length;
  for (let row = 0; row < h; row++) {
    const line = rows[row];
    for (let col = 0; col < w; col++) {
      const ch = line[col];
      if (ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawCol = flipX ? w - 1 - col : col;
      ctx.fillRect(px + drawCol * scale, py + row * scale, scale, scale);
    }
  }
}

function drawWrench(ctx, x, y, raised = false) {
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.fillStyle = C.ink;
  if (raised) {
    ctx.fillRect(px, py - 14, 6, 16);
    ctx.fillRect(px - 3, py - 18, 12, 6);
    ctx.fillStyle = C.steel;
    ctx.fillRect(px + 2, py - 12, 2, 12);
    ctx.fillRect(px - 1, py - 16, 8, 3);
    ctx.fillStyle = C.ink;
    ctx.fillRect(px + 2, py - 17, 2, 3);
  } else {
    ctx.fillRect(px, py, 16, 6);
    ctx.fillRect(px + 12, py - 3, 7, 12);
    ctx.fillStyle = C.steel;
    ctx.fillRect(px + 2, py + 2, 12, 2);
    ctx.fillRect(px + 14, py - 1, 4, 8);
    ctx.fillStyle = C.ink;
    ctx.fillRect(px + 16, py + 1, 3, 4);
  }
}

function drawPaperEnemy(ctx, x, y, wingUp, label = 'PDF') {
  const px = Math.round(x);
  const py = Math.round(y);

  // Little paper wings
  ctx.fillStyle = C.white;
  if (wingUp) {
    ctx.fillRect(px + 5, py - 5, 6, 5);
    ctx.fillStyle = C.ink;
    ctx.fillRect(px + 5, py - 6, 6, 1);
    ctx.fillRect(px + 4, py - 5, 1, 5);
    ctx.fillRect(px + 11, py - 5, 1, 5);
  } else {
    ctx.fillRect(px + 5, py + 1, 6, 4);
  }

  // Document card
  ctx.fillStyle = C.ink;
  ctx.fillRect(px, py, 20, 22);
  ctx.fillStyle = C.white;
  ctx.fillRect(px + 2, py + 2, 16, 18);

  // Coral urgency strip
  ctx.fillStyle = C.coral;
  ctx.fillRect(px + 4, py + 4, 12, 4);

  // Angry pixel eyes on bill
  ctx.fillStyle = C.ink;
  ctx.fillRect(px + 5, py + 10, 3, 3);
  ctx.fillRect(px + 12, py + 10, 3, 3);
  ctx.fillRect(px + 6, py + 15, 8, 2);

  // Tiny tag above when space allows
  if (label) {
    ctx.fillStyle = C.ink;
    ctx.font = 'bold 7px monospace';
    ctx.fillText(label, px + 3, py - 2);
  }
}

function drawPaperStack(ctx, x, y, count) {
  for (let i = 0; i < count; i++) {
    const sy = y - i * 6;
    const sx = x + ((i % 2) * 3 - 1);
    ctx.fillStyle = C.ink;
    ctx.fillRect(sx, sy, 26, 7);
    ctx.fillStyle = i % 2 === 0 ? C.white : C.cream;
    ctx.fillRect(sx + 2, sy + 2, 22, 3);
    ctx.fillStyle = C.coral;
    ctx.fillRect(sx + 4, sy + 2, 5, 3);
  }
}

function drawSyncedToken(ctx, x, y) {
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.fillStyle = C.ink;
  ctx.fillRect(px, py, 16, 16);
  ctx.fillStyle = C.mint;
  ctx.fillRect(px + 2, py + 2, 12, 12);
  // Checkmark pixels
  ctx.fillStyle = C.ink;
  ctx.fillRect(px + 4, py + 8, 2, 2);
  ctx.fillRect(px + 6, py + 10, 2, 2);
  ctx.fillRect(px + 8, py + 8, 2, 2);
  ctx.fillRect(px + 10, py + 6, 2, 2);
}

function drawSpeechTag(ctx, x, y, text, bg = C.white) {
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.font = 'bold 8px monospace';
  const tw = ctx.measureText(text).width;
  const w = Math.ceil(tw) + 10;
  const h = 15;

  // Hard pixel shadow
  ctx.fillStyle = C.ink;
  ctx.fillRect(px + 2, py + 2, w, h);
  ctx.fillRect(px, py, w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
  ctx.fillStyle = C.ink;
  ctx.fillText(text, px + 5, py + 10);
}

function drawBackdrop(ctx, t) {
  // Stepped daytime sky bands
  const skyBands = ['#6AD8FF', '#8EE3FF', '#B2EEFF', '#D9F9FF'];
  const bandH = Math.ceil(GROUND_Y / skyBands.length);
  skyBands.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, idx * bandH, WIDTH, bandH + 1);
  });

  // Sun in upper-left
  ctx.fillStyle = C.gold;
  ctx.fillRect(22, 16, 18, 18);
  ctx.fillStyle = '#FFE875';
  ctx.fillRect(25, 19, 12, 12);

  // Drifting pixel clouds
  const c1x = ((t * 14) % (WIDTH + 70)) - 50;
  const c2x = (((t * 10) + 160) % (WIDTH + 70)) - 50;
  drawCloud(ctx, c1x, 22, 1);
  drawCloud(ctx, c2x, 46, 0.8);

  // Original stepped geometric pixel hills (no Mario eyes/pipes)
  ctx.fillStyle = C.hillDark;
  ctx.fillRect(10, GROUND_Y - 26, 68, 26);
  ctx.fillRect(24, GROUND_Y - 38, 40, 12);
  ctx.fillStyle = C.hill;
  ctx.fillRect(14, GROUND_Y - 24, 60, 24);
  ctx.fillRect(28, GROUND_Y - 35, 32, 11);

  ctx.fillStyle = C.hillDark;
  ctx.fillRect(184, GROUND_Y - 20, 92, 20);
  ctx.fillRect(204, GROUND_Y - 32, 52, 12);
  ctx.fillStyle = C.hill;
  ctx.fillRect(188, GROUND_Y - 18, 84, 18);
  ctx.fillRect(208, GROUND_Y - 29, 44, 11);

  // Small pixel "DONE" mailbox/hub on far right
  ctx.fillStyle = C.ink;
  ctx.fillRect(274, GROUND_Y - 34, 34, 34);
  ctx.fillStyle = C.surface || C.white;
  ctx.fillRect(276, GROUND_Y - 32, 30, 30);
  ctx.fillStyle = C.mint;
  ctx.fillRect(278, GROUND_Y - 30, 26, 9);
  ctx.fillStyle = C.ink;
  ctx.font = 'bold 7px monospace';
  ctx.fillText('SYNC', 281, GROUND_Y - 23);
  ctx.fillRect(281, GROUND_Y - 16, 20, 3);
  ctx.fillRect(281, GROUND_Y - 10, 14, 3);

  // Ground grass + brick tiles
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, GROUND_Y, WIDTH, 3);
  ctx.fillStyle = C.grassTop;
  ctx.fillRect(0, GROUND_Y + 3, WIDTH, 8);
  ctx.fillStyle = C.grassMid;
  ctx.fillRect(0, GROUND_Y + 11, WIDTH, 5);
  ctx.fillStyle = C.dirt;
  ctx.fillRect(0, GROUND_Y + 16, WIDTH, HEIGHT - GROUND_Y - 16);

  // Brick seams
  ctx.fillStyle = C.dirtDark;
  for (let gx = 0; gx < WIDTH; gx += 24) {
    ctx.fillRect(gx, GROUND_Y + 16, 2, 14);
    ctx.fillRect(gx + 12, GROUND_Y + 30, 2, 14);
  }
  ctx.fillRect(0, GROUND_Y + 28, WIDTH, 2);
}

function drawCloud(ctx, x, y, scale) {
  const px = Math.round(x);
  const py = Math.round(y);
  const w = Math.round(38 * scale);
  const h = Math.round(12 * scale);
  ctx.fillStyle = C.white;
  ctx.fillRect(px, py + 4, w, h);
  ctx.fillRect(px + Math.round(8 * scale), py, Math.round(20 * scale), Math.round(8 * scale));
}

export function initArcadeMonitor() {
  const canvas = document.getElementById('arcadeCanvas');
  const cabinet = document.getElementById('cabinet');
  const toggleBtn = document.getElementById('toggleAnimBtn');
  const replayBtn = document.getElementById('replayAnimBtn');
  const levelEl = document.getElementById('cabinetLevel');
  const heartsEl = document.getElementById('cabinetHearts');
  const statEl = document.getElementById('cabinetStat');

  if (!canvas || !cabinet) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPaused = prefersReducedMotion;
  // Default to the crisp "Atter-Bot zapping & clearing" keyframe if reduced motion is enabled
  let elapsed = prefersReducedMotion ? 7.2 : 0;
  let lastTs = null;
  let rafId = null;

  const syncControlsUI = () => {
    cabinet.classList.toggle('is-paused', isPaused);
    if (toggleBtn) {
      toggleBtn.textContent = isPaused ? 'PLAY' : 'PAUSE';
      toggleBtn.classList.toggle('active', !isPaused);
    }
  };

  const updateHud = (phase) => {
    if (!levelEl || !heartsEl || !statEl) return;
    if (phase === 'wave1') {
      levelEl.textContent = 'STAGE 01: INVOICE RUSH';
      heartsEl.innerHTML = '&#9829; &#9829; &#9829; STAMINA';
      heartsEl.style.color = 'var(--gold)';
      statEl.textContent = 'SAM TRIES TO KEEP UP BY HAND...';
    } else if (phase === 'tired') {
      levelEl.textContent = 'ALERT: PAPERWORK OVERLOAD';
      heartsEl.innerHTML = '&#9829; &#9825; &#9825; TIRED!';
      heartsEl.style.color = 'var(--coral)';
      statEl.textContent = 'TOO MANY BILLS, LEADS & PDFS!';
    } else if (phase === 'zap') {
      levelEl.textContent = 'PLAYER 2: ATTER-BOT ARRIVES!';
      heartsEl.innerHTML = '&#9829; &#9829; &#9829; ZAP ON';
      heartsEl.style.color = 'var(--cyan)';
      statEl.textContent = 'ZAPPING & SYNCING INTO APPS...';
    } else {
      levelEl.textContent = 'WAVE CLEARED · 0 BUSYWORK';
      heartsEl.innerHTML = '&#9829; &#9829; &#9829; AUTO ON';
      heartsEl.style.color = 'var(--mint)';
      statEl.textContent = 'SAVING ~20 HRS / WK AUTOMATICALLY';
    }
  };

  let lastHudPhase = '';

  const renderFrame = (timeSec) => {
    const t = timeSec % LOOP_DURATION;
    drawBackdrop(ctx, timeSec);

    const heroX = 28;
    const heroBaseY = GROUND_Y - 16 * 3;
    const wingUp = Math.floor(t * 6) % 2 === 0;

    let phase = 'wave1';
    if (t >= 2.8 && t < 5.6) phase = 'tired';
    else if (t >= 5.6 && t < 8.8) phase = 'zap';
    else if (t >= 8.8) phase = 'clear';

    if (phase !== lastHudPhase) {
      lastHudPhase = phase;
      updateHud(phase);
    }

    // Phase 1: Wave 1 - Sam fighting incoming bills (0 - 2.8s)
    if (phase === 'wave1') {
      const swing = Math.floor(t * 5) % 2 === 0;
      const bobY = swing ? -2 : 0;
      drawPixelSprite(ctx, swing ? HERO_SWING : HERO_STAND, HERO_PALETTE, heroX, heroBaseY + bobY, 3);
      drawWrench(ctx, heroX + (swing ? 40 : 34), heroBaseY + 26 + bobY, !swing);

      const enemies = [
        { x: 250 - t * 44, y: 84 + Math.sin(t * 5) * 6, label: 'PDF' },
        { x: 295 - t * 48, y: 112 + Math.cos(t * 4) * 5, label: 'BILL' },
        { x: 330 - t * 40, y: 66 + Math.sin(t * 6) * 5, label: 'LEAD' },
      ];
      enemies.forEach((e) => {
        if (e.x > 68 && e.x < WIDTH - 20) {
          drawPaperEnemy(ctx, e.x, e.y, wingUp, e.label);
        }
      });

      if (t > 0.6) {
        drawSpeechTag(ctx, heroX + 4, heroBaseY - 22, 'HOLD ON!', C.gold);
      }
      drawPaperStack(ctx, 84, GROUND_Y - 7, Math.min(3, Math.floor(t * 1.4) + 1));
    }

    // Phase 2: Overwhelmed & Tired (2.8 - 5.6s)
    else if (phase === 'tired') {
      const localT = t - 2.8;
      const pantY = Math.floor(localT * 3) % 2 === 0 ? 1 : 0;
      drawPixelSprite(ctx, HERO_TIRED, HERO_PALETTE, heroX, heroBaseY + pantY, 3);

      // Sweat drops popping off Sam's head
      const sweatOffset = (localT * 18) % 12;
      ctx.fillStyle = C.cyan;
      ctx.fillRect(heroX + 44, heroBaseY + 8 - sweatOffset, 3, 5);
      ctx.fillRect(heroX - 4, heroBaseY + 14 - sweatOffset * 0.7, 3, 4);

      // Rising paperwork stack + swarming bills
      drawPaperStack(ctx, 82, GROUND_Y - 7, Math.min(7, 3 + Math.floor(localT * 1.8)));
      const swarm = [
        { x: 180 - localT * 24, y: 74 + Math.sin(t * 5) * 6, label: 'QUOTE' },
        { x: 228 - localT * 20, y: 102 + Math.cos(t * 5) * 6, label: 'XERO' },
        { x: 258 - localT * 18, y: 58 + Math.sin(t * 4) * 5, label: 'GMAIL' },
      ];
      swarm.forEach((e) => drawPaperEnemy(ctx, e.x, e.y, wingUp, e.label));

      drawSpeechTag(ctx, heroX + 2, heroBaseY - 22, 'WHEW... TOO MANY!', C.cream);
    }

    // Phase 3: Atter-Bot Arrives & Zaps Paperwork (5.6 - 8.8s)
    else if (phase === 'zap') {
      const localT = t - 5.6;
      const heroHappy = localT > 1.2;
      drawPixelSprite(ctx, heroHappy ? HERO_STAND : HERO_TIRED, HERO_PALETTE, heroX, heroBaseY, 3);

      // Bot drops in from top-right to hover at (184, 54)
      const dropProgress = Math.min(1, localT / 0.65);
      const botX = 250 - dropProgress * 76;
      const botY = 12 + dropProgress * 40 + Math.sin(localT * 6) * 3;

      drawPixelSprite(ctx, BOT_SPRITE, BOT_PALETTE, botX, botY, 3);
      drawSpeechTag(ctx, botX - 6, botY - 20, 'ZAP! I GOT THIS', C.mint);

      const targets = [
        { x: 118, y: 114, zapAt: 0.7, label: 'BILL' },
        { x: 152, y: 82, zapAt: 1.25, label: 'PDF' },
        { x: 124, y: 132, zapAt: 1.8, label: 'QUOTE' },
        { x: 214, y: 78, zapAt: 2.3, label: 'LEAD' },
      ];

      // Remaining stack shrinks as zapped
      const stackRemaining = Math.max(0, 6 - Math.floor(localT * 2.4));
      if (stackRemaining > 0) {
        drawPaperStack(ctx, 82, GROUND_Y - 7, stackRemaining);
      }

      targets.forEach((tgt, idx) => {
        if (localT < tgt.zapAt) {
          drawPaperEnemy(ctx, tgt.x, tgt.y + Math.sin(t * 5 + idx) * 4, wingUp, tgt.label);
        } else if (localT < tgt.zapAt + 0.45) {
          // Crisp cyan/mint zap beam from bot to target
          const beamOriginX = botX + 12;
          const beamOriginY = botY + 24;
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(beamOriginX, beamOriginY);
          ctx.lineTo(tgt.x + 10, tgt.y + 10);
          ctx.stroke();

          ctx.strokeStyle = C.cyan;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(beamOriginX, beamOriginY);
          ctx.lineTo(tgt.x + 10, tgt.y + 10);
          ctx.stroke();

          // Pixel impact spark
          ctx.fillStyle = C.gold;
          ctx.fillRect(tgt.x + 2, tgt.y + 2, 14, 14);
          ctx.fillStyle = C.mint;
          ctx.fillRect(tgt.x + 5, tgt.y + 5, 8, 8);
        } else {
          // Flies cleanly as a synced green token into the SYNC box on the right
          const flyProgress = Math.min(1, (localT - (tgt.zapAt + 0.45)) / 0.8);
          const sx = tgt.x + (278 - tgt.x) * flyProgress;
          const sy = tgt.y + (GROUND_Y - 26 - tgt.y) * flyProgress;
          if (flyProgress < 0.98) {
            drawSyncedToken(ctx, sx, sy);
          }
        }
      });
    }

    // Phase 4: Clear & Victory Loop Reset (8.8 - 11.4s)
    else {
      const localT = t - 8.8;
      const jumpY = Math.abs(Math.sin(localT * 5)) * -10;
      drawPixelSprite(ctx, HERO_CHEER, HERO_PALETTE, heroX, heroBaseY + jumpY, 3);
      drawWrench(ctx, heroX + 42, heroBaseY + 14 + jumpY, true);

      const botHover = Math.sin(localT * 5) * 4;
      drawPixelSprite(ctx, BOT_SPRITE, BOT_PALETTE, 168, GROUND_Y - 56 + botHover, 3);

      drawSpeechTag(ctx, heroX + 4, heroBaseY - 26 + jumpY, 'NICE! 0 BUSYWORK', C.gold);
      drawSpeechTag(ctx, 152, GROUND_Y - 78 + botHover, 'ALL SYNCED!', C.mint);

      // Victory banner in sky
      ctx.fillStyle = C.ink;
      ctx.fillRect(58, 18, 206, 22);
      ctx.fillStyle = C.gold;
      ctx.fillRect(60, 20, 202, 18);
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 9px monospace';
      ctx.fillText('WAVE CLEARED! +20 HRS/WK SAVED', 68, 32);

      // Clean pixel wipe at the very end of the loop (10.9 - 11.4s)
      if (t > 10.95) {
        const wipeProgress = (t - 10.95) / 0.45;
        ctx.fillStyle = C.ink;
        ctx.fillRect(0, 0, Math.round(WIDTH * wipeProgress), HEIGHT);
      }
    }
  };

  const tick = (ts) => {
    if (lastTs === null) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!isPaused) {
      elapsed += dt;
      renderFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const startLoop = () => {
    if (rafId !== null) return;
    lastTs = null;
    rafId = window.requestAnimationFrame(tick);
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      syncControlsUI();
      if (!isPaused) {
        startLoop();
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      elapsed = 0;
      isPaused = false;
      syncControlsUI();
      renderFrame(elapsed);
      startLoop();
    });
  }

  syncControlsUI();
  renderFrame(elapsed);
  if (!isPaused) {
    startLoop();
  }
}
