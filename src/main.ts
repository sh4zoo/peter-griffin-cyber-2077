// Main Bootstrap, Scaled Input Mapping & Game Loop (v3)
// Dialogue strictly uses SPACE + LMB (ENTER is completely disabled for dialogue continuation!)
// Keys 1-5 (and 6 with upgrade) switch active weapon in the Weapon Quickbar!

import { audio } from './audio';
import { ALLY_ORDER } from './data/allies';
import { GameEngine } from './engine';
import { GameRenderer } from './renderer';
import type { TowerCategory } from './types';
import { GameUI } from './ui';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const uiLayer = document.getElementById('ui-layer') as HTMLElement;

const ui = new GameUI(uiLayer);
const renderer = new GameRenderer();
const engine = new GameEngine({
  onDialogue: (lines, onDone) => ui.openDialogue(lines, onDone),
  onOpenModal: (tab) => ui.openModal(tab),
  onToast: (msg, color) => ui.pushToast(msg, color),
  onStateDirty: () => ui.markDirty()
});

ui.bindEngine(engine);

function resize(): void {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function screenToLogical(clientX: number, clientY: number): { lx: number; ly: number } {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  return {
    lx: (sx - engine.viewOffsetX) / (engine.viewScale || 1),
    ly: (sy - engine.viewOffsetY) / (engine.viewScale || 1)
  };
}

const CAT_HOTKEYS: Record<string, TowerCategory> = {
  KeyZ: 'mg',
  KeyX: 'artillery',
  KeyC: 'energy',
  KeyV: 'special'
};

// ===== KEYBOARD CONTROLS =====
window.addEventListener('keydown', (e) => {
  // Ignore hotkeys when typing in JSON import/export inputs
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  audio.unlock();

  // CINEMATIC BOSS INTRO CUTSCENE: SPACE / ESC skips ONLY if already seen before!
  if (engine.activeBossIntro) {
    if ((e.code === 'Space' || e.code === 'Escape') && !e.repeat) {
      e.preventDefault();
      engine.skipBossIntro();
    }
    return;
  }

  // STRICT DIALOGUE ISOLATION: ONLY SPACE (plus ArrowUp/Down for choices). ENTER DOES NOTHING!
  if (ui.isDialogueOpen()) {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) ui.handleDialogueSpaceOrClick(true);
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      ui.moveDialogueChoice(-1);
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      ui.moveDialogueChoice(1);
    }
    // Explicitly ignore Enter and ALL gameplay keys while dialogue is open!
    return;
  }

  if (engine.screen !== 'playing') return;

  if (e.code === 'Tab') {
    e.preventDefault();
    ui.openModal(ui.activeModal ? null : 'character');
    return;
  }

  if (e.code === 'Escape') {
    e.preventDefault();
    if (engine.buildTowerId || engine.selectedPadId || engine.selectedTowerId) {
      engine.buildTowerId = null;
      engine.selectedPadId = null;
      engine.selectedTowerId = null;
      ui.markDirty();
      return;
    }
    ui.openModal(ui.activeModal ? null : 'pause');
    return;
  }

  if (ui.hasBlockingOverlay()) return;

  engine.keys.add(e.code);

  // WEAPON QUICKBAR SLOTS [1..5] (and [6] when unlocked via permanent upgrade!)
  if (
    e.code === 'Digit1' ||
    e.code === 'Digit2' ||
    e.code === 'Digit3' ||
    e.code === 'Digit4' ||
    e.code === 'Digit5' ||
    e.code === 'Digit6'
  ) {
    const idx = Number(e.code.replace('Digit', '')) - 1;
    if (idx >= 0 && idx < engine.getQuickSlotCount()) {
      engine.selectQuickSlot(idx);
    }
    return;
  }

  // TOWER CATEGORY HOTKEYS [Z/X/C/V]
  if (CAT_HOTKEYS[e.code]) {
    engine.selectedTowerCategory = CAT_HOTKEYS[e.code];
    audio.playSfx('ui_click');
    ui.markDirty();
    return;
  }

  if (e.code === 'KeyG') {
    engine.callNextWave();
  } else if (e.code === 'KeyQ') {
    engine.triggerHeroSkill(1);
  } else if (e.code === 'KeyE') {
    engine.triggerHeroSkill(2);
  } else if (e.code === 'KeyR') {
    engine.triggerHeroSkill(3);
  } else if (e.code === 'KeyH') {
    engine.useConsumable();
  } else if (e.code === 'KeyT') {
    // Trigger selected non-Peter ally's ability, or first ready living non-recovering ally!
    const sel = engine.heroes[engine.selectedHeroId];
    if (
      sel &&
      sel.id !== 'peter' &&
      sel.active &&
      sel.hp > 0 &&
      sel.abilityCooldown <= 0 &&
      sel.respawnTimer <= 0 &&
      !engine.isAllyRecovering(sel.id)
    ) {
      engine.triggerAllyAbility(sel.id);
    } else {
      const readyAlly = ALLY_ORDER.find(
        (id) =>
          id !== 'peter' &&
          engine.heroes[id]?.active &&
          engine.heroes[id].hp > 0 &&
          engine.heroes[id].respawnTimer <= 0 &&
          !engine.isAllyRecovering(id) &&
          engine.heroes[id].abilityCooldown <= 0
      );
      if (readyAlly) engine.triggerAllyAbility(readyAlly);
    }
  } else if (e.code.startsWith('F') && e.code.length === 2) {
    const fIdx = Number(e.code.slice(1)) - 1;
    const heroId = ALLY_ORDER[fIdx];
    const h = heroId ? engine.heroes[heroId] : null;
    if (heroId && h?.active && h.hp > 0 && h.respawnTimer <= 0 && !engine.isAllyRecovering(heroId)) {
      e.preventDefault();
      engine.selectedHeroId = heroId;
      audio.playSfx('ui_click');
      ui.markDirty();
    }
  }
});

window.addEventListener('keyup', (e) => {
  engine.keys.delete(e.code);
});

// ===== MOUSE CONTROLS ON BATTLEFIELD =====
canvas.addEventListener('mousemove', (e) => {
  const { lx, ly } = screenToLogical(e.clientX, e.clientY);
  engine.updateHover(lx, ly);
});

canvas.addEventListener('mousedown', (e) => {
  if (ui.hasBlockingOverlay()) return;
  audio.unlock();
  const { lx, ly } = screenToLogical(e.clientX, e.clientY);
  engine.handleBattlefieldClick(lx, ly, e.button === 2);
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ===== 60FPS GAME LOOP =====
let lastTime = performance.now();

function loop(now: number): void {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  // Always tick fallen ally recovery timers & cinematic boss intro animations in real time!
  engine.tickRecoveryAndCutscenes(dt);

  if (engine.screen === 'playing') {
    engine.update(dt);
  } else {
    engine.elapsed += dt;
  }

  renderer.render(ctx, engine, canvas.width, canvas.height, dt);
  ui.tick(dt);

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
