// Complete v3 Game UI — Kingdom Rush HUD, 30-Level 6-Chapter World Map + USMH,
// 20-Tower Categorized Dock, 5(+1)-Slot Drag-and-Drop Weapon Quickbar,
// Smart Auto-Equip Confirmation + Green/Red Weapon Comparison,
// Permanent Upgrades, Achievements, 7 Story NPCs/Allies, and SPACE+LMB-only Dialogues!

import { audio } from './audio';
import { ALLIES, ALLY_ORDER } from './data/allies';
import { FACTIONS, FACTION_ORDER } from './data/enemies';
import { CRAFTING_RECIPES, ITEMS } from './data/items';
import { CAMPAIGN_LEVEL_COUNT, CHAPTERS, GROK_FINALE_LEVEL_ID, LEVELS, ULTRA_HARD_LEVEL_ID } from './data/levels';
import { ATTRIBUTE_META, SKILL_BRANCH_META, SKILLS } from './data/skills';
import { QUESTS } from './data/story';
import {
  getTowerDisplayName,
  getTowersByCategory,
  TOWER_CATEGORY_META,
  TOWERS
} from './data/towers';
import { getSquadUpgradeCost, getSquadUpgradesForAlly, SQUAD_ALLIES } from './data/squadUpgrades';
import {
  ACHIEVEMENTS,
  getPermanentUpgradeCost,
  PERMANENT_UPGRADE_LIST,
  PERMANENT_UPGRADES
} from './data/upgrades';
import type { GameEngine, ModalTab } from './engine';
import { compareWeapons, evaluateWeapon, isUidInQuickSlots } from './inventory';
import { getTowerThumbDataUrl, renderBossIntroCanvas, renderCharacterPortrait } from './sprites';
import {
  DAMAGE_TYPE_LABELS,
  PRIORITY_META,
  RARITY_INFO,
  type AttributeKey,
  type ChapterId,
  type DialogueChoice,
  type DialogueLine,
  type HeroId,
  type PermanentUpgradeId,
  type SkillBranch,
  type TargetPriority,
  type TowerCategory,
  type TowerId,
  type TutorialStepId
} from './types';

interface ToastItem {
  id: number;
  msg: string;
  color: string;
  timer: number;
}

const TUTORIAL_CARDS: Record<Exclude<TutorialStepId, 'done'>, { step: number; title: string; body: string }> = {
  select_tower: {
    step: 1,
    title: 'Шаг 1/6: Выбери первую турель',
    body: 'Нажми на «Лёгк. пулемёт» (100 ₡) в нижней панели (или кликни по площадке «+» на карте). Стартовый бюджет: 275 ₡!'
  },
  build_tower: {
    step: 2,
    title: 'Шаг 2/6: Построй оборону',
    body: 'Кликни по любой светящейся площадке «+» вдоль маршрута роботов, чтобы установить турель.'
  },
  inspect_upgrade: {
    step: 3,
    title: 'Шаг 3/6: Улучшение и приоритет',
    body: 'Кликни по построенной башне, чтобы открыть правую панель: там можно улучшить её (до Ур. 4 со специализацией) или сменить приоритет целей.'
  },
  start_wave: {
    step: 4,
    title: 'Шаг 4/6: Запусти волну!',
    body: 'Нажми [G] или кнопку «ВОЛНА» сверху (или значок черепа у входа на дорогу). За ранний вызов дают бонусные кредиты!'
  },
  move_hero: {
    step: 5,
    title: 'Шаг 5/6: Управляй Питером',
    body: 'Кликни по земле на карте или жми WASD, чтобы перемещать Питера. Он автоматически стреляет выбранным оружием из слотов [1–5]!'
  },
  use_ability: {
    step: 6,
    title: 'Шаг 6/6: Способность героя!',
    body: 'Нажми [Q] для Гранатного Шквала или [H] для Кибер-Пива. Открой [TAB] — там Магазин, Инвентарь со сравнением оружия и Навыки!'
  }
};

const TOWER_CATS: TowerCategory[] = ['mg', 'artillery', 'energy', 'special'];
const PRIORITIES: TargetPriority[] = ['first', 'last', 'closest', 'strongest', 'fastest'];
const SPECIAL_EFFECT_LABELS: Record<string, string> = {
  burn: 'Поджог',
  shock: 'Оглушение (Шок)',
  slow: 'Замедление',
  poison: 'Отравление',
  armor_shred: 'Пробитие брони',
  homing: 'Самонаведение',
  lifesteal: 'Восстановление щита'
};

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDelta(val: number, suffix = ''): string {
  if (Math.abs(val) < 0.05) return `<span class="delta-zero">0${suffix}</span>`;
  if (val > 0) return `<span class="delta-pos">+${Number(val.toFixed(1))}${suffix}</span>`;
  return `<span class="delta-neg">${Number(val.toFixed(1))}${suffix}</span>`;
}

