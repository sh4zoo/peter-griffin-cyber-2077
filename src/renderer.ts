// Kingdom Rush 2D Pixel-Art Battlefield Renderer v3
// Renders all 6 Chapter Biomes (30 Levels + USMH), 20 Unique Towers, 7 Playable Heroes,
// 6 AI Factions, 7 Bosses, Secret Crates, Auras & crisp VFX!

import { ALLIES } from './data/allies';
import { ENEMIES, FACTIONS } from './data/enemies';
import { TOWERS } from './data/towers';
import type { GameEngine } from './engine';
import {
  drawAllyHero,
  drawFactionRobot,
  drawFriendlyGuardUnit,
  drawTower20
} from './sprites';
import type { LevelDef } from './types';

interface RainStreak {
  x: number;
  y: number;
  len: number;
  spd: number;
}

export class GameRenderer {
  private terrainCache = new Map<number, HTMLCanvasElement>();
  private rain: RainStreak[] = [];

  constructor() {
    for (let i = 0; i < 85; i++) {
      this.rain.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        len: 10 + Math.random() * 12,
        spd: 420 + Math.random() * 220
      });
    }
  }

  private getTerrainCanvas(level: LevelDef): HTMLCanvasElement {
    const cached = this.terrainCache.get(level.levelNumber);
    if (cached) return cached;

    const c = document.createElement('canvas');
    c.width = level.width;
    c.height = level.height;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    let seed = level.levelNumber * 9371 + 17;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const biome = level.biome;
    // 1. Rich Textured Biome Terrain per Chapter (6 Distinct Visual Biomes!)
    if (biome === 'neo_peterburg') {
      ctx.fillStyle = '#182236';
      ctx.fillRect(0, 0, level.width, level.height);
      for (let y = 0; y < level.height; y += 32) {
        for (let x = 0; x < level.width; x += 32) {
          const r = rand();
          ctx.fillStyle = r < 0.35 ? '#1b273e' : r < 0.7 ? '#1f2c45' : '#161f32';
          ctx.fillRect(x, y, 30, 30);
          ctx.fillStyle = '#263654';
          ctx.fillRect(x, y, 30, 2);
          if (r > 0.8) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
            ctx.fillRect(x + 6, y + 10, 14, 8);
          }
        }
      }
    } else if (biome === 'dead_factories') {
      ctx.fillStyle = '#1d1c1a';
      ctx.fillRect(0, 0, level.width, level.height);
      for (let y = 0; y < level.height; y += 40) {
        for (let x = 0; x < level.width; x += 40) {
          const r = rand();
          ctx.fillStyle = r < 0.45 ? '#242320' : '#2c2925';
          ctx.fillRect(x + 2, y + 2, 36, 36);
          ctx.fillStyle = '#3d3934';
          ctx.fillRect(x + 2, y + 2, 36, 2);
          ctx.fillStyle = '#57534e';
          ctx.fillRect(x + 5, y + 5, 3, 3);
          ctx.fillRect(x + 32, y + 32, 3, 3);
        }
      }
    } else if (biome === 'sector_n13') {
      // Underground Secret Lab Grid with Violet/Indigo Tech Floor
      ctx.fillStyle = '#131026';
      ctx.fillRect(0, 0, level.width, level.height);
      for (let y = 0; y < level.height; y += 36) {
        for (let x = 0; x < level.width; x += 36) {
          const r = rand();
          ctx.fillStyle = r < 0.5 ? '#191533' : '#1f1a3e';
          ctx.fillRect(x + 1, y + 1, 34, 34);
          if (r > 0.82) {
            ctx.fillStyle = 'rgba(168, 85, 247, 0.22)';
            ctx.fillRect(x + 8, y + 16, 18, 3);
          }
        }
      }
    } else if (biome === 'neon_city') {
      const g = ctx.createLinearGradient(0, 0, 0, level.height);
      g.addColorStop(0, '#0a061c');
      g.addColorStop(0.5, '#150a30');
      g.addColorStop(1, '#090517');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, level.width, level.height);
      for (let i = 0; i < 60; i++) {
        const bx = Math.floor(rand() * 32) * 40;
        const by = Math.floor(rand() * 18) * 40;
        const bw = 52 + Math.floor(rand() * 2) * 32;
        const bh = 52 + Math.floor(rand() * 2) * 32;
        ctx.fillStyle = '#120b29';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = rand() > 0.5 ? 'rgba(236, 72, 153, 0.24)' : 'rgba(56, 189, 248, 0.24)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
      }
    } else if (biome === 'nexus_territory') {
      // Obsidian fortress grid with glowing gold/amber server traces
      ctx.fillStyle = '#141118';
      ctx.fillRect(0, 0, level.width, level.height);
      for (let y = 0; y < level.height; y += 36) {
        for (let x = 0; x < level.width; x += 36) {
          const r = rand();
          ctx.fillStyle = r < 0.5 ? '#1a1520' : '#221b28';
          ctx.fillRect(x + 2, y + 2, 32, 32);
          if (r > 0.78) {
            ctx.fillStyle = 'rgba(245, 158, 11, 0.24)';
            ctx.fillRect(x + 4, y + 16, 28, 2);
          }
        }
      }
    } else {
      // FINAL WAR / ULTRA SUPER MEGA HARD: Breached Crimson-Obsidian Spire Citadel!
      const g = ctx.createLinearGradient(0, 0, level.width, level.height);
      g.addColorStop(0, '#1a0712');
      g.addColorStop(0.5, '#12081e');
      g.addColorStop(1, '#240914');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, level.width, level.height);
      for (let y = 0; y < level.height; y += 40) {
        for (let x = 0; x < level.width; x += 40) {
          const r = rand();
          ctx.fillStyle = r < 0.5 ? 'rgba(30, 15, 32, 0.7)' : 'rgba(42, 14, 28, 0.7)';
          ctx.fillRect(x + 2, y + 2, 36, 36);
          if (r > 0.8) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.26)';
            ctx.fillRect(x + 6, y + 18, 24, 3);
          }
        }
      }
    }

    // 2. Winding Multi-Lane Roads
    const roadStyles: Record<string, { fill: string; curb: string; inner: string; dash: string }> = {
      neo_peterburg: { fill: '#2c394f', curb: '#0e1524', inner: '#38bdf8', dash: 'rgba(103, 232, 249, 0.42)' },
      dead_factories: { fill: '#36332e', curb: '#eab308', inner: '#78716c', dash: 'rgba(250, 204, 21, 0.45)' },
      sector_n13: { fill: '#231e44', curb: '#a855f7', inner: '#c084fc', dash: 'rgba(216, 180, 254, 0.42)' },
      neon_city: { fill: '#1c183b', curb: '#ec4899', inner: '#22d3ee', dash: 'rgba(244, 114, 182, 0.45)' },
      nexus_territory: { fill: '#292130', curb: '#f59e0b', inner: '#fbbf24', dash: 'rgba(251, 191, 36, 0.45)' },
      final_war: { fill: '#2a1624', curb: '#ef4444', inner: '#ec4899', dash: 'rgba(248, 113, 113, 0.5)' }
    };
    const st = roadStyles[biome] ?? roadStyles.neo_peterburg;

    const strokeLanes = (width: number, color: string, dash: number[] = []) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.setLineDash(dash);
      for (const lane of level.lanes) {
        ctx.beginPath();
        ctx.moveTo(lane[0].x, lane[0].y);
        for (let i = 1; i < lane.length; i++) ctx.lineTo(lane[i].x, lane[i].y);
        ctx.stroke();
      }
      ctx.restore();
    };

    ctx.save();
    ctx.translate(0, 6);
    strokeLanes(72, 'rgba(3, 6, 15, 0.55)');
    ctx.restore();
    strokeLanes(66, '#0b101d');
    strokeLanes(60, st.curb);
    strokeLanes(54, st.fill);
    strokeLanes(48, st.inner);
    strokeLanes(44, st.fill);
    strokeLanes(3, st.dash, [14, 14]);

    this.terrainCache.set(level.levelNumber, c);
    return c;
  }

  public render(ctx: CanvasRenderingContext2D, engine: GameEngine, w: number, h: number, dt: number): void {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#060914';
    ctx.fillRect(0, 0, w, h);

    const level = engine.level;
    const scale = Math.min(w / level.width, h / level.height);
    const ox = Math.floor((w - level.width * scale) / 2);
    const oy = Math.floor((h - level.height * scale) / 2);
    engine.viewScale = scale;
    engine.viewOffsetX = ox;
    engine.viewOffsetY = oy;

    ctx.save();
    ctx.translate(ox + engine.shakeX * scale, oy + engine.shakeY * scale);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, level.width, level.height);
    ctx.clip();

    ctx.drawImage(this.getTerrainCanvas(level), 0, 0);
    this.drawAnimatedRoadChevrons(ctx, level, engine.elapsed);
    this.drawMapDecos(ctx, level, engine.elapsed);
    this.drawBuildPads(ctx, engine);
    this.drawSupplyCrates(ctx, engine);
    this.drawTowerAuras(ctx, engine);
    this.drawBaseCitadel(ctx, engine);
    this.drawYSortedEntities(ctx, engine);
    this.drawBeams(ctx, engine);
    this.drawProjectiles(ctx, engine);
    this.drawAirstrikePlane(ctx, engine);
    this.drawParticles(ctx, engine);
    this.drawRallyAndTexts(ctx, engine);
    this.drawEntranceWaveSkull(ctx, engine);
    this.drawWeatherAndLighting(ctx, engine, dt);
    this.drawHoveredEnemyTooltip(ctx, engine);
    this.drawBossBanner(ctx, engine);

    ctx.restore();
  }

  private drawAnimatedRoadChevrons(ctx: CanvasRenderingContext2D, level: LevelDef, elapsed: number): void {
    ctx.save();
    ctx.strokeStyle = level.isUltraHard ? 'rgba(239, 68, 68, 0.45)' : 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2.5;
    for (const lane of level.lanes) {
      for (let i = 0; i < lane.length - 1; i++) {
        const a = lane[i];
        const b = lane[i + 1];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const step = 92;
        const offset = (elapsed * 34) % step;
        for (let d = offset; d < segLen - 16; d += step) {
          const px = a.x + Math.cos(ang) * d;
          const py = a.y + Math.sin(ang) * d;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(-6, -7);
          ctx.lineTo(4, 0);
          ctx.lineTo(-6, 7);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  private drawMapDecos(ctx: CanvasRenderingContext2D, level: LevelDef, elapsed: number): void {
    for (const d of level.decos) {
      ctx.save();
      if (d.kind === 'water_pool' || d.kind === 'toxic_vat') {
        const w = d.w ?? 140;
        const h = d.h ?? 65;
        const isToxic = d.kind === 'toxic_vat';
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(d.x - 4, d.y - 4, w + 8, h + 8);
        ctx.fillStyle = isToxic ? '#15803d' : '#0369a1';
        ctx.fillRect(d.x, d.y, w, h);
        ctx.fillStyle = isToxic ? '#86efac' : '#7dd3fc';
        for (let i = 0; i < 5; i++) {
          ctx.fillRect(d.x + 12 + ((i * 29 + Math.floor(elapsed * 14)) % (w - 28)), d.y + 12 + ((i * 17) % (h - 20)), 14, 4);
        }
      } else if (d.kind === 'ruined_building') {
        const w = d.w ?? 135;
        const h = d.h ?? 62;
        ctx.fillStyle = 'rgba(4,7,16,0.5)';
        ctx.fillRect(d.x + 6, d.y + 6, w, h);
        ctx.fillStyle = '#25324a';
        ctx.fillRect(d.x, d.y, w, h);
        for (let wy = d.y + 14; wy < d.y + h - 8; wy += 16) {
          for (let wx = d.x + 10; wx < d.x + w - 14; wx += 22) {
            ctx.fillStyle = (wx + wy) % 3 === 0 ? d.color : '#0f172a';
            ctx.fillRect(wx, wy, 12, 8);
          }
        }
      } else if (d.kind === 'neon_sign' || d.kind === 'holo_billboard') {
        const g = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, 70);
        g.addColorStop(0, `${d.color}40`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(d.x - 70, d.y - 70, 140, 140);
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(d.x - 72, d.y - 15, 144, 28);
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(d.x - 72, d.y - 15, 144, 28);
        ctx.fillStyle = d.color;
        ctx.font = '700 11px Fredoka, Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.text ?? 'NEXUS', d.x, d.y + 3);
      } else if (d.kind === 'lab_pod') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(d.x - 20, d.y - 28, 40, 52);
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(d.x - 20, d.y - 28, 40, 52);
        ctx.fillStyle = `${d.color}55`;
        ctx.fillRect(d.x - 14, d.y - 20, 28, 36);
      } else if (d.kind === 'smokestack') {
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(d.x - 14, d.y - 32, 28, 40);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(d.x - 14, d.y - 20, 28, 5);
      } else if (d.kind === 'wrecked_car') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(d.x - 22, d.y - 9, 44, 18);
        ctx.fillStyle = d.color;
        ctx.fillRect(d.x + 18, d.y - 7, 4, 4);
      } else if (d.kind === 'sky_spire') {
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(d.x - 14, d.y - 24, 28, 38);
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(d.x - 14, d.y - 24, 28, 38);
      } else if (d.kind === 'grok_pylon') {
        // Towering electric-blue GROK singularity obelisk!
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * 5 + d.x * 0.02);
        const g = ctx.createRadialGradient(d.x, d.y, 4, d.x, d.y, 64);
        g.addColorStop(0, `rgba(0, 180, 255, ${0.35 * pulse})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(d.x - 64, d.y - 64, 128, 128);
        ctx.fillStyle = '#090d1a';
        ctx.fillRect(d.x - 16, d.y - 28, 32, 46);
        ctx.strokeStyle = '#00b4ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(d.x - 16, d.y - 28, 32, 46);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(d.x - 3, d.y - 22, 6, 34);
        if (d.text) {
          ctx.fillStyle = '#67e8f9';
          ctx.font = '700 10px Fredoka, Nunito, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(d.text, d.x, d.y + 30);
        }
      }
      ctx.restore();
    }
  }

  private drawBuildPads(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const tutHighlight = engine.tutorialStep === 'build_tower' || engine.tutorialStep === 'select_tower';
    for (const pad of engine.level.buildPads) {
      if (engine.getTowerOnPad(pad.id)) continue;
      const hovered = engine.hoveredPadId === pad.id;
      const selected = engine.selectedPadId === pad.id;

      ctx.save();
      ctx.translate(pad.x, pad.y);
      ctx.fillStyle = 'rgba(7, 12, 24, 0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 28, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      const ringColor = selected
        ? '#fbbf24'
        : hovered || engine.buildTowerId
          ? '#22d3ee'
          : tutHighlight && pad.id === engine.level.buildPads[0].id
            ? '#fbbf24'
            : 'rgba(56, 189, 248, 0.55)';

      ctx.strokeStyle = ringColor;
      ctx.lineWidth = selected || hovered ? 3.5 : 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = ringColor;
      ctx.fillRect(-6, 0, 12, 4);
      ctx.fillRect(-2, -4, 4, 12);

      if (hovered && engine.buildTowerId) {
        const def = TOWERS[engine.buildTowerId];
        ctx.fillStyle = 'rgba(34, 211, 238, 0.1)';
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, def.baseRange, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawSupplyCrates(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const sc of engine.supplyCrates) {
      if (sc.opened) continue;
      const bob = Math.sin(engine.elapsed * 5) * 4;
      ctx.save();
      ctx.fillStyle = sc.isSecret ? 'rgba(236, 72, 153, 0.22)' : 'rgba(251, 191, 36, 0.2)';
      ctx.fillRect(sc.x - 9, sc.y - 120, 18, 120);
      ctx.fillStyle = '#0d111c';
      ctx.fillRect(sc.x - 15, sc.y - 15 + bob, 30, 26);
      ctx.fillStyle = sc.isSecret ? '#a855f7' : '#d97706';
      ctx.fillRect(sc.x - 13, sc.y - 13 + bob, 26, 22);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(sc.x - 13, sc.y - 4 + bob, 26, 4);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10.5px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sc.isSecret ? 'СЕКРЕТ!' : 'БОНУС!', sc.x, sc.y - 20 + bob);
      ctx.restore();
    }
  }

  private drawTowerAuras(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const t of engine.towers) {
      const def = TOWERS[t.towerId];
      const range = engine.getTowerRange(t);

      if ((def.supportAura || def.repairAura || def.suppressAura) && engine.settings.showRanges) {
        ctx.save();
        const col = def.suppressAura ? 'rgba(236, 72, 153, 0.14)' : def.repairAura ? 'rgba(74, 222, 128, 0.12)' : 'rgba(45, 212, 191, 0.12)';
        const stroke = def.suppressAura ? 'rgba(236, 72, 153, 0.4)' : def.repairAura ? 'rgba(74, 222, 128, 0.35)' : 'rgba(45, 212, 191, 0.35)';
        ctx.fillStyle = col;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(t.x, t.y, range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (engine.selectedTowerId === t.id) {
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(t.x, t.y, range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private drawBaseCitadel(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const bp = engine.level.basePos;
    const low = engine.baseLives <= 6;
    ctx.save();
    ctx.translate(bp.x, bp.y);
    ctx.fillStyle = 'rgba(3, 6, 16, 0.65)';
    ctx.beginPath();
    ctx.ellipse(6, 14, 58, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(-46, -66, 92, 98);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-42, -62, 84, 90);
    ctx.fillStyle = low ? '#ef4444' : '#22d3ee';
    ctx.fillRect(-32, -30, 22, 52);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-25, -22, 8, 36);
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(-48, -86, 96, 22);
    ctx.strokeStyle = low ? '#ef4444' : '#22d3ee';
    ctx.lineWidth = 2;
    ctx.strokeRect(-48, -86, 96, 22);
    ctx.fillStyle = low ? '#fca5a5' : '#67e8f9';
    ctx.font = '700 12px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`♥ ${engine.baseLives}/${engine.maxBaseLives}`, 0, -71);
    ctx.restore();
  }

  private drawYSortedEntities(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const items: Array<{ y: number; draw: () => void }> = [];

    for (const t of engine.towers) {
      items.push({
        y: t.y,
        draw: () =>
          drawTower20(ctx, t.towerId, t.level, t.branch, t.x, t.y, t.angle, t.animTimer, t.recoil, t.jammedTimer > 0, t.overclockTimer > 0, t.buildAnim)
      });
      for (const u of t.units) {
        if (u.hp <= 0) continue;
        items.push({
          y: u.y,
          draw: () => drawFriendlyGuardUnit(ctx, u.kind, u.x, u.y, u.facing, u.animTimer, u.hp / u.maxHp, t.level === 4)
        });
      }
    }

    const peterLoadout = engine.getPeterVisualLoadout();

    for (const h of Object.values(engine.heroes)) {
      if (!h.active) continue;
      items.push({
        y: h.y,
        draw: () => {
          drawAllyHero(ctx, h.id, h.x, h.y, h.facing, h.animState, h.animTimer, h.aimAngle, engine.selectedHeroId === h.id, peterLoadout);
          this.drawHeroOverhead(ctx, h.id, h.x, h.y, h.hp / h.maxHp, h.shield / Math.max(1, h.maxShield), h.reloadTimer > 0 ? 1 - h.reloadTimer / h.reloadDuration : -1, h.respawnTimer);
        }
      });
    }

    for (const e of engine.enemies) {
      items.push({
        y: e.y + (ENEMIES[e.type].flying ? 20 : 0),
        draw: () => {
          if ((e.sniperCharge ?? 0) > 0 && e.sniperTargetX !== undefined && e.sniperTargetY !== undefined) {
            ctx.save();
            ctx.strokeStyle = 'rgba(59, 130, 246, 0.85)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(e.x, e.y - 22);
            ctx.lineTo(e.sniperTargetX, e.sniperTargetY);
            ctx.stroke();
            ctx.restore();
          }
          // Telegraphed GROK Phase 2 (Core Beam) & Phase 3 (Shockwave Nova) Danger Warnings!
          if (e.grokAttackKind && (e.grokWindup ?? 0) > 0 && (e.grokWindupMax ?? 0) > 0) {
            const frac = 1 - (e.grokWindup! / e.grokWindupMax!);
            ctx.save();
            if (e.grokAttackKind === 'core_beam' && e.grokTargetX !== undefined && e.grokTargetY !== undefined) {
              ctx.strokeStyle = 'rgba(0, 180, 255, 0.85)';
              ctx.lineWidth = 3 + frac * 5;
              ctx.setLineDash([8, 6]);
              ctx.beginPath();
              ctx.moveTo(e.x, e.y - 44);
              ctx.lineTo(e.grokTargetX, e.grokTargetY);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.fillStyle = `rgba(0, 180, 255, ${0.15 + frac * 0.22})`;
              ctx.beginPath();
              ctx.arc(e.grokTargetX, e.grokTargetY, 64, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#67e8f9';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(e.grokTargetX, e.grokTargetY, 64 * (1 - frac * 0.7), 0, Math.PI * 2);
              ctx.stroke();
            } else if (e.grokAttackKind === 'shock_nova') {
              const novaR = 235;
              ctx.fillStyle = `rgba(0, 180, 255, ${0.12 + frac * 0.18})`;
              ctx.beginPath();
              ctx.arc(e.x, e.y - 16, novaR, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#67e8f9';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(e.x, e.y - 16, novaR * frac, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#e0f2fe';
              ctx.font = '700 12px Fredoka, Nunito, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('⚠ РАЗРЯД ЯДРА GROK!', e.x, e.y - 135);
            }
            ctx.restore();
          }
          drawFactionRobot(ctx, e.type, e.x, e.y, e.facing, e.animTimer, e.hurtTimer > 0, e.elite, Boolean(e.isIllusion), e.bossPhase ?? 1, e.grokAttackAnim ?? 0);
          this.drawEnemyBar(ctx, e);
        }
      });
    }

    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
  }

  private drawHeroOverhead(
    ctx: CanvasRenderingContext2D,
    id: keyof typeof ALLIES,
    x: number,
    y: number,
    hpRatio: number,
    shRatio: number,
    reloadRatio: number,
    respawnTimer: number
  ): void {
    const topY = y - 78;
    if (respawnTimer > 0) {
      ctx.fillStyle = 'rgba(9,13,26,0.9)';
      ctx.fillRect(x - 32, topY - 4, 64, 18);
      ctx.fillStyle = '#fca5a5';
      ctx.font = '700 10.5px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(respawnTimer > 900 ? '☠ ВЫБЫЛ' : `⏳ ${Math.ceil(respawnTimer)}с`, x, topY + 9);
      return;
    }
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(x - 22, topY, 44, 6);
    ctx.fillStyle = ALLIES[id].color;
    ctx.fillRect(x - 21, topY + 1, Math.round(42 * Math.max(0, hpRatio)), 4);
    if (shRatio > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 21, topY - 3, Math.round(42 * Math.min(1, shRatio)), 2);
    }
    if (reloadRatio >= 0) {
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(x - 20, topY - 10, 40, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x - 19, topY - 9, Math.round(38 * reloadRatio), 2);
    }
  }

  private drawEnemyBar(ctx: CanvasRenderingContext2D, e: GameEngine['enemies'][number]): void {
    const def = ENEMIES[e.type];
    const bw = def.isBoss ? 78 : def.isMiniBoss ? 50 : 34;
    const barY = e.y - (def.flying ? 56 : def.isBoss ? 114 : 44);
    const fac = FACTIONS[e.faction];
    ctx.fillStyle = fac.primaryColor;
    ctx.fillRect(e.x - bw / 2 - 7, barY, 5, 6);
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(e.x - bw / 2, barY, bw, 6);
    ctx.fillStyle = e.isIllusion ? '#e879f9' : '#ef4444';
    ctx.fillRect(e.x - bw / 2 + 1, barY + 1, Math.round((bw - 2) * Math.max(0, e.hp / e.maxHp)), 4);
    if (e.shield > 0 && e.maxShield > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(e.x - bw / 2 + 1, barY - 3, Math.round((bw - 2) * Math.min(1, e.shield / e.maxShield)), 2);
    }
  }

  private drawBeams(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const b of engine.beams) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      if (b.jagged) ctx.lineTo((b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 18, (b.y1 + b.y2) / 2 + (Math.random() - 0.5) * 18);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, b.width * 0.4);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const pr of engine.projectiles) {
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, Math.max(1.5, pr.radius * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawAirstrikePlane(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    if (!engine.airstrikePlane.active) return;
    const { x, y } = engine.airstrikePlane;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-32, -8, 64, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-10, -34, 18, 68);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(14, -5, 12, 10);
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    for (const pt of engine.particles) {
      const a = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (pt.shape === 'ring') {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (1.2 - a * 0.7), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - pt.size / 2), Math.round(pt.y - pt.size / 2), Math.ceil(pt.size), Math.ceil(pt.size));
      }
      ctx.restore();
    }
  }

  private drawRallyAndTexts(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    if (engine.rallyBeacon) {
      const rb = engine.rallyBeacon;
      ctx.save();
      ctx.globalAlpha = Math.min(1, rb.life * 2);
      ctx.strokeStyle = rb.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(rb.x, rb.y, 18 * (1.4 - rb.life), 9 * (1.4 - rb.life), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const ft of engine.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `700 ${ft.size}px Fredoka, Nunito, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090d1a';
      ctx.fillText(ft.text, Math.round(ft.x) + 1.5, Math.round(ft.y) + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    for (const h of Object.values(engine.heroes)) {
      if (!h.active || h.quipTimer <= 0 || !h.quipText) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, h.quipTimer * 2);
      ctx.font = '700 12px Fredoka, Nunito, sans-serif';
      const tw = Math.min(310, ctx.measureText(h.quipText).width + 20);
      const bx = Math.max(12, Math.min(1268 - tw, Math.round(h.x - tw / 2)));
      const by = Math.max(76, Math.round(h.y - 104));
      ctx.fillStyle = 'rgba(9, 14, 28, 0.94)';
      ctx.fillRect(bx, by, tw, 24);
      ctx.strokeStyle = ALLIES[h.id].color;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, tw, 24);
      ctx.fillStyle = '#fef9c3';
      ctx.textAlign = 'center';
      ctx.fillText(h.quipText, bx + tw / 2, by + 16);
      ctx.restore();
    }
  }

  private drawEntranceWaveSkull(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    if (!engine.canCallNextWave()) return;
    const entry = engine.level.lanes[0][0];
    const sx = Math.max(54, entry.x + 76);
    const sy = entry.y;
    const pulse = 1 + 0.1 * Math.sin(engine.elapsed * 7);
    const nextWave = engine.level.waves[engine.currentWaveIdx + 1];
    if (!nextWave) return;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = nextWave.isBossWave ? '#ef4444' : '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    if (engine.earlyCallTimer > 0) {
      const pct = engine.earlyCallTimer / 18;
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();
    }
    ctx.fillStyle = nextWave.isBossWave ? '#fca5a5' : '#fde047';
    ctx.font = '700 18px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(nextWave.isBossWave ? '☠' : '▶', 0, 6);
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(-46, 28, 92, 18);
    ctx.fillStyle = '#fde047';
    ctx.font = '700 10px Fredoka, Nunito, sans-serif';
    ctx.fillText(`ВОЛНА #${nextWave.waveNumber} [G]`, 0, 41);
    ctx.restore();
  }

  private drawWeatherAndLighting(ctx: CanvasRenderingContext2D, engine: GameEngine, dt: number): void {
    ctx.save();
    ctx.strokeStyle =
      engine.weather === 'acid_rain'
        ? 'rgba(74, 222, 128, 0.2)'
        : engine.weather === 'cyber_storm'
          ? 'rgba(236, 72, 153, 0.22)'
          : 'rgba(125, 211, 252, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const r of this.rain) {
      r.x -= 80 * dt;
      r.y += r.spd * dt;
      if (r.y > 720) {
        r.y = -15;
        r.x = Math.random() * 1400;
      }
      if (r.x < -15) r.x = 1295;
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - 4, r.y + r.len);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawHoveredEnemyTooltip(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    if (!engine.hoveredEnemyId) return;
    const e = engine.enemies.find((x) => x.id === engine.hoveredEnemyId);
    if (!e) return;
    const def = ENEMIES[e.type];
    const fac = FACTIONS[e.faction];
    const tx = Math.max(125, Math.min(1150, e.x));
    const ty = Math.max(92, e.y - 74);

    ctx.save();
    ctx.fillStyle = 'rgba(7, 11, 24, 0.95)';
    ctx.fillRect(tx - 120, ty - 42, 240, 52);
    ctx.strokeStyle = fac.primaryColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx - 120, ty - 42, 240, 52);
    ctx.fillStyle = fac.primaryColor;
    ctx.font = '700 12px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${fac.symbol} ${def.name}${e.elite ? ' ★' : ''}`, tx, ty - 25);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 10.5px Nunito, sans-serif';
    ctx.fillText(`HP ${Math.ceil(e.hp)}/${e.maxHp} • Броня ${Math.round(e.armor * 100)}% • Скор. ${e.speed}`, tx, ty - 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(def.role, tx, ty + 4);
    ctx.restore();
  }

  private drawBossBanner(ctx: CanvasRenderingContext2D, engine: GameEngine): void {
    const boss = engine.enemies.find((e) => ENEMIES[e.type].isBoss);
    if (!boss) return;
    const def = ENEMIES[boss.type];
    const isGrok = Boolean(def.grokBoss);
    const bw = 480;
    const bx = 640 - bw / 2;
    const by = 82;
    const accent = isGrok ? '#00b4ff' : def.omniBoss ? '#ec4899' : '#ef4444';
    const titleCol = isGrok ? '#67e8f9' : '#fca5a5';
    const icon = isGrok ? '⟁' : '☠';
    ctx.save();
    ctx.fillStyle = 'rgba(6, 10, 22, 0.95)';
    ctx.fillRect(bx - 12, by - 24, bw + 24, 52);
    ctx.strokeStyle = accent;
    ctx.lineWidth = isGrok ? 2.5 : 2;
    ctx.strokeRect(bx - 12, by - 24, bw + 24, 52);
    ctx.fillStyle = titleCol;
    ctx.font = '700 13px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${icon} ${def.name}  [ФАЗА ${boss.bossPhase ?? 1}/${def.omniBoss ? 4 : 3}]${boss.grokAttackKind ? ' ⚡ ЗАРЯД АТАКИ!' : ''}`,
      640,
      by - 6
    );
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, by + 2, bw, 15);
    ctx.fillStyle = accent;
    ctx.fillRect(bx + 1, by + 3, Math.round((bw - 2) * Math.max(0, boss.hp / boss.maxHp)), 13);
    if (boss.shield > 0 && boss.maxShield > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx + 1, by + 18, Math.round((bw - 2) * Math.min(1, boss.shield / boss.maxShield)), 4);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px Fredoka, Nunito, sans-serif';
    ctx.fillText(`${Math.ceil(boss.hp)} / ${boss.maxHp}${boss.shield > 0 ? ` (+${Math.ceil(boss.shield)} ЩИТ)` : ''}`, 640, by + 13);
    ctx.restore();
  }
}