function fmtRecovery(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export class GameUI {
  private root: HTMLElement;
  private tooltipEl: HTMLElement;
  private toastContainer: HTMLElement;
  private mainContainer: HTMLElement;
  private engine!: GameEngine;

  public activeModal: ModalTab = null;
  private selectedMapChapter: ChapterId = 1;
  private selectedInvUid: string | null = null;
  private invFilter: 'all' | 'weapon' | 'gear' | 'consumable' = 'all';
  private saveJsonText = '';

  // Dialogue state (SPACE + LMB ONLY!)
  private dialogueQueue: DialogueLine[] = [];
  private dialogueIdx = 0;
  private dialogueTypedChars = 0;
  private dialogueChoiceIdx = 0;
  private dialogueOnDone?: () => void;

  private toasts: ToastItem[] = [];
  private toastId = 1;
  private dirty = true;
  private hudRefreshTimer = 0;

  // Prevent periodic HUD re-render from interrupting clicks or drag-and-drop!
  private pointerDown = false;
  private draggingUid: string | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.root.innerHTML = '';

    this.mainContainer = document.createElement('div');
    this.toastContainer = document.createElement('div');
    this.toastContainer.className = 'toast-container';
    this.tooltipEl = document.createElement('div');
    this.tooltipEl.id = 'hover-tooltip';

    this.root.appendChild(this.mainContainer);
    this.root.appendChild(this.toastContainer);
    this.root.appendChild(this.tooltipEl);

    this.bindDelegatedEvents();
  }

  public bindEngine(engine: GameEngine): void {
    this.engine = engine;
    this.syncChapterSelection();
    this.markDirty();
  }

  private syncChapterSelection(): void {
    if (!this.engine) return;
    const ch = Math.min(6, Math.max(1, Math.ceil(this.engine.highestUnlockedLevel / 5))) as ChapterId;
    this.selectedMapChapter = ch;
  }

  public markDirty(): void {
    this.dirty = true;
  }

  public isDialogueOpen(): boolean {
    return this.dialogueQueue.length > 0;
  }

  public hasBlockingOverlay(): boolean {
    return this.isDialogueOpen() || this.activeModal !== null || Boolean(this.engine?.activeBossIntro) || this.engine.screen !== 'playing';
  }

  public openModal(tab: ModalTab): void {
    this.activeModal = tab;
    if (this.engine.screen === 'playing') {
      this.engine.paused = tab !== null;
    }
    if (tab === 'character' && !this.selectedInvUid) {
      this.selectedInvUid = this.engine.getActiveWeaponItem()?.uid ?? this.engine.rpg.inventory[0]?.uid ?? null;
    }
    if (tab === 'settings') {
      this.saveJsonText = JSON.stringify(this.engine.exportSaveObject());
    }
    this.tooltipEl.style.display = 'none';
    this.markDirty();
  }

  public pushToast(msg: string, color = '#22d3ee'): void {
    this.toasts.push({ id: this.toastId++, msg, color, timer: 3.4 });
    if (this.toasts.length > 4) this.toasts.shift();
    this.renderToasts();
  }

  private renderToasts(): void {
    this.toastContainer.innerHTML = this.toasts
      .map((t) => `<div class="toast" style="border-color:${t.color};color:${t.color}">${esc(t.msg)}</div>`)
      .join('');
  }

  // =========================================================================
  // DIALOGUE SYSTEM (STRICTLY SPACE + LMB, ZERO ENTER!)
  // =========================================================================
  public openDialogue(lines: DialogueLine[], onDone?: () => void): void {
    if (!lines || lines.length === 0) {
      onDone?.();
      return;
    }
    this.dialogueQueue = [...lines];
    this.dialogueIdx = 0;
    this.dialogueTypedChars = 0;
    this.dialogueChoiceIdx = 0;
    this.dialogueOnDone = onDone;
    if (this.engine.screen === 'playing') this.engine.paused = true;
    if (this.dialogueQueue[0]?.playLaugh) audio.playPeterLaugh();
    this.markDirty();
  }

  public moveDialogueChoice(delta: number): void {
    const cur = this.dialogueQueue[this.dialogueIdx];
    if (!cur?.choices || cur.choices.length === 0) return;
    if (this.dialogueTypedChars < cur.text.length) {
      this.dialogueTypedChars = cur.text.length;
      this.markDirty();
      return;
    }
    this.dialogueChoiceIdx = (this.dialogueChoiceIdx + delta + cur.choices.length) % cur.choices.length;
    audio.playSfx('ui_click');
    this.markDirty();
  }

  public handleDialogueSpaceOrClick(isSpaceKey: boolean): void {
    const cur = this.dialogueQueue[this.dialogueIdx];
    if (!cur) return;

    // Step 1: If still typing, instantly reveal complete text!
    if (this.dialogueTypedChars < cur.text.length) {
      this.dialogueTypedChars = cur.text.length;
      audio.playSfx('ui_click');
      this.markDirty();
      return;
    }

    // Step 2: If choices exist, SPACE confirms selected choice; LMB on panel does not accidentally skip choices!
    if (cur.choices && cur.choices.length > 0) {
      if (isSpaceKey) {
        this.pickDialogueChoice(this.dialogueChoiceIdx);
      }
      return;
    }

    // Step 3: Advance to next dialogue line!
    this.advanceDialogueLine();
  }

  public pickDialogueChoice(idx: number): void {
    const cur = this.dialogueQueue[this.dialogueIdx];
    if (!cur?.choices || !cur.choices[idx]) return;
    const choice: DialogueChoice = cur.choices[idx];
    audio.playSfx('ui_click');

    // Audit-hardened one-time reward check so dialogue rewards can NEVER be duplicated!
    const canGrant = choice.rewardId ? this.engine.claimOneTimeReward(choice.rewardId) : true;
    if (canGrant) {
      if (choice.rewardCredits) {
        if (this.engine.screen === 'playing') this.engine.addStageCredits(choice.rewardCredits);
        this.engine.addCampaignWallet(choice.rewardCredits, 0);
      }
      if (choice.rewardTech) {
        this.engine.addCampaignWallet(0, choice.rewardTech);
      }
      if (choice.buff === 'beer_rage') {
        this.engine.rpg.beerBuffTimer = Math.max(this.engine.rpg.beerBuffTimer, 18);
      } else if (choice.buff === 'overclock') {
        this.engine.rpg.overclockTimer = Math.max(this.engine.rpg.overclockTimer, 18);
      }
    }

    if (choice.replyLines && choice.replyLines.length > 0) {
      this.dialogueQueue.splice(this.dialogueIdx + 1, 0, ...choice.replyLines);
    }
    this.advanceDialogueLine();
  }

  private advanceDialogueLine(): void {
    this.dialogueIdx++;
    this.dialogueTypedChars = 0;
    this.dialogueChoiceIdx = 0;
    if (this.dialogueIdx >= this.dialogueQueue.length) {
      const done = this.dialogueOnDone;
      this.dialogueQueue = [];
      this.dialogueOnDone = undefined;
      this.tooltipEl.style.display = 'none';
      if (this.engine.screen === 'playing' && this.activeModal === null) {
        this.engine.paused = false;
      }
      done?.();
    } else if (this.dialogueQueue[this.dialogueIdx]?.playLaugh) {
      audio.playPeterLaugh();
    }
    this.markDirty();
  }

  // =========================================================================
  // TICK LOOP (TYPEWRITER + TOASTS + SAFE PERIODIC HUD REFRESH)
  // =========================================================================
  public tick(dt: number): void {
    if (this.toasts.length > 0) {
      let changed = false;
      for (let i = this.toasts.length - 1; i >= 0; i--) {
        this.toasts[i].timer -= dt;
        if (this.toasts[i].timer <= 0) {
          this.toasts.splice(i, 1);
          changed = true;
        }
      }
      if (changed) this.renderToasts();
    }

    if (this.isDialogueOpen()) {
      const cur = this.dialogueQueue[this.dialogueIdx];
      if (cur && this.dialogueTypedChars < cur.text.length) {
        const prev = Math.floor(this.dialogueTypedChars);
        this.dialogueTypedChars = Math.min(cur.text.length, this.dialogueTypedChars + dt * 62);
        if (Math.floor(this.dialogueTypedChars) !== prev) {
          const txtEl = this.mainContainer.querySelector<HTMLElement>('#dlg-text-body');
          if (txtEl) {
            txtEl.textContent = cur.text.slice(0, Math.floor(this.dialogueTypedChars));
            if (this.dialogueTypedChars >= cur.text.length) this.markDirty();
          } else {
            this.markDirty();
          }
        }
      }
    }

    // Live 60FPS Canvas Animation for Cinematic Boss Intro without DOM flicker!
    if (this.engine?.activeBossIntro) {
      const bossCv = this.mainContainer.querySelector<HTMLCanvasElement>('#boss-intro-canvas');
      if (bossCv) {
        renderBossIntroCanvas(
          bossCv,
          this.engine.activeBossIntro.def,
          this.engine.activeBossIntro.elapsed,
          this.engine.getPeterVisualLoadout()
        );
        const barFill = this.mainContainer.querySelector<HTMLElement>('#boss-intro-progress');
        if (barFill) {
          const pct = Math.min(100, (this.engine.activeBossIntro.elapsed / this.engine.activeBossIntro.duration) * 100);
          barFill.style.width = `${pct}%`;
        }
      }
    }

    // Periodic HUD refresh during active gameplay OR when ally recovery timers are ticking on World Map / Squad tab!
    const hasRecovering = this.engine && Object.keys(this.engine.allyRecovery).length > 0;
    const needsPeriodic =
      (this.engine?.screen === 'playing' && !this.activeModal && !this.isDialogueOpen() && !this.engine.activeBossIntro) ||
      (hasRecovering && (this.engine?.screen === 'world_map' || this.activeModal === 'squad'));
    if (needsPeriodic) {
      this.hudRefreshTimer += dt;
      const interval = this.engine?.screen === 'playing' && !this.activeModal ? 0.35 : 1.0;
      if (this.hudRefreshTimer >= interval && !this.pointerDown && !this.draggingUid) {
        this.hudRefreshTimer = 0;
        this.dirty = true;
      }
    }

    if (this.dirty && !this.draggingUid) {
      this.dirty = false;
      this.render();
    }
  }

  // =========================================================================
  // PERSISTENT DELEGATED EVENTS + HTML5 DRAG-AND-DROP (ZERO LOST CLICKS!)
  // =========================================================================
  private bindDelegatedEvents(): void {
    window.addEventListener('pointerdown', () => {
      this.pointerDown = true;
    });
    window.addEventListener('pointerup', () => {
      this.pointerDown = false;
    });

    // Hover tooltips
    this.root.addEventListener('mouseover', (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
      if (!target) return;
      const tip = target.getAttribute('data-tip');
      if (!tip) return;
      this.tooltipEl.textContent = tip;
      const x = Math.min(window.innerWidth - 285, e.clientX + 14);
      const y = Math.min(window.innerHeight - 90, e.clientY + 14);
      this.tooltipEl.style.left = `${Math.max(8, x)}px`;
      this.tooltipEl.style.top = `${Math.max(8, y)}px`;
      this.tooltipEl.style.display = 'block';
    });

    this.root.addEventListener('mousemove', (e) => {
      if (this.tooltipEl.style.display !== 'block') return;
      const x = Math.min(window.innerWidth - 285, e.clientX + 14);
      const y = Math.min(window.innerHeight - 90, e.clientY + 14);
      this.tooltipEl.style.left = `${Math.max(8, x)}px`;
      this.tooltipEl.style.top = `${Math.max(8, y)}px`;
    });

    this.root.addEventListener('mouseout', (e) => {
      const leaving = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
      if (!leaving) return;
      const related = (e.relatedTarget as HTMLElement | null)?.closest<HTMLElement>('[data-tip]');
      if (related !== leaving) {
        this.tooltipEl.style.display = 'none';
      }
    });

    // HTML5 Drag-and-Drop for Inventory Weapons <-> 5(+1)-Slot Quickbar!
    this.root.addEventListener('dragstart', (e) => {
      const src = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-drag-uid]');
      if (!src) return;
      const uid = src.getAttribute('data-drag-uid');
      if (!uid) return;
      this.draggingUid = uid;
      e.dataTransfer?.setData('text/plain', uid);
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    });

    this.root.addEventListener('dragover', (e) => {
      const dropZone = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-drop-qslot]');
      if (!dropZone) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      dropZone.classList.add('drag-over');
    });

    this.root.addEventListener('dragleave', (e) => {
      const dropZone = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-drop-qslot]');
      if (!dropZone) return;
      dropZone.classList.remove('drag-over');
    });

    this.root.addEventListener('drop', (e) => {
      const dropZone = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-drop-qslot]');
      if (!dropZone) return;
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      const slotIdx = Number(dropZone.getAttribute('data-drop-qslot'));
      const uid = e.dataTransfer?.getData('text/plain') || this.draggingUid;
      this.draggingUid = null;
      if (uid && Number.isInteger(slotIdx)) {
        if (this.engine.assignWeaponToQuickSlot(uid, slotIdx)) {
          this.pushToast(`Оружие установлено в быстрый слот [${slotIdx + 1}]!`, '#4ade80');
        }
      }
      this.markDirty();
    });

    this.root.addEventListener('dragend', () => {
      this.draggingUid = null;
      this.root.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
      this.markDirty();
    });

    // Range/checkbox settings changes
    this.root.addEventListener('input', (e) => {
      const el = e.target as HTMLInputElement;
      const act = el.getAttribute('data-act');
      if (!act) return;
      if (act === 'music-vol') {
        this.engine.settings.musicVolume = Number(el.value);
        audio.setMusicVolume(this.engine.settings.musicVolume);
      } else if (act === 'sfx-vol') {
        this.engine.settings.sfxVolume = Number(el.value);
        audio.setSfxVolume(this.engine.settings.sfxVolume);
      } else if (act === 'save-json-input') {
        this.saveJsonText = el.value;
      }
    });

    this.root.addEventListener('change', (e) => {
      const el = e.target as HTMLInputElement;
      const act = el.getAttribute('data-act');
      if (!act) return;
      if (act === 'toggle-mute') {
        this.engine.settings.muted = el.checked;
        audio.setMuted(el.checked);
        this.engine.saveGame(true);
      } else if (act === 'toggle-ranges') {
        this.engine.settings.showRanges = el.checked;
        this.engine.saveGame(true);
      } else if (act === 'toggle-auto-equip') {
        this.engine.settings.autoEquipBetterWeapons = el.checked;
        this.engine.saveGame(true);
        this.pushToast(
          el.checked ? 'Авто-проверка лучшего оружия ВКЛ' : 'Авто-проверка лучшего оружия ВЫКЛ',
          '#38bdf8'
        );
      }
    });

    // Unified Click Delegation
    this.root.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target || !this.engine) return;
      audio.unlock();

      // 1. Dialogue Choice Buttons (stop before panel advance so choice NEVER double-advances!)
      const choiceBtn = target.closest<HTMLElement>('[data-dlg-choice]');
      if (choiceBtn) {
        e.stopPropagation();
        this.pickDialogueChoice(Number(choiceBtn.getAttribute('data-dlg-choice')));
        return;
      }

      // 2. Dialogue Panel LMB Continue
      if (target.closest('#dialogue-panel')) {
        e.stopPropagation();
        this.handleDialogueSpaceOrClick(false);
        return;
      }

      // 3. Action Elements
      const btn = target.closest<HTMLElement>('[data-act]');
      if (!btn) return;
      e.stopPropagation();

      const act = btn.getAttribute('data-act')!;
      const val = btn.getAttribute('data-val') ?? '';
      const val2 = btn.getAttribute('data-val2') ?? '';

      this.handleAction(act, val, val2);
    });
  }

  private handleAction(act: string, val: string, val2: string): void {
    const e = this.engine;
    switch (act) {
      // Title & Navigation
      case 'new-game':
        e.startNewGame(false);
        break;
      case 'continue-game':
        e.loadGame();
        break;
      case 'open-world-map':
        this.syncChapterSelection();
        e.openWorldMap();
        break;
      case 'back-to-title':
        this.openModal(null);
        e.screen = 'title';
        e.paused = false;
        audio.setMusicMode('title');
        this.markDirty();
        break;

      // World Map (30 Levels + 6 Chapters + Squad + USMH)
      case 'select-chapter':
        this.selectedMapChapter = Number(val) as ChapterId;
        audio.playSfx('ui_click');
        this.markDirty();
        break;
      case 'start-level':
        e.startLevel(Number(val), true);
        break;
      case 'retry-level':
        e.startLevel(e.currentLevelNumber, false);
        break;
      case 'next-level': {
        const next = e.currentLevelNumber < CAMPAIGN_LEVEL_COUNT ? e.currentLevelNumber + 1 : ULTRA_HARD_LEVEL_ID;
        if (!e.startLevel(next, true)) e.openWorldMap();
        break;
      }
      case 'toggle-squad':
        e.toggleSquadAlly(val as HeroId);
        break;

      // Gameplay HUD Top Controls
      case 'call-wave':
        e.callNextWave();
        break;
      case 'toggle-speed':
        e.settings.gameSpeed = e.settings.gameSpeed === 1 ? 2 : 1;
        audio.playSfx('ui_click');
        this.markDirty();
        break;
      case 'open-modal':
        this.openModal((val || null) as ModalTab);
        break;
      case 'close-modal':
        this.openModal(null);
        break;
      case 'skip-tutorial':
        e.skipTutorial();
        break;

      // Smart Auto-Equip Confirmation Offer
      case 'accept-equip-offer':
        e.acceptPendingEquipOffer();
        break;
      case 'decline-equip-offer':
        e.declinePendingEquipOffer();
        break;

      // Tower Category & 20-Tower Dock
      case 'select-tower-cat':
        e.selectedTowerCategory = val as TowerCategory;
        audio.playSfx('ui_click');
        this.markDirty();
        break;
      case 'pick-build-tower': {
        const tid = val as TowerId;
        if (!e.isTowerUnlocked(tid)) {
          this.pushToast(`Башня откроется на Уровне ${TOWERS[tid].unlockLevel}!`, '#f59e0b');
          return;
        }
        e.buildTowerId = e.buildTowerId === tid ? null : tid;
        e.selectedTowerId = null;
        audio.playSfx('ui_click');
        if (e.buildTowerId) e.advanceTutorial('select_tower');
        this.markDirty();
        break;
      }
      case 'build-on-selected-pad':
        if (e.selectedPadId) e.buildTowerOnPad(e.selectedPadId, val as TowerId);
        break;
      case 'close-side-panel':
        e.selectedPadId = null;
        e.selectedTowerId = null;
        e.buildTowerId = null;
        this.markDirty();
        break;
      case 'upgrade-tower':
        e.upgradeTower(val, (val2 || undefined) as 'A' | 'B' | undefined);
        break;
      case 'repair-tower':
        e.repairTower(val);
        break;
      case 'sell-tower':
        e.sellTower(val);
        break;
      case 'set-prio':
        e.setTowerPriority(val, val2 as TargetPriority);
        break;

      // 5(+1)-Slot Weapon Quickbar
      case 'select-qslot':
        e.selectQuickSlot(Number(val));
        break;
      case 'clear-qslot':
        e.unassignQuickSlot(Number(val));
        break;
      case 'assign-qslot':
        e.assignWeaponToQuickSlot(val, Number(val2));
        break;

      // Allies & Hero Skills
      case 'select-hero':
        if (e.heroes[val as HeroId]?.active) {
          e.selectedHeroId = val as HeroId;
          audio.playSfx('ui_click');
          this.markDirty();
        }
        break;
      case 'hero-skill':
        e.triggerHeroSkill(Number(val) as 1 | 2 | 3);
        break;
      case 'ally-ability':
        e.triggerAllyAbility(val as HeroId);
        break;
      case 'use-beer':
        e.useConsumable();
        break;

      // Inventory, Comparison, Shop, Craft, Skills, Permanent Upgrades
      case 'inv-filter':
        this.invFilter = val as 'all' | 'weapon' | 'gear' | 'consumable';
        this.markDirty();
        break;
      case 'inv-select':
        this.selectedInvUid = val;
        audio.playSfx('ui_click');
        this.markDirty();
        break;
      case 'equip-item':
        e.equipItem(val);
        break;
      case 'upgrade-weapon':
        e.upgradeWeaponItem(val);
        break;
      case 'sell-item':
        if (e.sellInventoryItem(val)) {
          if (this.selectedInvUid === val) {
            this.selectedInvUid = e.getActiveWeaponItem()?.uid ?? e.rpg.inventory[0]?.uid ?? null;
          }
        }
        break;
      case 'delete-item-safe':
        if (e.deleteInventoryItemSafe(val)) {
          if (this.selectedInvUid === val) {
            this.selectedInvUid = e.getActiveWeaponItem()?.uid ?? e.rpg.inventory[0]?.uid ?? null;
          }
        }
        break;
      case 'buy-shop-item':
        e.buyShopItem(val);
        break;
      case 'craft-recipe':
        e.craftRecipe(val);
        break;
      case 'alloc-attr':
        e.allocateAttribute(val as AttributeKey);
        break;
      case 'unlock-skill':
        e.unlockSkill(val);
        break;
      case 'buy-perm-upgrade':
        e.buyPermanentUpgrade(val as PermanentUpgradeId);
        break;
      case 'buy-squad-upgrade':
        e.buySquadUpgrade(val);
        break;
      case 'skip-boss-intro':
        e.skipBossIntro();
        break;

      // Settings & Save Management
      case 'save-now':
        e.saveGame(false);
        this.saveJsonText = JSON.stringify(e.exportSaveObject());
        this.markDirty();
        break;
      case 'reset-tutorial':
        e.settings.tutorialCompleted = false;
        if (e.currentLevelNumber === 1) e.tutorialStep = 'select_tower';
        e.saveGame(true);
        this.pushToast('Обучение сброшено!', '#fbbf24');
        this.markDirty();
        break;
      case 'import-save':
        if (this.saveJsonText.trim()) {
          if (e.loadGame(this.saveJsonText.trim())) {
            this.openModal(null);
          }
        }
        break;
    }
  }

  // =========================================================================
  // MASTER RENDER ROUTER
  // =========================================================================
  private render(): void {
    const e = this.engine;
    let html = '';

    if (e.screen === 'title') {
      html += this.renderTitleScreen();
    } else if (e.screen === 'world_map') {
      html += this.renderWorldMap();
    } else if (e.screen === 'playing') {
      html += this.renderGameplayHud();
    } else if (e.screen === 'victory' || e.screen === 'defeat') {
      html += this.renderGameplayHud();
      html += this.renderEndScreen(e.screen === 'victory');
    }

    if (this.activeModal) {
      html += this.renderModal(this.activeModal);
    }

    // Smart Auto-Equip Confirmation Banner sits cleanly above gameplay AND shop/inventory modals!
    if (e.pendingEquipOffer && !this.isDialogueOpen()) {
      html += this.renderPendingEquipOfferBanner();
    }

    if (this.isDialogueOpen()) {
      html += this.renderDialogueBox();
    }

    if (e.activeBossIntro) {
      html += this.renderBossIntroOverlay();
    }

    this.mainContainer.innerHTML = html;
    this.paintEmbeddedCanvases();
  }

  private paintEmbeddedCanvases(): void {
    const peterOpts = this.engine.getPeterVisualLoadout();

    const canvases = this.mainContainer.querySelectorAll<HTMLCanvasElement>('canvas[data-portrait]');
    canvases.forEach((cv) => {
      const who = cv.getAttribute('data-portrait') as HeroId | 'nexus' | 'boss' | 'system' | 'grok';
      const talking = cv.getAttribute('data-talking') === '1';
      renderCharacterPortrait(cv, who, {
        ...(who === 'peter' ? peterOpts : {}),
        talking
      });
    });

    if (this.engine.activeBossIntro) {
      const bossCv = this.mainContainer.querySelector<HTMLCanvasElement>('#boss-intro-canvas');
      if (bossCv) {
        renderBossIntroCanvas(bossCv, this.engine.activeBossIntro.def, this.engine.activeBossIntro.elapsed, peterOpts);
      }
    }
  }

  // =========================================================================
  // 1. TITLE SCREEN
  // =========================================================================
  private renderTitleScreen(): string {
    const hasSave = this.engine.hasSavedGame();
    const factionChips = FACTION_ORDER.map((fid) => {
      const f = FACTIONS[fid];
      return `<span class="faction-chip" style="border-color:${f.primaryColor};color:${f.primaryColor}">${f.symbol} ${esc(f.name)}</span>`;
    }).join('');

    return `
      <div class="fullscreen-overlay">
        <div class="title-shell">
          <div class="hero-showcase">
            <canvas data-portrait="peter" width="144" height="144" style="width:144px;height:144px"></canvas>
            <div class="hero-showcase-row">
              <canvas data-portrait="quagmire" width="58" height="58" style="width:58px;height:58px;border-color:#f43f5e"></canvas>
              <canvas data-portrait="brian" width="58" height="58" style="width:58px;height:58px;border-color:#38bdf8"></canvas>
              <canvas data-portrait="stewie" width="58" height="58" style="width:58px;height:58px;border-color:#facc15"></canvas>
              <canvas data-portrait="cartman" width="58" height="58" style="width:58px;height:58px;border-color:#ef4444"></canvas>
            </div>
            <div style="font-size:12px;color:#94a3b8;text-align:center">
              7 сюжетных героев • 20 башен (до Ур. 5) • 31 уровень + GROK + ULTRA SUPER MEGA HARD
            </div>
          </div>

          <div>
            <div class="game-tagline">Kingdom Rush Cyberpunk Tower Defense RPG • Edition 2077</div>
            <h1 class="game-title">PETER GRIFFIN:<br>CYBER APOCALYPSE 2077</h1>
            <p style="color:#cbd5e1;font-size:14px;margin-bottom:8px">
              6 глав кампании + финал «NEXUS: ZERO HOUR» с главным боссом GROK, 20 оборонительных башен,
              5-слотовый арсенал оружия со сравнением статов и армии независимых ИИ-фракций!
            </p>
            <div class="faction-chips">${factionChips}</div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px">
              <button class="btn btn-primary btn-lg" data-act="new-game">▶ НОВАЯ КАМПАНИЯ</button>
              ${hasSave ? `<button class="btn btn-gold btn-lg" data-act="continue-game">💾 ПРОДОЛЖИТЬ</button>` : ''}
              <button class="btn btn-lg" data-act="open-world-map">🗺 КАРТА (31 УР.)</button>
              <button class="btn btn-lg" data-act="open-modal" data-val="settings">⚙ НАСТРОЙКИ</button>
            </div>
            <div style="margin-top:14px;font-size:12px;color:#94a3b8">
              Управление: <b>ЛКМ</b> — башни и передвижение • <b>[1–5]</b> — слоты оружия • <b>[Z/X/C/V]</b> — категории башен •
              <b>[Q/E/R/T]</b> — способности • <b>[SPACE / ЛКМ]</b> — диалоги (Enter отключён)
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 2. 30-LEVEL 6-CHAPTER WORLD MAP + SQUAD SELECTOR + SECRET USMH MODE
  // =========================================================================
  private renderWorldMap(): string {
    const e = this.engine;
    const chMeta = CHAPTERS.find((c) => c.id === this.selectedMapChapter) ?? CHAPTERS[0];
    const [startLvl, endLvl] = chMeta.levelRange;

    const totalStars = Object.values(e.levelStars).reduce((a, b) => a + b, 0);

    const chapterTabs = CHAPTERS.map((ch) => {
      const unlocked = e.highestUnlockedLevel >= ch.levelRange[0];
      const active = ch.id === this.selectedMapChapter;
      return `
        <button class="chapter-tab-btn ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''}"
                data-act="select-chapter" data-val="${ch.id}"
                style="${active ? `border-color:${ch.accentColor}` : ''}">
          <span style="font-size:11px;color:${ch.accentColor};font-weight:700">ГЛАВА ${ch.id} ${unlocked ? '' : '🔒'}</span>
          <span style="font-size:12px;font-weight:700">${esc(ch.name.replace(/^Глава \d+: /, ''))}</span>
          <span style="font-size:10.5px;color:#94a3b8">Ур. ${ch.levelRange[0]}–${ch.levelRange[1]}</span>
        </button>
      `;
    }).join('');

    let levelCards = '';
    for (let num = startLvl; num <= endLvl; num++) {
      const lvl = LEVELS[num];
      const unlocked = num <= e.highestUnlockedLevel;
      const stars = e.levelStars[num] ?? 0;
      const isBossStage = lvl.waves.some((w) => w.isBossWave);
      const startCred = e.getStartingCreditsForLevel(lvl);
      const factionDots = lvl.featuredFactions
        .slice(0, 4)
        .map((fid) => `<span style="color:${FACTIONS[fid].primaryColor};font-size:11px;font-weight:700">${FACTIONS[fid].symbol}</span>`)
        .join(' ');

      const unlockNotes: string[] = [];
      if (lvl.unlocksAllyId) unlockNotes.push(`🤝 ${ALLIES[lvl.unlocksAllyId].name}`);
      if (lvl.unlocksTowerIds?.length) {
        unlockNotes.push(`🗼 +${lvl.unlocksTowerIds.length} баш.`);
      }

      levelCards += `
        <div class="level-card ${!unlocked ? 'locked' : ''} ${isBossStage ? 'boss-stage' : ''}">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
              <span style="font-size:11px;font-weight:700;color:${isBossStage ? '#fb7185' : chMeta.accentColor}">
                УРОВЕНЬ ${num} ${isBossStage ? '☠ БОСС' : ''}
              </span>
              <span class="map-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
            </div>
            <div style="font-size:13.5px;font-weight:700;color:#fff;margin-bottom:3px">${esc(lvl.name)}</div>
            <div style="font-size:11.5px;color:#94a3b8;margin-bottom:6px">${esc(lvl.subtitle)}</div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;font-size:11px;color:#cbd5e1;margin-bottom:5px">
              <span>🌊 ${lvl.waves.length} волн</span>
              <span style="color:#fbbf24">₡ ${startCred}</span>
              <span>${factionDots}</span>
            </div>
            ${
              unlockNotes.length > 0
                ? `<div style="font-size:11px;color:#4ade80;font-weight:600;margin-bottom:4px">${unlockNotes.join(' • ')}</div>`
                : ''
            }
          </div>
          <button class="btn ${isBossStage ? 'btn-primary' : 'btn-gold'} btn-sm" style="width:100%"
                  data-act="start-level" data-val="${num}" ${unlocked ? '' : 'disabled'}>
            ${unlocked ? '▶ В БОЙ' : `🔒 ПРОЙДИ УР. ${num - 1}`}
          </button>
        </div>
      `;
    }

    // Pre-Mission Squad Selector (Peter + up to 3 unlocked & recovered allies!)
    const deployedIds = e.getDeployedHeroIdsForLevel(LEVELS[startLvl]);
    const squadPills = ALLY_ORDER.map((id) => {
      const def = ALLIES[id];
      const unlocked = e.unlockedAllies.has(id);
      const recSec = e.getAllyRecoveryRemaining(id);
      const recovering = recSec > 0;
      const selected = deployedIds.includes(id);
      const tip = !unlocked
        ? `Откроется на Уровне ${def.unlockLevel} (${def.title})`
        : recovering
          ? `${def.name} пал в бою и восстанавливается в мед-отсеке (осталось ${fmtRecovery(recSec)})!`
          : `${def.name} — ${def.role}. Способность: ${def.abilityName} (${def.abilityDesc})`;

      return `
        <button class="squad-ally-pill ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''} ${recovering ? 'recovering' : ''}"
                data-act="${id === 'peter' ? '' : 'toggle-squad'}" data-val="${id}"
                data-tip="${esc(tip)}" ${!unlocked || recovering ? 'disabled' : ''}>
          <canvas data-portrait="${id}" width="32" height="32"></canvas>
          <span>
            ${esc(def.name.split(' ')[0])}
            ${id === 'peter' ? '★' : !unlocked ? `🔒${def.unlockLevel}` : recovering ? `🏥 ${fmtRecovery(recSec)}` : selected ? '✓' : '+'}
          </span>
        </button>
      `;
    }).join('');

    const grokLvl = LEVELS[GROK_FINALE_LEVEL_ID];
    const grokUnlocked = e.highestUnlockedLevel >= GROK_FINALE_LEVEL_ID;
    const grokStars = e.levelStars[GROK_FINALE_LEVEL_ID] ?? 0;

    const usmhLvl = LEVELS[ULTRA_HARD_LEVEL_ID];
    const usmhStars = e.levelStars[ULTRA_HARD_LEVEL_ID] ?? 0;

    return `
      <div class="fullscreen-overlay">
        <div class="world-map-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div>
              <h2 style="font-size:21px;color:#67e8f9">🗺 КАРТА КАМПАНИИ — 6 ГЛАВ + ФИНАЛ GROK</h2>
              <div style="font-size:12.5px;color:#94a3b8">
                Открыто уровней: <b style="color:#fff">${e.highestUnlockedLevel}/${CAMPAIGN_LEVEL_COUNT}</b> •
                Звёзды: <b style="color:#fbbf24">★ ${totalStars}/${CAMPAIGN_LEVEL_COUNT * 3}</b> •
                Казна кампании: <b style="color:#fbbf24">₡ ${e.rpg.campaignCredits}</b> / <b style="color:#38bdf8">◈ ${e.rpg.techModules}</b> •
                Ур. Питера: <b style="color:#4ade80">${e.rpg.level}</b>
              </div>
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap">
              <button class="btn btn-sm" data-act="open-modal" data-val="character">🎒 Инвентарь</button>
              <button class="btn btn-sm" data-act="open-modal" data-val="shop">🕶 Магазин</button>
              <button class="btn btn-primary btn-sm" data-act="open-modal" data-val="squad">👥 Отряд</button>
              <button class="btn btn-gold btn-sm" data-act="open-modal" data-val="upgrades">🏛 Улучшения</button>
              <button class="btn btn-sm" data-act="save-now">💾 Сохранить</button>
              <button class="btn btn-sm" data-act="back-to-title">⬅ Меню</button>
            </div>
          </div>

          <div class="chapter-tabs">${chapterTabs}</div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;background:rgba(15,23,42,0.75);padding:8px 12px;border-radius:10px;border-left:4px solid ${chMeta.accentColor}">
            <div>
              <div style="font-size:14px;font-weight:700;color:${chMeta.accentColor}">${esc(chMeta.name)}</div>
              <div style="font-size:12px;color:#cbd5e1">${esc(chMeta.description)}</div>
            </div>
            <div style="font-size:12px;font-weight:700;color:#4ade80;white-space:nowrap">${esc(chMeta.allyHint)}</div>
          </div>

          <div class="levels-grid-5">${levelCards}</div>

          <div class="squad-bar">
            <span style="font-size:12.5px;font-weight:700;color:#67e8f9">👥 ОТРЯД НА МИССИЮ (Питер + до 3 союзников):</span>
            ${squadPills}
          </div>

          <div class="grok-finale-banner ${grokUnlocked ? '' : 'locked'}">
            <div>
              <div style="font-size:15px;font-weight:700;color:${grokUnlocked ? '#67e8f9' : '#94a3b8'}">
                ⟁ ФИНАЛЬНАЯ МИССИЯ (УР. 31): ${esc(grokLvl.name)} ${grokStars > 0 ? `<span style="color:#fbbf24">(${'★'.repeat(grokStars)})</span>` : ''}
              </div>
              <div style="font-size:12px;color:#cbd5e1">
                ${esc(grokLvl.description)}
              </div>
              <div style="font-size:11.5px;color:#38bdf8;margin-top:2px">
                🌊 ${grokLvl.waves.length} волн • 3 дороги + воздух • Стартовый бюджет: ${e.getStartingCreditsForLevel(grokLvl)} ₡ • Главный Босс: <b>GROK — THE FINAL INTELLIGENCE</b> (3 фазы)
              </div>
            </div>
            <button class="btn btn-primary btn-lg" style="${grokUnlocked ? 'border-color:#00b4ff;background:linear-gradient(135deg,#0284c7,#00b4ff)' : ''}"
                    data-act="start-level" data-val="${GROK_FINALE_LEVEL_ID}"
                    ${grokUnlocked ? '' : 'disabled'}>
              ${grokUnlocked ? '⟁ В БОЙ С GROK' : '🔒 ПРОЙДИ УР. 30'}
            </button>
          </div>

          <div class="usmh-banner ${e.ultraHardUnlocked ? '' : 'locked'}">
            <div>
              <div style="font-size:15px;font-weight:700;color:${e.ultraHardUnlocked ? '#fda4af' : '#94a3b8'}">
                ☠ СЕКРЕТНЫЙ РЕЖИМ (УР. 32): ULTRA SUPER MEGA HARD ${e.ultraHardCleared ? `(${'★'.repeat(usmhStars)})` : ''}
              </div>
              <div style="font-size:12px;color:#cbd5e1">
                ${esc(usmhLvl.description)}
              </div>
              <div style="font-size:11.5px;color:#fbbf24;margin-top:2px">
                Все 7 союзников сражаются вместе! • 3 дороги + воздух • Минимум кредитов (${e.getStartingCreditsForLevel(usmhLvl)} ₡) • Босс ОМНИ-СИНГУЛЯРНОСТЬ!
              </div>
            </div>
            <button class="btn btn-danger btn-lg" data-act="start-level" data-val="${ULTRA_HARD_LEVEL_ID}"
                    ${e.ultraHardUnlocked ? '' : 'disabled'}>
              ${e.ultraHardUnlocked ? '☠ НАЧАТЬ USMH' : '🔒 ПОБЕДИ GROK (УР. 31)'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 3. GAMEPLAY HUD (TOP BAR + 20 TOWERS + 5(+1) QUICKBAR + ALLIES + INSPECTOR)
  // =========================================================================
  private renderGameplayHud(): string {
    const e = this.engine;
    const p = e.heroes.peter;
    const hpPct = Math.round((p.hp / Math.max(1, p.maxHp)) * 100);
    const enPct = Math.round((p.energy / Math.max(1, p.maxEnergy)) * 100);
    const xpPct = Math.round((e.rpg.xp / Math.max(1, e.rpg.xpToNext)) * 100);
    const waveNum = Math.max(0, e.currentWaveIdx + 1);
    const totalWaves = e.level.waves.length;
    const canWave = e.canCallNextWave();
    const unspent = e.rpg.statPoints + e.rpg.skillPoints;

    // 4 Category Tabs
    const catTabs = TOWER_CATS.map((cat) => {
      const m = TOWER_CATEGORY_META[cat];
      const active = e.selectedTowerCategory === cat;
      const hotkey = cat === 'mg' ? 'Z' : cat === 'artillery' ? 'X' : cat === 'energy' ? 'C' : 'V';
      return `
        <button class="cat-pill-btn ${active ? 'active' : ''}" data-act="select-tower-cat" data-val="${cat}"
                data-tip="Категория: ${m.name} [${hotkey}]">
          <span>${m.icon}</span>
          <span>${m.name}</span>
          <span style="font-size:9.5px;color:#fbbf24">[${hotkey}]</span>
        </button>
      `;
    }).join('');

    // 5(+1)-Slot Weapon Quickbar (Drag & Drop target + Click + Keyboard 1..5/6!)
    const quickBarHtml = e.rpg.quickSlots
      .map((uid, idx) => {
        const inv = e.getItemByUid(uid);
        const def = inv ? ITEMS[inv.defId] : null;
        const active = e.rpg.activeQuickSlot === idx;
        const rar = def ? RARITY_INFO[def.rarity] : null;
        const evalW = inv && def ? evaluateWeapon(inv, def) : null;
        const tip = def && evalW
          ? `[${idx + 1}] ${def.name}${inv!.upgradeLevel > 0 ? ` +${inv!.upgradeLevel}` : ''} (${rar!.name}) • Урон: ${evalW.damage}, Темп: ${evalW.fireRate}/с, DPS: ${evalW.dps}. Перетащи сюда другое оружие в Инвентаре!`
          : `Пустой слот оружия [${idx + 1}]. Открой Инвентарь [TAB] и перетащи оружие в этот слот!`;

        return `
          <button class="qslot-btn ${active ? 'active' : ''} ${!def ? 'empty' : ''}"
                  data-act="select-qslot" data-val="${idx}"
                  data-drop-qslot="${idx}"
                  ${uid ? `draggable="true" data-drag-uid="${uid}"` : ''}
                  style="${rar && !active ? `border-color:${rar.color}` : ''}"
                  data-tip="${esc(tip)}">
            <span class="qslot-key">${idx + 1}</span>
            <span style="color:${rar?.color ?? '#64748b'};overflow:hidden;text-overflow:ellipsis">
              ${def ? esc(def.name.split(' ')[0]) : 'Пусто'}
            </span>
          </button>
        `;
      })
      .join('');

    // 5 Towers of currently selected Category
    const catTowers = getTowersByCategory(e.selectedTowerCategory);
    const towerCardsHtml = catTowers
      .map((tdef) => {
        const unlocked = e.isTowerUnlocked(tdef.id);
        const cost = e.getTowerBuildCost(tdef.id);
        const afford = e.stageCredits >= cost;
        const active = e.buildTowerId === tdef.id;
        const tutPulse = e.tutorialStep === 'select_tower' && tdef.id === 'mg_light' ? 'tut-pulse' : '';
        const tip = unlocked
          ? `${tdef.name} (${cost} ₡) — ${tdef.description} | Урон: ${tdef.baseDamage}, Дальность: ${tdef.baseRange}, Темп: ${tdef.baseFireRate}/с. 2 ветки специализации на Ур. 4!`
          : `${tdef.name} — откроется на Уровне ${tdef.unlockLevel}!`;

        return `
          <button class="tower-card-btn ${active ? 'active' : ''} ${!unlocked ? 'locked' : ''} ${tutPulse}"
                  data-act="pick-build-tower" data-val="${tdef.id}"
                  data-tip="${esc(tip)}">
            <img src="${getTowerThumbDataUrl(tdef.id)}" alt="${esc(tdef.shortName)}"/>
            <span class="tc-name">${esc(tdef.shortName)}</span>
            <span class="tc-cost" style="color:${!unlocked ? '#94a3b8' : afford ? '#fbbf24' : '#f87171'}">
              ${unlocked ? `₡ ${cost}` : `🔒 Ур.${tdef.unlockLevel}`}
            </span>
          </button>
        `;
      })
      .join('');

    // Active Deployed Allies Strip (Select hero + Trigger active ability!)
    const activeHeroes = ALLY_ORDER.filter((id) => e.heroes[id]?.active);
    const alliesHtml = activeHeroes
      .map((id, idx) => {
        const h = e.heroes[id];
        const def = ALLIES[id];
        const sel = e.selectedHeroId === id;
        const recSec = e.getAllyRecoveryRemaining(id);
        const down = h.respawnTimer > 0 || h.hp <= 0 || recSec > 0;
        const cd = Math.ceil(h.abilityCooldown);
        const showAbil = id !== 'peter';
        return `
          <div style="display:flex;flex-direction:column;gap:3px;align-items:center">
            <button class="ability-btn ${sel && !down ? 'selected' : ''}" style="min-width:58px;height:36px;padding:2px 5px"
                    data-act="select-hero" data-val="${id}"
                    data-tip="${down && id !== 'peter' ? `${def.name} пал в бою! Восстановление: ${fmtRecovery(recSec)}` : `[F${idx + 1}] ${def.name} (${Math.round(h.hp)}/${h.maxHp} HP) — ${def.role}`}"
                    ${down && id !== 'peter' ? 'disabled' : ''}>
              <span style="font-size:10.5px;font-weight:700;color:${down ? '#94a3b8' : def.color}">${esc(def.name.split(' ')[0])}</span>
              <span style="font-size:9.5px;color:${down ? '#f87171' : '#94a3b8'}">
                ${id !== 'peter' && recSec > 0 ? `🏥 ${fmtRecovery(recSec)}` : down ? `${Math.ceil(h.respawnTimer)}с` : `F${idx + 1}`}
              </span>
            </button>
            ${
              showAbil
                ? `<button class="btn btn-xs ${cd <= 0 && !down ? 'btn-primary' : ''}" style="width:100%;font-size:9.5px;padding:2px 4px"
                           data-act="ally-ability" data-val="${id}"
                           data-tip="${down ? 'Погибший союзник не может использовать способности!' : `${esc(def.abilityName)}: ${esc(def.abilityDesc)}`}"
                           ${cd > 0 || down ? 'disabled' : ''}>
                     ${down ? '🏥 ПАЛ' : cd > 0 ? `${cd}с` : '⚡ УЛЬТ'}
                   </button>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    // Peter Active Skills [Q/E/R] + Beer [H]
    const skillDefs = [1, 2, 3].map((slot) => SKILLS.find((s) => s.activeSlot === slot)!);
    const skillKeys = ['Q', 'E', 'R'];
    const skillsHtml = skillDefs
      .map((sd, i) => {
        const rank = e.getSkillRank(sd.id);
        const cd = Math.ceil(e.rpg.activeCooldowns[i]);
        const ready = rank > 0 && cd <= 0 && p.energy >= (sd.energyCost ?? 22);
        const pulse = e.tutorialStep === 'use_ability' && i === 0 ? 'tut-pulse' : '';
        return `
          <button class="ability-btn ${pulse}" data-act="hero-skill" data-val="${i + 1}"
                  data-tip="[${skillKeys[i]}] ${esc(sd.name)}: ${esc(sd.description)}"
                  ${!ready ? 'disabled' : ''}>
            <span style="font-size:16px">${sd.icon}</span>
            <span style="font-size:10px;font-weight:700;color:${ready ? '#fbbf24' : '#94a3b8'}">
              ${rank <= 0 ? '🔒' : cd > 0 ? `${cd}с` : `[${skillKeys[i]}]`}
            </span>
          </button>
        `;
      })
      .join('');

    const beerCount = e.rpg.inventory
      .filter((i) => ITEMS[i.defId]?.category === 'consumable')
      .reduce((a, b) => a + b.quantity, 0);

    // Tutorial or Next Hint
    let tutHtml = '';
    if (e.tutorialStep !== 'done') {
      const tc = TUTORIAL_CARDS[e.tutorialStep];
      tutHtml = `
        <div class="tutorial-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span style="font-size:13px;font-weight:700;color:#fbbf24">💡 ${esc(tc.title)}</span>
            <button class="btn btn-xs" data-act="skip-tutorial">Пропустить</button>
          </div>
          <div style="font-size:12px;color:#e2e8f0;line-height:1.45">${esc(tc.body)}</div>
        </div>
      `;
    } else {
      const hint = e.getNextHintText();
      if (hint && !e.pendingEquipOffer) {
        tutHtml = `<div class="hint-pill">💡 ${esc(hint)}</div>`;
      }
    }

    // Right Side Inspector (Pad build menu OR Tower inspector)
    const sidePanelHtml = this.renderRightSidePanel();

    return `
      <div class="hud-top">
        <div class="hud-card hud-hero-box">
          <div class="hud-portrait-box" data-act="open-modal" data-val="character" style="cursor:pointer" data-tip="Открыть Инвентарь и Характеристики [TAB]">
            <canvas data-portrait="peter" width="56" height="56"></canvas>
            <span class="lvl-pill num">${e.rpg.level}</span>
          </div>
          <div class="vital-bars">
            <div class="bar-track" data-tip="Здоровье Питера: ${Math.round(p.hp)} / ${p.maxHp} (Щит: ${Math.round(p.shield)})">
              <div class="bar-fill" style="width:${hpPct}%;background:linear-gradient(90deg,#ef4444,#22c55e)"></div>
              <div class="bar-txt"><span>HP</span><span class="num">${Math.round(p.hp)}/${p.maxHp}</span></div>
            </div>
            <div class="bar-track" data-tip="Энергия для способностей [Q/E/R]">
              <div class="bar-fill" style="width:${enPct}%;background:linear-gradient(90deg,#0284c7,#38bdf8)"></div>
              <div class="bar-txt"><span>ЭНР</span><span class="num">${Math.round(p.energy)}/${p.maxEnergy}</span></div>
            </div>
            <div class="bar-track" data-tip="Опыт до уровня ${e.rpg.level + 1}">
              <div class="bar-fill" style="width:${xpPct}%;background:linear-gradient(90deg,#a855f7,#ec4899)"></div>
              <div class="bar-txt"><span>XP</span><span class="num">${e.rpg.xp}/${e.rpg.xpToNext}</span></div>
            </div>
          </div>
        </div>

        <div class="hud-card hud-center-box">
          <span class="stat-chip" style="color:${e.level.isUltraHard ? '#f43f5e' : e.level.isGrokFinale ? '#00b4ff' : '#67e8f9'}">
            ${e.level.isUltraHard ? '☠ USMH' : e.level.isGrokFinale ? '⟁ ZERO HOUR' : `УР.${e.currentLevelNumber}`} • ${esc(e.level.name)}
          </span>
          <span class="stat-chip num" style="color:#f87171" data-tip="Жизни базы: если упадут до 0 — поражение">
            ♥ ${e.baseLives}/${e.maxBaseLives}
          </span>
          <span class="stat-chip num" style="color:#e2e8f0" data-tip="Текущая волна и оставшиеся враги">
            🌊 ${waveNum}/${totalWaves} ${e.waveActive ? `(Врагов: ${e.remainingWaveEnemies})` : ''}
          </span>
          <button class="btn ${canWave ? 'btn-primary' : ''} btn-sm ${e.tutorialStep === 'start_wave' ? 'tut-pulse' : ''}"
                  data-act="call-wave" ${canWave ? '' : 'disabled'}
                  data-tip="Начать следующую волну [G]. Досрочный вызов даёт бонус кредитов!">
            ${
              e.currentWaveIdx < 0
                ? '▶ ВОЛНА 1 [G]'
                : canWave
                  ? `⚡ ВОЛНА ${e.currentWaveIdx + 2} [G]`
                  : 'ИДЁТ БОЙ...'
            }
          </button>
        </div>

        <div class="hud-card hud-resources">
          <span class="res-badge num" style="color:#fbbf24" data-tip="Боевые кредиты на постройку и улучшение башен в этом бою">
            ₡ ${e.stageCredits}
          </span>
          <span class="res-badge num" style="color:#38bdf8;font-size:12px" data-tip="Казна кампании (для Магазина, Крафта и Постоянных Улучшений)">
            💼 ${e.rpg.campaignCredits}₡ / ${e.rpg.techModules}◈
          </span>
          <button class="btn btn-sm" data-act="toggle-speed" data-tip="Скорость боя: 1x или 2x">
            ${e.settings.gameSpeed}x
          </button>
          <button class="btn btn-gold btn-sm" data-act="open-modal" data-val="character"
                  data-tip="Инвентарь, Магазин, Навыки и Улучшения [TAB]">
            🎒 [TAB]${unspent > 0 ? ` (+${unspent})` : ''}
          </button>
          <button class="btn btn-sm" data-act="open-modal" data-val="pause" data-tip="Пауза [ESC]">⏸</button>
        </div>
      </div>

      ${tutHtml}
      ${sidePanelHtml}

      <div class="hud-bottom-shell">
        <div class="hud-bottom-strip">
          <div class="cat-tab-group">${catTabs}</div>
          <div class="quickbar-row" data-tip="Быстрые слоты оружия [1–${e.getQuickSlotCount()}]. Перетаскивай оружие в Инвентаре [TAB]!">
            <span style="font-size:11px;color:#94a3b8;font-weight:700">🔫 ОРУЖИЕ:</span>
            ${quickBarHtml}
          </div>
        </div>
        <div class="hud-bottom">
          <div class="dock-group">${towerCardsHtml}</div>
          <div class="dock-divider"></div>
          <div class="dock-group">${alliesHtml}</div>
          <div class="dock-divider"></div>
          <div class="dock-group">
            ${skillsHtml}
            <button class="ability-btn" data-act="use-beer" data-tip="[H] Выпить Кибер-Пиво (хил + урон +25%)" ${beerCount <= 0 ? 'disabled' : ''}>
              <span style="font-size:16px">🍺</span>
              <span style="font-size:10px;font-weight:700;color:#fbbf24">[H] ×${beerCount}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderPendingEquipOfferBanner(): string {
    const offer = this.engine.pendingEquipOffer;
    if (!offer) return '';
    const def = ITEMS[offer.defId];
    if (!def) return '';
    const cmp = offer.comparison;
    const rar = RARITY_INFO[def.rarity];

    return `
      <div class="equip-offer-banner">
        <div>
          <div style="font-size:13.5px;font-weight:700;color:#4ade80">
            ⬆ Новое оружие лучше текущего. Экипировать?
          </div>
          <div style="font-size:12.5px;color:#f8fafc;margin-top:2px">
            <b style="color:${rar.color}">${esc(def.name)}</b> (${rar.name}) •
            DPS: <b class="num">${cmp.candidate.dps}</b> (${fmtDelta(cmp.dpsDelta)}) •
            Урон: <b class="num">${cmp.candidate.damage}</b> (${fmtDelta(cmp.damageDelta)})
          </div>
          <div style="font-size:11px;color:#94a3b8">
            Старое оружие безопасно переместится в рюкзак.
          </div>
        </div>
        <div style="display:flex;gap:7px;flex-shrink:0">
          <button class="btn btn-green btn-sm" data-act="accept-equip-offer">✓ Экипировать</button>
          <button class="btn btn-sm" data-act="decline-equip-offer">✕ В рюкзак</button>
        </div>
      </div>
    `;
  }

  private renderRightSidePanel(): string {
    const e = this.engine;

    // Case A: Empty Build Pad Selected
    if (e.selectedPadId) {
      const catTabs = TOWER_CATS.map((cat) => {
        const m = TOWER_CATEGORY_META[cat];
        return `<button class="btn btn-xs ${e.selectedTowerCategory === cat ? 'btn-gold' : ''}" data-act="select-tower-cat" data-val="${cat}">${m.icon}</button>`;
      }).join('');

      const list = getTowersByCategory(e.selectedTowerCategory)
        .map((tdef) => {
          const unlocked = e.isTowerUnlocked(tdef.id);
          const cost = e.getTowerBuildCost(tdef.id);
          const afford = e.stageCredits >= cost;
          return `
            <div class="spec-choice" style="border-color:${unlocked ? tdef.color : '#334155'};opacity:${unlocked ? 1 : 0.55}">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <img src="${getTowerThumbDataUrl(tdef.id)}" style="width:32px;height:32px;image-rendering:pixelated"/>
                <div style="flex:1">
                  <div style="font-size:12.5px;font-weight:700;color:${tdef.color}">${esc(tdef.name)}</div>
                  <div style="font-size:10.5px;color:#94a3b8">${esc(tdef.roleTag)}</div>
                </div>
              </div>
              <div style="font-size:11px;color:#cbd5e1;margin-bottom:6px">
                Урон: <b>${tdef.baseDamage}</b> • Темп: <b>${tdef.baseFireRate}/с</b> • Дальн.: <b>${tdef.baseRange}</b>
              </div>
              <button class="btn ${unlocked && afford ? 'btn-gold' : ''} btn-xs" style="width:100%"
                      data-act="build-on-selected-pad" data-val="${tdef.id}"
                      ${!unlocked || !afford ? 'disabled' : ''}>
                ${unlocked ? `🔨 ПОСТРОИТЬ (${cost} ₡)` : `🔒 ОТКРОЕТСЯ НА УР. ${tdef.unlockLevel}`}
              </button>
            </div>
          `;
        })
        .join('');

      return `
        <div class="side-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3>🔨 Построить башню</h3>
            <button class="btn btn-xs" data-act="close-side-panel">✕</button>
          </div>
          <div style="display:flex;gap:5px;margin-bottom:8px">${catTabs}</div>
          ${list}
        </div>
      `;
    }

    // Case B: Placed Tower Selected
    if (e.selectedTowerId) {
      const t = e.towers.find((x) => x.id === e.selectedTowerId);
      if (!t) return '';
      const def = TOWERS[t.towerId];
      const dmg = e.getTowerDamage(t);
      const rate = e.getTowerFireRate(t);
      const range = e.getTowerRange(t);
      const sellRefund = Math.floor(t.investedCredits * 0.7);
      const repairCost = e.getTowerRepairCost();
      const dmgType = DAMAGE_TYPE_LABELS[def.damageType];

      const prioBtns = PRIORITIES.map((pr) => {
        const pm = PRIORITY_META[pr];
        return `
          <button class="prio-btn ${t.priority === pr ? 'active' : ''}"
                  data-act="set-prio" data-val="${t.id}" data-val2="${pr}"
                  data-tip="${esc(pm.name)}: ${esc(pm.tooltip)}">
            <span>${pm.icon}</span>
            <span>${pm.short}</span>
          </button>
        `;
      }).join('');

      let upgradeHtml = '';
      if (t.level < 3) {
        const upgCost = e.getTowerUpgradeCost(t.towerId, t.level as 1 | 2);
        const can = e.stageCredits >= upgCost;
        upgradeHtml = `
          <button class="btn btn-gold" style="width:100%;margin-bottom:8px"
                  data-act="upgrade-tower" data-val="${t.id}" ${can ? '' : 'disabled'}>
            ⬆ УЛУЧШИТЬ ДО УР. ${t.level + 1} (${upgCost} ₡)
          </button>
        `;
      } else if (t.level === 3) {
        const [brA, brB] = def.branches;
        upgradeHtml = `
          <div style="font-size:12px;font-weight:700;color:#fbbf24;margin-bottom:6px">
            ⚡ ВЫБЕРИ СПЕЦИАЛИЗАЦИЮ (УР. 4):
          </div>
          ${[brA, brB]
            .map(
              (br) => `
            <div class="spec-choice" style="border-color:${br.color}">
              <div style="font-size:12.5px;font-weight:700;color:${br.color}">Ветка ${br.branch}: ${esc(br.name)}</div>
              <div style="font-size:11px;color:#cbd5e1;margin:3px 0 6px">${esc(br.description)}</div>
              <button class="btn btn-gold btn-xs" style="width:100%"
                      data-act="upgrade-tower" data-val="${t.id}" data-val2="${br.branch}"
                      ${e.stageCredits >= br.costCredits ? '' : 'disabled'}>
                ✦ ВЫБРАТЬ (${br.costCredits} ₡)
              </button>
            </div>
          `
            )
            .join('')}
        `;
      } else if (t.level === 4) {
        const br = def.branches[t.branch === 'A' ? 0 : 1];
        const masterCost = e.getTowerUpgradeCost(t.towerId, 4);
        const canMaster = e.stageCredits >= masterCost;
        upgradeHtml = `
          <div class="spec-choice" style="border-color:${br.color}">
            <div style="font-size:12px;font-weight:700;color:${br.color}">✦ СПЕЦИАЛИЗАЦИЯ: ${esc(br.name)}</div>
            <div style="font-size:11px;color:#cbd5e1;margin-bottom:6px">${esc(br.specialTag)}</div>
            <button class="btn ${canMaster ? 'btn-primary' : ''} btn-xs" style="width:100%"
                    data-act="upgrade-tower" data-val="${t.id}" ${canMaster ? '' : 'disabled'}>
              ★ МАСТЕР-УР. 5 (+5% база, +дальность) — ${masterCost} ₡
            </button>
          </div>
        `;
      } else {
        const br = def.branches[t.branch === 'A' ? 0 : 1];
        upgradeHtml = `
          <div class="spec-choice" style="border-color:#38bdf8">
            <div style="font-size:12px;font-weight:700;color:#67e8f9">★ МАКС. УРОВЕНЬ 5: ${esc(br.name)}</div>
            <div style="font-size:11px;color:#cbd5e1">${esc(br.specialTag)} • +17% базовый урон</div>
          </div>
        `;
      }

      const synHtml =
        t.synergyBuffs.length > 0
          ? `<div style="font-size:11px;color:#4ade80;margin-bottom:8px">✦ ${t.synergyBuffs.map(esc).join(' • ')}</div>`
          : '';

      return `
        <div class="side-panel">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px">
            <div>
              <h3>${esc(getTowerDisplayName(t.towerId, t.level, t.branch))}</h3>
              <div style="font-size:11px;color:${dmgType.color}">Уровень ${t.level}/5 • ${dmgType.name} • ${def.hitsAir ? 'Земля+Воздух' : 'Земля'}</div>
            </div>
            <button class="btn btn-xs" data-act="close-side-panel">✕</button>
          </div>

          <div class="stat-grid num">
            <div class="stat-pill">❤ HP: <b>${Math.round(t.hp)}/${t.maxHp}</b></div>
            <div class="stat-pill">💥 Урон: <b>${dmg}</b></div>
            <div class="stat-pill">⚡ Темп: <b>${rate}/с</b></div>
            <div class="stat-pill">🎯 Дальн.: <b>${range}</b></div>
            <div class="stat-pill">☠ Фрагов: <b>${t.kills}</b></div>
            <div class="stat-pill">📊 Вклад: <b>${t.investedCredits} ₡</b></div>
          </div>

          ${synHtml}

          <div style="font-size:11px;color:#94a3b8;font-weight:700">ПРИОРИТЕТ ЦЕЛЕЙ:</div>
          <div class="priority-row">${prioBtns}</div>

          ${upgradeHtml}

          <div style="display:flex;gap:6px">
            ${
              t.hp < t.maxHp
                ? `<button class="btn btn-green btn-sm" style="flex:1" data-act="repair-tower" data-val="${t.id}" ${e.stageCredits >= repairCost ? '' : 'disabled'}>🔧 Ремонт (${repairCost}₡)</button>`
                : ''
            }
            <button class="btn btn-danger btn-sm" style="flex:1" data-act="sell-tower" data-val="${t.id}"
                    data-tip="Демонтаж возвращает ровно 70% вложенных кредитов">
              🗑 Продать (+${sellRefund} ₡)
            </button>
          </div>
        </div>
      `;
    }

    return '';
  }

  // =========================================================================
  // 4. FULLSCREEN TABBED RPG MODAL
  // =========================================================================
  private renderModal(tab: Exclude<ModalTab, null>): string {
    const e = this.engine;
    const tabs: Array<{ id: Exclude<ModalTab, null>; label: string }> = [
      { id: 'character', label: '🎒 Инвентарь' },
      { id: 'shop', label: '🕶 Магазин' },
      { id: 'craft', label: '⚒ Крафт' },
      { id: 'skills', label: `⚡ Навыки${e.rpg.statPoints + e.rpg.skillPoints > 0 ? ` (+${e.rpg.statPoints + e.rpg.skillPoints})` : ''}` },
      { id: 'squad', label: '👥 Отряд' },
      { id: 'upgrades', label: '🏛 Улучшения' },
      { id: 'quests', label: '📜 Задания и ИИ' },
      { id: 'settings', label: '⚙ Настройки' }
    ];

    if (tab === 'pause') {
      return `
        <div class="modal-backdrop">
          <div class="panel-box" style="width:min(420px,92vw);text-align:center;border:2px solid var(--cyan)">
            <h2 style="font-size:24px;color:#67e8f9;margin-bottom:8px">⏸ ПАУЗА</h2>
            <p style="color:#94a3b8;font-size:13px;margin-bottom:16px">
              Уровень ${e.currentLevelNumber}: ${esc(e.level.name)}
            </p>
            <div style="display:flex;flex-direction:column;gap:9px">
              <button class="btn btn-primary btn-lg" data-act="close-modal">▶ ПРОДОЛЖИТЬ БОЙ</button>
              <button class="btn" data-act="retry-level">🔄 НАЧАТЬ УРОВЕНЬ ЗАНОВО</button>
              <button class="btn" data-act="open-modal" data-val="settings">⚙ НАСТРОЙКИ</button>
              <button class="btn btn-gold" data-act="save-now">💾 СОХРАНИТЬ ПРОГРЕСС</button>
              <button class="btn" data-act="open-world-map">🗺 НА КАРТУ МИРА</button>
              <button class="btn btn-danger" data-act="back-to-title">🏠 ГЛАВНОЕ МЕНЮ</button>
            </div>
          </div>
        </div>
      `;
    }

    let bodyHtml = '';
    if (tab === 'character') bodyHtml = this.renderInventoryTab();
    else if (tab === 'shop') bodyHtml = this.renderShopTab();
    else if (tab === 'craft') bodyHtml = this.renderCraftTab();
    else if (tab === 'skills') bodyHtml = this.renderSkillsTab();
    else if (tab === 'squad') bodyHtml = this.renderSquadTab();
    else if (tab === 'upgrades') bodyHtml = this.renderUpgradesAndAchievementsTab();
    else if (tab === 'quests') bodyHtml = this.renderQuestsAlliesFactionsTab();
    else if (tab === 'settings') bodyHtml = this.renderSettingsTab();

    return `
      <div class="modal-backdrop">
        <div class="modal-window">
          <div class="modal-header">
            <div class="modal-tabs">
              ${tabs
                .map(
                  (t) =>
                    `<button class="tab-btn ${tab === t.id ? 'active' : ''}" data-act="open-modal" data-val="${t.id}">${t.label}</button>`
                )
                .join('')}
            </div>
            <div style="display:flex;align-items:center;gap:10px">
              <span class="num" style="font-size:13px;font-weight:700;color:#fbbf24">₡ ${e.rpg.campaignCredits}</span>
              <span class="num" style="font-size:13px;font-weight:700;color:#38bdf8">◈ ${e.rpg.techModules}</span>
              <button class="btn btn-danger btn-sm" data-act="close-modal">✕ Закрыть</button>
            </div>
          </div>
          <div class="modal-body">${bodyHtml}</div>
        </div>
      </div>
    `;
  }

  // ----- INVENTORY + DRAG-AND-DROP QUICKBAR + SIDE-BY-SIDE WEAPON COMPARISON -----
  private renderInventoryTab(): string {
    const e = this.engine;
    const eq = e.rpg.equipped;

    // Quickbar strip inside inventory (draggable & drop targets!)
    const qStrip = e.rpg.quickSlots
      .map((uid, idx) => {
        const inv = e.getItemByUid(uid);
        const def = inv ? ITEMS[inv.defId] : null;
        const rar = def ? RARITY_INFO[def.rarity] : null;
        const active = e.rpg.activeQuickSlot === idx;
        const ev = inv && def ? evaluateWeapon(inv, def) : null;

        return `
          <div class="inv-qslot ${def ? 'filled' : ''} ${active ? 'active' : ''}"
               data-drop-qslot="${idx}"
               data-act="select-qslot" data-val="${idx}"
               ${uid ? `draggable="true" data-drag-uid="${uid}"` : ''}
               style="${rar && !active ? `border-color:${rar.color}` : ''}">
            <span class="qslot-key">[${idx + 1}]</span>
            ${
              def
                ? `<button class="qslot-clear" data-act="clear-qslot" data-val="${idx}" data-tip="Убрать оружие из быстрого слота">×</button>`
                : ''
            }
            <div style="padding-left:20px;font-size:12px;font-weight:700;color:${rar?.color ?? '#64748b'}">
              ${def ? `${esc(def.name)}${inv!.upgradeLevel > 0 ? ` +${inv!.upgradeLevel}` : ''}` : 'Перетащи оружие сюда'}
            </div>
            <div style="padding-left:20px;font-size:10.5px;color:#94a3b8" class="num">
              ${ev ? `DPS: ${ev.dps} • Урон: ${ev.damage}` : 'Пустой слот'}
            </div>
          </div>
        `;
      })
      .join('');

    // Filtered inventory grid
    const filtered = e.rpg.inventory.filter((it) => {
      const d = ITEMS[it.defId];
      if (!d) return false;
      if (this.invFilter === 'weapon') return d.category === 'weapon';
      if (this.invFilter === 'gear')
        return (
          d.category === 'armor' ||
          d.category === 'helmet' ||
          d.category === 'shoulders' ||
          d.category === 'gloves' ||
          d.category === 'back' ||
          d.category === 'implant' ||
          d.category === 'accessory'
        );
      if (this.invFilter === 'consumable') return d.category === 'consumable';
      return true;
    });

    if (this.selectedInvUid && !e.getItemByUid(this.selectedInvUid)) {
      this.selectedInvUid = e.getActiveWeaponItem()?.uid ?? e.rpg.inventory[0]?.uid ?? null;
    }

    const gridCells = filtered
      .map((it) => {
        const def = ITEMS[it.defId];
        const rar = RARITY_INFO[def.rarity];
        const qIdx = e.rpg.quickSlots.indexOf(it.uid);
        const isEquippedGear = Object.values(eq).includes(it.uid);
        const isSel = this.selectedInvUid === it.uid;
        const ev = def.category === 'weapon' ? evaluateWeapon(it, def) : null;

        return `
          <div class="inv-cell ${isSel ? 'selected' : ''}"
               style="border-color:${rar.color};background:${rar.bg}"
               data-act="inv-select" data-val="${it.uid}"
               ${def.category === 'weapon' ? `draggable="true" data-drag-uid="${it.uid}"` : ''}>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px">
              <span class="inv-badge" style="background:rgba(9,13,26,0.75);color:${rar.color}">${rar.name}</span>
              ${
                qIdx >= 0
                  ? `<span class="inv-badge" style="background:#fbbf24;color:#090d1a">Слот ${qIdx + 1}</span>`
                  : isEquippedGear
                    ? `<span class="inv-badge" style="background:#4ade80;color:#052e16">Надето</span>`
                    : it.quantity > 1
                      ? `<span class="inv-badge" style="background:#334155;color:#fff">×${it.quantity}</span>`
                      : ''
              }
            </div>
            <div style="font-size:12.5px;font-weight:700;color:#fff;margin-top:2px">
              ${esc(def.name)}${it.upgradeLevel > 0 ? ` <span style="color:#fbbf24">+${it.upgradeLevel}</span>` : ''}
            </div>
            <div style="font-size:11px;color:#cbd5e1" class="num">
              ${
                ev
                  ? `Урон: <b>${ev.damage}</b> • DPS: <b>${ev.dps}</b>`
                  : def.stats.armor
                    ? `Броня +${def.stats.armor} • HP +${def.stats.maxHp ?? 0}`
                    : def.stats.healHp
                      ? `Хил +${def.stats.healHp} HP`
                      : esc(def.description.slice(0, 42))
              }
            </div>
          </div>
        `;
      })
      .join('');

    // Right Detail & Comparison Panel
    const selItem = e.getItemByUid(this.selectedInvUid);
    const selDef = selItem ? ITEMS[selItem.defId] : null;
    let detailHtml = `<div style="color:#94a3b8;font-size:13px">Выбери предмет в сетке слева для подробного просмотра и сравнения характеристик.</div>`;

    if (selItem && selDef) {
      const rar = RARITY_INFO[selDef.rarity];
      const inQuick = isUidInQuickSlots(e.rpg, selItem.uid);
      let cmpHtml = '';
      let slotAssignBtns = '';

      if (selDef.category === 'weapon') {
        const curWep = e.getActiveWeaponItem();
        const curDef = e.getActiveWeaponDef();
        const cmp = compareWeapons(curWep, curDef, selItem, selDef);
        const isSame = curWep?.uid === selItem.uid;

        cmpHtml = `
          <div style="background:rgba(9,14,28,0.85);border:1px solid rgba(56,189,248,0.35);border-radius:10px;padding:9px;margin:8px 0">
            <div style="font-size:12px;font-weight:700;color:#67e8f9;margin-bottom:4px">
              ⚖ СРАВНЕНИЕ ${isSame ? '(ЭКИПИРОВАНО СЕЙЧАС)' : `ПРОТИВ: ${esc(curDef?.name ?? 'Нет')}`}
            </div>
            <table class="cmp-table num">
              <thead>
                <tr><th>Параметр</th><th>Текущее</th><th>Выбранное</th><th>Разница</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>Урон</td>
                  <td>${cmp.current?.damage ?? '—'}</td>
                  <td><b>${cmp.candidate.damage}</b></td>
                  <td>${isSame ? '<span class="delta-zero">—</span>' : fmtDelta(cmp.damageDelta)}</td>
                </tr>
                <tr>
                  <td>Темп /с</td>
                  <td>${cmp.current?.fireRate ?? '—'}</td>
                  <td><b>${cmp.candidate.fireRate}</b></td>
                  <td>${isSame ? '<span class="delta-zero">—</span>' : fmtDelta(cmp.fireRateDelta)}</td>
                </tr>
                <tr>
                  <td>DPS</td>
                  <td>${cmp.current?.dps ?? '—'}</td>
                  <td><b>${cmp.candidate.dps}</b></td>
                  <td>${isSame ? '<span class="delta-zero">—</span>' : fmtDelta(cmp.dpsDelta)}</td>
                </tr>
                <tr>
                  <td>Рейтинг</td>
                  <td>${cmp.current?.score ?? '—'}</td>
                  <td><b>${cmp.candidate.score}</b></td>
                  <td>${isSame ? '<span class="delta-zero">—</span>' : fmtDelta(cmp.scoreDelta)}</td>
                </tr>
              </tbody>
            </table>
            ${
              selDef.stats.specialEffect
                ? `<div style="font-size:11.5px;color:#fbbf24">✦ Эффект: ${SPECIAL_EFFECT_LABELS[selDef.stats.specialEffect] ?? selDef.stats.specialEffect}</div>`
                : ''
            }
          </div>
        `;

        slotAssignBtns = `
          <div style="margin:8px 0">
            <div style="font-size:11px;color:#94a3b8;margin-bottom:4px">Поместить в быстрый слот (или перетащи мышкой):</div>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              ${e.rpg.quickSlots
                .map(
                  (u, idx) =>
                    `<button class="btn btn-xs ${u === selItem.uid ? 'btn-gold' : ''}" data-act="assign-qslot" data-val="${selItem.uid}" data-val2="${idx}">Слот ${idx + 1}</button>`
                )
                .join('')}
            </div>
          </div>
        `;
      }

      const upgCostC = 70 * (selItem.upgradeLevel + 1);
      const upgCostT = 5 * (selItem.upgradeLevel + 1);
      const sellVal = Math.max(20, Math.round((selDef.shopCost?.credits ?? 80) * 0.45 * (1 + selItem.upgradeLevel * 0.2)));

      detailHtml = `
        <div style="border-left:4px solid ${rar.color};padding-left:10px;margin-bottom:8px">
          <div style="font-size:15px;font-weight:700;color:${rar.color}">
            ${esc(selDef.name)}${selItem.upgradeLevel > 0 ? ` +${selItem.upgradeLevel}` : ''}
          </div>
          <div style="font-size:11.5px;color:#94a3b8">${rar.name} • ${selDef.category.toUpperCase()}</div>
        </div>
        <p style="font-size:12.5px;color:#e2e8f0;margin-bottom:4px">${esc(selDef.description)}</p>
        <p style="font-size:11.5px;color:#94a3b8;font-style:italic;margin-bottom:8px">${esc(selDef.flavor)}</p>
        ${cmpHtml}
        ${slotAssignBtns}
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
          <button class="btn btn-green btn-sm" data-act="equip-item" data-val="${selItem.uid}">
            ${selDef.category === 'consumable' ? '🍺 Использовать' : '✓ Экипировать'}
          </button>
          ${
            selDef.category === 'weapon' && selItem.upgradeLevel < 5
              ? `<button class="btn btn-gold btn-sm" data-act="upgrade-weapon" data-val="${selItem.uid}">⬆ Заточить (${upgCostC}₡ / ${upgCostT}◈)</button>`
              : ''
          }
          <button class="btn btn-sm" data-act="sell-item" data-val="${selItem.uid}"
                  data-tip="Продать предмет (автоматически очистит слот быстрого доступа)">
            💰 Продать (+${sellVal}₡)
          </button>
          <button class="btn btn-danger btn-sm" data-act="delete-item-safe" data-val="${selItem.uid}"
                  data-tip="${inQuick ? 'Заблокировано: оружие закреплено в быстром слоте!' : 'Удалить/утилизировать предмет'}">
            🗑 Удалить
          </button>
        </div>
      `;
    }

    const eqSlotSummary = (label: string, uid: string | null) => {
      const def = e.getItemDefByUid(uid);
      return `<div class="stat-pill"><span style="color:#94a3b8">${label}:</span> <b style="color:${def ? RARITY_INFO[def.rarity].color : '#64748b'}">${def ? esc(def.name) : 'Пусто'}</b></div>`;
    };

    return `
      <div style="margin-bottom:6px;font-size:12.5px;font-weight:700;color:#67e8f9">
        ⚡ ПАНЕЛЬ БЫСТРОГО ДОСТУПА ОРУЖИЯ [1–${e.getQuickSlotCount()}] (перетаскивай оружие из сетки ниже или между слотами!):
      </div>
      <div class="inv-quickbar-strip">${qStrip}</div>

      <div class="inv-layout">
        <div class="panel-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px">
            <h3 style="margin:0;border:none;padding:0">🎒 Рюкзак (${e.rpg.inventory.length})</h3>
            <div style="display:flex;gap:4px">
              ${(
                [
                  ['all', 'Все'],
                  ['weapon', 'Оружие'],
                  ['gear', 'Броня/Импл.'],
                  ['consumable', 'Расходники']
                ] as const
              )
                .map(
                  ([k, lbl]) =>
                    `<button class="btn btn-xs ${this.invFilter === k ? 'btn-gold' : ''}" data-act="inv-filter" data-val="${k}">${lbl}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="inv-grid">${gridCells}</div>

          <div style="margin-top:12px">
            <div style="font-size:12px;font-weight:700;color:#67e8f9;margin-bottom:6px">🛡 ВНЕШНИЙ ВИД И ЭКИПИРОВКА ПИТЕРА (видно прямо в бою!)</div>
            <div class="peter-paperdoll-box">
              <canvas data-portrait="peter" width="96" height="96"></canvas>
              <div style="font-size:12px;color:#cbd5e1;line-height:1.5" class="num">
                <b style="color:#fbbf24;font-size:13.5px">Питер Гриффин • Ур. ${e.rpg.level}</b><br/>
                HP: <b style="color:#4ade80">${e.heroes.peter.maxHp}</b> • Щит: <b style="color:#38bdf8">${e.heroes.peter.maxShield}</b> • Броня: <b>${Math.round(e.getArmorValue())}</b><br/>
                Крит: <b style="color:#fbbf24">${Math.round(e.getCritChance() * 100)}%</b> • Башни: <b style="color:#22d3ee">+${Math.round((e.getTurretDamageMult() - 1) * 100)}%</b>
              </div>
            </div>
            <div class="stat-grid">
              ${eqSlotSummary('Шлем', eq.helmet)}
              ${eqSlotSummary('Броня/Куртка', eq.armor)}
              ${eqSlotSummary('Наплечники', eq.shoulders)}
              ${eqSlotSummary('Перчатки', eq.gloves)}
              ${eqSlotSummary('Спина', eq.back)}
              ${eqSlotSummary('Оптика', eq.implantOptics)}
              ${eqSlotSummary('Нейро', eq.implantNeural)}
              ${eqSlotSummary('Ядро', eq.implantCore)}
              ${eqSlotSummary('Аксесс. 1', eq.accessory1)}
              ${eqSlotSummary('Аксесс. 2', eq.accessory2)}
            </div>
          </div>
        </div>

        <div class="panel-box">
          <h3>🔍 Детали и Сравнение</h3>
          ${detailHtml}
        </div>
      </div>
    `;
  }

  // ----- SHOP TAB (ATOMIC PURCHASES + SMART AUTO-EQUIP!) -----
  private renderShopTab(): string {
    const e = this.engine;
    const shopItems = Object.values(ITEMS).filter((i) => i.shopCost);
    const curWep = e.getActiveWeaponItem();
    const curDef = e.getActiveWeaponDef();

    const cards = shopItems
      .map((def) => {
        const rar = RARITY_INFO[def.rarity];
        const can = e.canAffordCampaign(def.shopCost!);
        const costParts: string[] = [];
        if (def.shopCost?.credits) costParts.push(`₡ ${def.shopCost.credits}`);
        if (def.shopCost?.tech) costParts.push(`◈ ${def.shopCost.tech}`);

        let dpsLine = '';
        if (def.category === 'weapon') {
          const fakeInv = { uid: 'preview', defId: def.id, upgradeLevel: 0, quantity: 1 };
          const cmp = compareWeapons(curWep, curDef, fakeInv, def);
          dpsLine = `<div style="font-size:11.5px;margin-top:4px" class="num">DPS: <b>${cmp.candidate.dps}</b> (${fmtDelta(cmp.dpsDelta)}) • Урон: <b>${cmp.candidate.damage}</b> • ${cmp.isUpgrade ? '<span style="color:#4ade80">⬆ Улучшение!</span>' : '<span style="color:#94a3b8">Слабее текущего</span>'}</div>`;
        }

        return `
          <div class="item-card" style="border-color:${rar.color}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
              <div>
                <div style="font-size:13.5px;font-weight:700;color:${rar.color}">${esc(def.name)}</div>
                <div style="font-size:11px;color:#94a3b8">${rar.name} • ${def.category.toUpperCase()}</div>
              </div>
              <button class="btn ${can ? 'btn-gold' : ''} btn-sm" data-act="buy-shop-item" data-val="${def.id}" ${can ? '' : 'disabled'}>
                Купить (${costParts.join(' + ')})
              </button>
            </div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:4px">${esc(def.description)}</div>
            ${dpsLine}
          </div>
        `;
      })
      .join('');

    return `
      <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div style="font-size:13px;color:#cbd5e1">
          🕶 <b>Чёрный Рынок Квагмайра</b> — оплата из Казны кампании. При покупке более сильного оружия сработает умная авто-экипировка!
        </div>
        <div class="num" style="font-size:13.5px;font-weight:700;color:#fbbf24">
          Казна: ₡ ${e.rpg.campaignCredits} • ◈ ${e.rpg.techModules}
        </div>
      </div>
      <div class="grid-2-eq">${cards}</div>
    `;
  }

  // ----- CRAFTING TAB -----
  private renderCraftTab(): string {
    const e = this.engine;
    const cards = CRAFTING_RECIPES.map((rec) => {
      const def = ITEMS[rec.resultDefId];
      if (!def) return '';
      const rar = RARITY_INFO[def.rarity];
      const can = e.canAffordCampaign(rec.cost);
      const costStr = [
        rec.cost.credits ? `₡ ${rec.cost.credits}` : '',
        rec.cost.tech ? `◈ ${rec.cost.tech}` : ''
      ]
        .filter(Boolean)
        .join(' + ');

      return `
        <div class="item-card" style="border-color:${rar.color}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div>
              <div style="font-size:13.5px;font-weight:700;color:${rar.color}">${esc(def.name)} ${rec.quantity > 1 ? `×${rec.quantity}` : ''}</div>
              <div style="font-size:11px;color:#94a3b8">${rar.name}</div>
            </div>
            <button class="btn ${can ? 'btn-green' : ''} btn-sm" data-act="craft-recipe" data-val="${rec.id}" ${can ? '' : 'disabled'}>
              ⚒ Скрафтить (${costStr})
            </button>
          </div>
          <div style="font-size:12px;color:#cbd5e1;margin-top:4px">${esc(def.description)}</div>
        </div>
      `;
    }).join('');

    return `
      <div style="margin-bottom:10px;font-size:13px;color:#cbd5e1">
        ⚒ <b>Верстак Стьюи</b> — создавай редкие импланты, броню и экспериментальное оружие из Кредитов и Техно-модулей.
      </div>
      <div class="grid-2-eq">${cards}</div>
    `;
  }

  // ----- SKILLS & ATTRIBUTES TAB -----
  private renderSkillsTab(): string {
    const e = this.engine;
    const attrs = (Object.keys(ATTRIBUTE_META) as AttributeKey[])
      .map((k) => {
        const m = ATTRIBUTE_META[k];
        const base = e.rpg.attributes[k];
        const eff = e.getEffectiveAttr(k);
        return `
          <div class="item-card" style="border-color:${m.color}">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <b style="color:${m.color}">${m.name}</b>:
                <span class="num" style="font-size:15px;font-weight:700">${eff}</span>
                ${eff > base ? `<span style="color:#4ade80;font-size:11px">(+${eff - base} от экип.)</span>` : ''}
              </div>
              <button class="btn btn-gold btn-xs" data-act="alloc-attr" data-val="${k}" ${e.rpg.statPoints > 0 ? '' : 'disabled'}>+1</button>
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-top:3px">${esc(m.effect)}</div>
          </div>
        `;
      })
      .join('');

    const branches: SkillBranch[] = ['assault', 'engineer', 'cybersoldier'];
    const trees = branches
      .map((br) => {
        const meta = SKILL_BRANCH_META[br];
        const list = SKILLS.filter((s) => s.branch === br)
          .map((s) => {
            const rank = e.getSkillRank(s.id);
            const reqMet = !s.requires || e.getSkillRank(s.requires) > 0;
            const can = e.rpg.skillPoints > 0 && rank < s.maxRank && reqMet;
            return `
              <div class="item-card" style="border-color:${rank > 0 ? meta.color : '#334155'}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                  <div style="font-size:12.5px;font-weight:700">${s.icon} ${esc(s.name)} <span style="color:#fbbf24">${rank}/${s.maxRank}</span></div>
                  <button class="btn btn-xs ${can ? 'btn-gold' : ''}" data-act="unlock-skill" data-val="${s.id}" ${can ? '' : 'disabled'}>
                    ${rank >= s.maxRank ? 'МАКС' : 'Изучить'}
                  </button>
                </div>
                <div style="font-size:11px;color:#cbd5e1;margin-top:3px">${esc(s.description)}</div>
              </div>
            `;
          })
          .join('');
        return `
          <div class="panel-box">
            <h3 style="color:${meta.color}">${meta.name}</h3>
            <div style="font-size:11.5px;color:#94a3b8;margin-bottom:8px">${esc(meta.subtitle)}</div>
            ${list}
          </div>
        `;
      })
      .join('');

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;background:rgba(15,23,42,0.85);padding:9px 12px;border-radius:10px;border-left:4px solid #22d3ee">
        <div style="display:flex;gap:14px;font-size:13.5px;font-weight:700">
          <span style="color:#67e8f9">⚡ ПРОКАЧКА ПИТЕРА ГРИФФИНА</span>
          <span style="color:#fbbf24">Очки характеристик: ${e.rpg.statPoints}</span>
          <span style="color:#38bdf8">Очки навыков: ${e.rpg.skillPoints}</span>
        </div>
        <button class="btn btn-xs btn-primary" data-act="open-modal" data-val="squad">👥 Улучшить союзников →</button>
      </div>
      <div class="grid-3" style="margin-bottom:14px">${attrs}</div>
      <div class="grid-3">${trees}</div>
    `;
  }

  // ----- DEDICATED ALLY-ONLY SQUAD UPGRADES TAB (STRICTLY NO PETER UPGRADES!) -----
  private renderSquadTab(): string {
    const e = this.engine;

    const cards = SQUAD_ALLIES.map((allyId) => {
      const def = ALLIES[allyId];
      const unlocked = e.unlockedAllies.has(allyId);
      const recSec = e.getAllyRecoveryRemaining(allyId);
      const recovering = recSec > 0;
      const upgs = getSquadUpgradesForAlly(allyId);
      const heroState = e.heroes[allyId];
      const effDmg = Math.round((def.baseDamage + e.rpg.level * 4) * e.getAllyDamageMult(allyId));
      const effRate = Number((def.fireRate * e.getAllyFireRateMult(allyId)).toFixed(2));
      const effArmor = e.getAllyEffectiveArmor(allyId);
      const effRecDur = e.getAllyRecoveryDuration(allyId);

      const upgRows = upgs
        .map((u) => {
          const rank = e.getAllyUpgradeRank(u.id);
          const maxed = rank >= u.maxRank;
          const cost = getSquadUpgradeCost(u.id, rank);
          const can = unlocked && !maxed && e.canAffordCampaign(cost);
          const pips = Array.from({ length: u.maxRank }, (_, i) => `<span class="rank-pip ${i < rank ? 'filled' : ''}"></span>`).join('');

          return `
            <div class="squad-upg-row">
              <div style="flex:1">
                <div style="font-size:12.5px;font-weight:700;color:#f8fafc">
                  ${u.icon} ${esc(u.name)} <span style="color:#fbbf24;font-size:11px">(${rank}/${u.maxRank})</span>
                  <span class="rank-pips">${pips}</span>
                </div>
                <div style="font-size:11px;color:#94a3b8;margin-top:2px">${esc(u.description)}</div>
              </div>
              <button class="btn ${can ? 'btn-gold' : ''} btn-xs" data-act="buy-squad-upgrade" data-val="${u.id}" ${can ? '' : 'disabled'}>
                ${maxed ? '★ МАКС' : `${cost.credits}₡ + ${cost.tech}◈`}
              </button>
            </div>
          `;
        })
        .join('');

      return `
        <div class="squad-card ${!unlocked ? 'locked' : ''}" style="border-color:${recovering ? '#ef4444' : unlocked ? def.color : '#334155'}">
          <div style="display:flex;gap:10px;align-items:center">
            <canvas data-portrait="${allyId}" width="56" height="56" style="width:56px;height:56px;border-radius:10px;border:2px solid ${def.color};image-rendering:pixelated;flex-shrink:0"></canvas>
            <div style="flex:1">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                <span style="font-size:15px;font-weight:700;color:${def.color}">${esc(def.name)}</span>
                ${
                  !unlocked
                    ? `<span class="inv-badge" style="background:#334155;color:#cbd5e1">🔒 Ур. ${def.unlockLevel}</span>`
                    : recovering
                      ? `<span class="recovery-pill num">🏥 Восстановление: ${fmtRecovery(recSec)}</span>`
                      : `<span class="inv-badge" style="background:rgba(34,197,94,0.22);color:#4ade80;border:1px solid #4ade80">✓ Готов к бою</span>`
                }
              </div>
              <div style="font-size:11.5px;color:#cbd5e1">${esc(def.title)} • ${esc(def.role)}</div>
              <div style="font-size:11px;color:#94a3b8;margin-top:3px" class="num">
                ❤ HP: <b style="color:#4ade80">${heroState?.maxHp ?? def.baseHp}</b> •
                🛡 Защита: <b>${effArmor}</b> •
                💥 Урон: <b style="color:#fbbf24">${effDmg}</b> •
                ⚡ Темп: <b>${effRate}/с</b> •
                🏥 Лечение: <b>${effRecDur}с</b>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">${upgRows}</div>
        </div>
      `;
    }).join('');

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;background:rgba(15,23,42,0.88);padding:10px 13px;border-radius:10px;border-left:4px solid #ec4899">
        <div>
          <div style="font-size:14px;font-weight:700;color:#f472b6">👥 УЛУЧШЕНИЕ СОЮЗНИКОВ ОТРЯДА</div>
          <div style="font-size:12px;color:#cbd5e1">
            Здесь прокачиваются <b>только союзники</b>. Питер Гриффин улучшается отдельно во вкладке «⚡ Навыки»!
            Если союзник погибает в бою, он уходит на восстановление и временно недоступен до окончания таймера.
          </div>
        </div>
        <button class="btn btn-xs" data-act="open-modal" data-val="skills">⚡ Навыки Питера →</button>
      </div>
      <div class="squad-grid">${cards}</div>
    `;
  }

  // ----- CINEMATIC BOSS INTRO CUTSCENE OVERLAY -----
  private renderBossIntroOverlay(): string {
    const intro = this.engine.activeBossIntro;
    if (!intro) return '';
    const d = intro.def;
    const isGrok = Boolean(d.isGrokIntro);
    const pct = Math.min(100, (intro.elapsed / intro.duration) * 100);
    const reactionLabels = {
      surprised: '😱 РЕАКЦИЯ ПИТЕРА: ШОК',
      serious: '😤 РЕАКЦИЯ ПИТЕРА: СЕРЬЁЗНЫЙ НАСТРОЙ',
      confident: '😎 РЕАКЦИЯ ПИТЕРА: САМОУВЕРЕННОСТЬ',
      burp: '🤢 РЕАКЦИЯ ПИТЕРА: ФИРМЕННАЯ ОТРЫЖКА!'
    };

    return `
      <div class="boss-intro-backdrop">
        <div class="boss-intro-box ${isGrok ? 'grok-intro' : ''}" style="border-color:${d.accentColor}">
          <div class="boss-intro-letterbox">
            <span style="font-size:12px;font-weight:700;letter-spacing:1px;color:${d.accentColor}">${isGrok ? '⟁' : '⚠'} ${esc(d.threatTag)}</span>
            <span style="font-size:11.5px;font-weight:700;color:#fbbf24">${reactionLabels[d.peterReaction]}</span>
          </div>
          <canvas id="boss-intro-canvas" class="boss-intro-stage" width="${isGrok ? 720 : 640}" height="${isGrok ? 270 : 240}"></canvas>
          <div class="boss-intro-caption">
            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap">
              <div>
                <div style="font-size:${isGrok ? '22px' : '24px'};font-weight:700;color:${isGrok ? '#e0f2fe' : '#fff'};text-shadow:0 2px 16px ${d.accentColor}">
                  ${esc(d.bannerTitle ?? d.title)}
                </div>
                <div style="font-size:13px;font-weight:700;color:${d.accentColor};margin-bottom:5px">${esc(d.nickname)}</div>
                <div style="font-size:14px;color:#f8fafc;font-style:italic">${esc(d.peterQuip)}</div>
              </div>
              <div>
                ${
                  intro.canSkip
                    ? `<button class="btn btn-gold btn-sm" data-act="skip-boss-intro">⏩ Пропустить [SPACE]</button>`
                    : `<span style="font-size:11.5px;color:#94a3b8">${isGrok ? 'Пробуждение Финального Интеллекта...' : 'Первая встреча с боссом...'}</span>`
                }
              </div>
            </div>
            <div style="height:4px;background:#1e293b;border-radius:4px;overflow:hidden;margin-top:10px">
              <div id="boss-intro-progress" style="height:100%;width:${pct}%;background:${d.accentColor}"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ----- PERMANENT UPGRADES & ACHIEVEMENTS TAB -----
  private renderUpgradesAndAchievementsTab(): string {
    const e = this.engine;

    const upgCards = PERMANENT_UPGRADE_LIST.map((id) => {
      const def = PERMANENT_UPGRADES[id];
      const rank = e.permanentUpgrades[id] ?? 0;
      const maxed = rank >= def.maxRank;
      const cost = getPermanentUpgradeCost(id, rank);
      const can = !maxed && e.canAffordCampaign(cost);

      return `
        <div class="item-card" style="border-color:${rank > 0 ? '#fbbf24' : '#475569'}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
            <div>
              <div style="font-size:14px;font-weight:700;color:#fff">${def.icon} ${esc(def.name)} <span style="color:#fbbf24">(${rank}/${def.maxRank})</span></div>
              <div style="font-size:12px;color:#cbd5e1;margin-top:3px">${esc(def.description)}</div>
            </div>
            <button class="btn ${can ? 'btn-gold' : ''} btn-sm" data-act="buy-perm-upgrade" data-val="${id}" ${can ? '' : 'disabled'}>
              ${maxed ? '★ МАКС' : `Купить (${cost.credits}₡ + ${cost.tech}◈)`}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const achCards = ACHIEVEMENTS.map((a) => {
      const done = e.achievements.has(a.id);
      return `
        <div class="item-card" style="border-color:${done ? '#4ade80' : '#334155'};opacity:${done ? 1 : 0.65}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="color:${done ? '#4ade80' : '#cbd5e1'}">${a.icon} ${esc(a.name)}</b>
            <span style="font-size:11px;color:#fbbf24">${done ? '✓ ПОЛУЧЕНО' : `+${a.rewardCredits}₡ / +${a.rewardTech}◈`}</span>
          </div>
          <div style="font-size:11.5px;color:#94a3b8;margin-top:3px">${esc(a.description)}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="grid-2-eq">
        <div class="panel-box">
          <h3>🏛 Постоянные Улучшения Кампании</h3>
          <p style="font-size:12px;color:#94a3b8;margin-bottom:10px">
            Переносятся между всеми 30 уровнями и режимом ULTRA SUPER MEGA HARD!
          </p>
          ${upgCards}
        </div>
        <div class="panel-box">
          <h3>🏆 Достижения (${e.achievements.size}/${ACHIEVEMENTS.length})</h3>
          <p style="font-size:12px;color:#94a3b8;margin-bottom:10px">
            Выполняй подвиги, чтобы получать бонусные Кредиты и Техно-модули!
          </p>
          ${achCards}
        </div>
      </div>
    `;
  }

  // ----- QUESTS, ALL 7 ALLIES & 6 AI FACTIONS CODEX TAB -----
  private renderQuestsAlliesFactionsTab(): string {
    const e = this.engine;

    const questsHtml = QUESTS.map((q) => {
      const prog = e.quests.find((p) => p.id === q.id);
      const status = prog ? (prog.status === 'completed' ? '✓ Выполнено' : '● Активно') : '🔒 Закрыто';
      const objList = (prog?.objectives ?? q.objectives)
        .map((o) => `<div style="font-size:11.5px;color:${o.current >= o.required ? '#4ade80' : '#cbd5e1'}">• ${esc(o.text)} (${o.current}/${o.required})</div>`)
        .join('');
      return `
        <div class="item-card" style="border-color:${prog?.status === 'completed' ? '#4ade80' : prog ? '#22d3ee' : '#334155'}">
          <div style="display:flex;justify-content:space-between">
            <b>${esc(q.title)}</b>
            <span style="font-size:11px;color:#fbbf24">${status}</span>
          </div>
          <div style="font-size:11.5px;color:#94a3b8;margin:3px 0">${esc(q.description)}</div>
          ${objList}
          <div style="font-size:11px;color:#fbbf24;margin-top:4px">Награда: +${q.rewardXp} XP • +${q.rewardCredits} ₡ • +${q.rewardTech} ◈</div>
        </div>
      `;
    }).join('');

    const alliesHtml = ALLY_ORDER.map((id) => {
      const a = ALLIES[id];
      const unlocked = e.unlockedAllies.has(id);
      return `
        <div class="item-card" style="border-color:${unlocked ? a.color : '#334155'};opacity:${unlocked ? 1 : 0.6};display:flex;gap:10px;align-items:center">
          <canvas data-portrait="${id}" width="52" height="52" style="width:52px;height:52px;border-radius:8px;border:1.5px solid ${a.color};flex-shrink:0"></canvas>
          <div>
            <div style="font-size:13px;font-weight:700;color:${a.color}">
              ${esc(a.name)} ${unlocked ? '✓ В ОТРЯДЕ' : `🔒 Ур. ${a.unlockLevel}`}
            </div>
            <div style="font-size:11px;color:#e2e8f0">${esc(a.role)}</div>
            <div style="font-size:11px;color:#94a3b8">${esc(a.bio)}</div>
          </div>
        </div>
      `;
    }).join('');

    const factionsHtml = FACTION_ORDER.map((fid) => {
      const f = FACTIONS[fid];
      return `
        <div class="item-card" style="border-color:${f.primaryColor}">
          <div style="font-size:13px;font-weight:700;color:${f.primaryColor}">${f.symbol} ${esc(f.name)}</div>
          <div style="font-size:11.5px;color:#e2e8f0">${esc(f.tagline)}</div>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px">${esc(f.specialty)}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="grid-3">
        <div class="panel-box"><h3>📜 Сюжетные Задания</h3>${questsHtml}</div>
        <div class="panel-box"><h3>👥 7 Героев Сопротивления</h3>${alliesHtml}</div>
        <div class="panel-box"><h3>🤖 Фракции Роботов ИИ</h3>${factionsHtml}</div>
      </div>
    `;
  }

  // ----- SETTINGS TAB (INCLUDING AUTO-EQUIP TOGGLE!) -----
  private renderSettingsTab(): string {
    const s = this.engine.settings;
    return `
      <div class="grid-2-eq">
        <div class="panel-box">
          <h3>⚙ Настройки Игры и Инвентаря</h3>
          <div class="item-card">
            <label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer">
              <span><b>Авто-проверка лучшего оружия</b><br><small style="color:#94a3b8">Показывать окно «Новое оружие лучше текущего. Экипировать?» при получении апгрейда</small></span>
              <input type="checkbox" data-act="toggle-auto-equip" ${s.autoEquipBetterWeapons ? 'checked' : ''} style="width:18px;height:18px"/>
            </label>
          </div>
          <div class="item-card">
            <label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer">
              <span>Показывать радиусы башен при выделении</span>
              <input type="checkbox" data-act="toggle-ranges" ${s.showRanges ? 'checked' : ''} style="width:18px;height:18px"/>
            </label>
          </div>
          <div class="item-card">
            <label style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin-bottom:8px">
              <span>Отключить весь звук (Mute)</span>
              <input type="checkbox" data-act="toggle-mute" ${s.muted ? 'checked' : ''} style="width:18px;height:18px"/>
            </label>
            <div style="margin-bottom:6px">
              Громкость музыки: <input type="range" min="0" max="1" step="0.05" value="${s.musicVolume}" data-act="music-vol" style="width:100%"/>
            </div>
            <div>
              Громкость эффектов: <input type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" data-act="sfx-vol" style="width:100%"/>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
            <button class="btn btn-gold btn-sm" data-act="save-now">💾 Сохранить сейчас</button>
            <button class="btn btn-sm" data-act="reset-tutorial">💡 Сбросить обучение</button>
          </div>
        </div>

        <div class="panel-box">
          <h3>💾 Экспорт / Импорт Сохранения v3</h3>
          <p style="font-size:12px;color:#94a3b8;margin-bottom:8px">
            Скопируй JSON для резервной копии или вставь сохранение и нажми «Импортировать»:
          </p>
          <textarea data-act="save-json-input" style="width:100%;height:210px;background:#090d1a;color:#67e8f9;border:1px solid #334155;border-radius:8px;padding:8px;font-family:monospace;font-size:11px;resize:none">${esc(this.saveJsonText)}</textarea>
          <div style="margin-top:8px;display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" data-act="import-save">📥 Импортировать JSON</button>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 5. VICTORY / DEFEAT OVERLAY
  // =========================================================================
  private renderEndScreen(victory: boolean): string {
    const e = this.engine;
    const stars = e.lastStageStars;
    const nextLvlNum = e.currentLevelNumber + 1;
    const hasNext = victory && nextLvlNum <= CAMPAIGN_LEVEL_COUNT;

    return `
      <div class="fullscreen-overlay" style="background:rgba(4,7,18,0.82)">
        <div class="panel-box" style="width:min(520px,94vw);text-align:center;border:2px solid ${victory ? '#4ade80' : '#ef4444'}">
          <h2 style="font-size:28px;color:${victory ? (e.level.isGrokFinale ? '#67e8f9' : '#4ade80') : '#ef4444'};margin-bottom:6px">
            ${
              victory
                ? e.level.isUltraHard
                  ? '☠ ULTRA SUPER MEGA HARD ПРОЙДЕН!'
                  : e.level.isGrokFinale
                    ? '⟁ GROK ПОВЕРЖЕН! NEXUS: ZERO HOUR ЗАВЕРШЁН!'
                    : '🏆 ПОБЕДА!'
                : '💥 БАЗА РАЗРУШЕНА!'
            }
          </h2>
          <div style="font-size:14px;color:#e2e8f0;margin-bottom:8px">
            Уровень ${e.currentLevelNumber}: ${esc(e.level.name)}
          </div>
          ${
            victory
              ? `
            <div style="font-size:32px;color:#fbbf24;letter-spacing:6px;margin:8px 0">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
            <div style="font-size:14px;color:#cbd5e1;margin-bottom:14px" class="num">
              Награда кампании: <b style="color:#fbbf24">+${e.lastStageRewardCredits} ₡</b> • <b style="color:#38bdf8">+${e.lastStageRewardTech} ◈</b>
            </div>
            ${
              e.currentLevelNumber === 30
                ? `<div style="padding:8px;border-radius:10px;background:rgba(0,180,255,0.18);border:1px solid #00b4ff;color:#67e8f9;margin-bottom:12px;font-weight:700">⟁ ОТКРЫТ ФИНАЛ (УР. 31): NEXUS: ZERO HOUR — БИТВА С GROK!</div>`
                : e.currentLevelNumber === GROK_FINALE_LEVEL_ID
                  ? `<div style="padding:8px;border-radius:10px;background:rgba(239,68,68,0.2);border:1px solid #ef4444;color:#fda4af;margin-bottom:12px;font-weight:700">☠ ОТКРЫТ СЕКРЕТНЫЙ РЕЖИМ ULTRA SUPER MEGA HARD (УР. 32)!</div>`
                  : ''
            }
          `
              : `<p style="color:#94a3b8;font-size:13px;margin-bottom:16px">Перестрой оборону, смени приоритеты башен или прокачай постоянные улучшения!</p>`
          }

          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px">
            ${hasNext ? `<button class="btn btn-green btn-lg" data-act="next-level">▶ УРОВЕНЬ ${nextLvlNum}</button>` : ''}
            <button class="btn btn-primary" data-act="retry-level">🔄 Повторить</button>
            <button class="btn btn-gold" data-act="open-modal" data-val="upgrades">🏛 Улучшения</button>
            <button class="btn" data-act="open-world-map">🗺 Карта мира</button>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 6. DIALOGUE BOX (SPACE + LMB ONLY! ZERO ENTER!)
  // =========================================================================
  private renderDialogueBox(): string {
    const cur = this.dialogueQueue[this.dialogueIdx];
    if (!cur) return '';
    const doneTyping = this.dialogueTypedChars >= cur.text.length;
    const shownText = cur.text.slice(0, Math.floor(this.dialogueTypedChars));
    const hasChoices = Boolean(doneTyping && cur.choices && cur.choices.length > 0);

    const choicesHtml = hasChoices
      ? `
        <div class="dialogue-choices">
          ${cur.choices!
            .map(
              (c, idx) => `
              <button class="dialogue-choice-btn ${idx === this.dialogueChoiceIdx ? 'selected' : ''}"
                      data-dlg-choice="${idx}">
                ${idx === this.dialogueChoiceIdx ? '▶ ' : ''}${esc(c.label)}
              </button>
            `
            )
            .join('')}
        </div>
      `
      : '';

    return `
      <div class="dialogue-backdrop">
        <div class="dialogue-panel" id="dialogue-panel">
          <canvas data-portrait="${cur.speaker}" data-talking="${doneTyping ? '0' : '1'}" width="96" height="96"></canvas>
          <div style="flex:1">
            <div class="dialogue-speaker">${esc(cur.name)}</div>
            <div class="dialogue-text" id="dlg-text-body">${esc(shownText)}</div>
            ${choicesHtml}
            <div class="dialogue-footer">
              <span>Реплика ${this.dialogueIdx + 1} / ${this.dialogueQueue.length}</span>
              <span class="space-hint-badge">
                ${
                  !doneTyping
                    ? 'SPACE или ЛКМ — показать весь текст'
                    : hasChoices
                      ? '↑/↓ + SPACE или клик ЛКМ по ответу'
                      : 'SPACE или ЛКМ — продолжить ▶'
                }
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
