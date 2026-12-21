// High-Detail Chunky Pixel-Art Sprite Engine v3
// 7 Full Playable Heroes/NPCs (Peter, Quagmire, Brian, Stewie, Chris, Lois, Cartman),
// 20 Distinct Towers with Dual Branch Visuals, 6 AI Robot Factions, and 7 Multi-Phase Bosses!

import { TOWERS } from './data/towers';
import type {
  ArmorStyle,
  ArmorVisualTier,
  BackVisual,
  BossIntroDef,
  BossReactionType,
  EnemyType,
  GloveVisual,
  HelmetVisual,
  HeroAnimState,
  HeroId,
  ShoulderVisual,
  TowerBranch,
  TowerId,
  WeaponVisual
} from './types';

export interface PeterVisualLoadout {
  armorTier: ArmorVisualTier;
  armorStyle: ArmorStyle;
  helmetVisual: HelmetVisual;
  shoulderVisual: ShoulderVisual;
  gloveVisual: GloveVisual;
  backVisual: BackVisual;
  hasOptics: boolean;
  hasNeural: boolean;
  hasCore: boolean;
  weaponVisual: WeaponVisual;
  weaponColor: string;
  bossReaction?: BossReactionType;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) * 2, Math.round(y) * 2, Math.round(w) * 2, Math.round(h) * 2);
}

function outlinedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  highlight?: string,
  shadow?: string,
  outline = '#0d111c'
): void {
  px(ctx, x - 1, y, w + 2, h, outline);
  px(ctx, x, y - 1, w, h + 2, outline);
  px(ctx, x, y, w, h, fill);
  if (highlight && h >= 2) px(ctx, x, y, w, 1, highlight);
  if (shadow && h >= 2) px(ctx, x, y + h - 1, w, 1, shadow);
}

// =========================================================================
// UNIFIED 7-HERO PIXEL RENDERER (Peter, Quagmire, Brian, Stewie, Chris, Lois, Cartman)
// =========================================================================
export function drawAllyHero(
  ctx: CanvasRenderingContext2D,
  id: HeroId,
  x: number,
  y: number,
  facing: 1 | -1,
  animState: HeroAnimState,
  animTimer: number,
  aimAngle: number,
  selected: boolean,
  peterOpts?: Partial<PeterVisualLoadout>
): void {
  if (id === 'peter') {
    drawPeterHero(
      ctx,
      x,
      y,
      facing,
      animState,
      animTimer,
      {
        armorTier: peterOpts?.armorTier ?? 0,
        armorStyle: peterOpts?.armorStyle ?? 'shirt',
        helmetVisual: peterOpts?.helmetVisual ?? 'none',
        shoulderVisual: peterOpts?.shoulderVisual ?? 'none',
        gloveVisual: peterOpts?.gloveVisual ?? 'none',
        backVisual: peterOpts?.backVisual ?? 'none',
        hasOptics: peterOpts?.hasOptics ?? false,
        hasNeural: peterOpts?.hasNeural ?? false,
        hasCore: peterOpts?.hasCore ?? false,
        weaponVisual: peterOpts?.weaponVisual ?? 'pistol',
        weaponColor: peterOpts?.weaponColor ?? '#fde047',
        bossReaction: peterOpts?.bossReaction
      },
      aimAngle,
      selected
    );
    return;
  }

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Shadow + Selection ring
  ctx.fillStyle = 'rgba(4, 8, 18, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, id === 'chris' || id === 'cartman' ? 22 : 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const selColors: Record<HeroId, string> = {
    peter: '#22d3ee',
    quagmire: '#f43f5e',
    brian: '#38bdf8',
    stewie: '#facc15',
    chris: '#4ade80',
    lois: '#a855f7',
    cartman: '#ef4444'
  };

  if (selected) {
    const pulse = 0.7 + 0.3 * Math.sin(animTimer * 7);
    ctx.strokeStyle = selColors[id];
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 4, 25, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  if (animState === 'ability') {
    ctx.strokeStyle = selColors[id];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -24, 24 + Math.sin(animTimer * 18) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  const isMoving = animState === 'walk' || animState === 'run';
  const freq = animState === 'run' ? 16 : 10;
  const stride = isMoving ? Math.sin(animTimer * freq) : 0;
  const legSwing = Math.round(stride * 3);
  const bob = isMoving ? -Math.abs(Math.cos(animTimer * freq)) * 2.5 : Math.sin(animTimer * 4) * 0.8;

  ctx.save();
  ctx.translate(0, Math.round(bob));
  if (animState === 'defeat') ctx.rotate(facing * 0.65);
  ctx.scale(facing, 1);

  if (id === 'quagmire') {
    outlinedBox(ctx, -5 - legSwing, -12, 4, 9, '#1e293b', '#334155', '#0f172a');
    outlinedBox(ctx, 1 + legSwing, -12, 4, 9, '#1e293b', '#334155', '#0f172a');
    outlinedBox(ctx, -6 - legSwing, -3, 5, 3, '#0f172a');
    outlinedBox(ctx, 1 + legSwing, -3, 5, 3, '#0f172a');
    outlinedBox(ctx, -7, -23, 14, 11, '#dc2626', '#ef4444', '#991b1b');
    px(ctx, -5, -21, 2, 2, '#facc15');
    px(ctx, 2, -19, 2, 2, '#facc15');
    px(ctx, -2, -16, 2, 2, '#22d3ee');
    outlinedBox(ctx, -10, -20, 3, 6, '#f4b895');
    outlinedBox(ctx, 7, -20, 3, 6, '#f4b895');
    outlinedBox(ctx, -6, -34, 12, 6, '#f4b895');
    outlinedBox(ctx, -8, -29, 16, 6, '#f4b895', '#fcd5be', '#d6906d');
    outlinedBox(ctx, -7, -38, 13, 5, '#1e1b24', '#3f3b4d');
    px(ctx, 4, -39, 4, 3, '#1e1b24');
    px(ctx, -5, -33, 5, 3, '#0284c7');
    px(ctx, 1, -33, 5, 3, '#0284c7');
    px(ctx, -4, -33, 2, 1, '#67e8f9');
    px(ctx, 2, -33, 2, 1, '#67e8f9');
    px(ctx, -5, -27, 10, 2, '#ffffff');
  } else if (id === 'brian') {
    // White anthropomorphic cyber-dog with blue tactical vest, red collar + gold tag, cyan scanner monocle!
    outlinedBox(ctx, -5 - legSwing, -10, 4, 8, '#e2e8f0', '#ffffff', '#94a3b8');
    outlinedBox(ctx, 1 + legSwing, -10, 4, 8, '#e2e8f0', '#ffffff', '#94a3b8');
    outlinedBox(ctx, -6 - legSwing, -2, 5, 2, '#1e293b');
    outlinedBox(ctx, 1 + legSwing, -2, 5, 2, '#1e293b');
    // Tail wag
    px(ctx, -9, -13 + Math.round(Math.sin(animTimer * 12)), 4, 2, '#f8fafc');
    // Blue tactical vest over white fur
    outlinedBox(ctx, -7, -21, 14, 11, '#0284c7', '#38bdf8', '#0c4a6e');
    // Iconic Red Collar + Gold Tag
    px(ctx, -6, -22, 12, 2, '#ef4444');
    px(ctx, 0, -21, 3, 2, '#fbbf24');
    // Dog Head + Snout + Floppy Ear
    outlinedBox(ctx, -6, -33, 12, 11, '#f8fafc', '#ffffff', '#cbd5e1');
    outlinedBox(ctx, 4, -30, 6, 5, '#f8fafc', '#ffffff', '#cbd5e1');
    px(ctx, 8, -30, 3, 2, '#0f172a'); // black nose
    outlinedBox(ctx, -8, -32, 3, 8, '#e2e8f0', '#ffffff', '#94a3b8'); // ear
    px(ctx, -2, -31, 2, 2, '#0f172a');
    px(ctx, 2, -31, 4, 3, '#38bdf8'); // cyan analyst visor!
    px(ctx, 4, -30, 1, 1, '#ffffff');
  } else if (id === 'stewie') {
    // Iconic football-shaped head, yellow cyber-shirt, red overalls with yellow buttons!
    outlinedBox(ctx, -4 - legSwing, -8, 3, 6, '#dc2626');
    outlinedBox(ctx, 1 + legSwing, -8, 3, 6, '#dc2626');
    outlinedBox(ctx, -5 - legSwing, -2, 4, 2, '#0284c7');
    outlinedBox(ctx, 1 + legSwing, -2, 4, 2, '#0284c7');
    outlinedBox(ctx, -6, -17, 12, 9, '#facc15', '#fef08a', '#ca8a04');
    px(ctx, -5, -14, 10, 6, '#dc2626'); // red overalls
    px(ctx, -4, -14, 2, 2, '#fde047');
    px(ctx, 2, -14, 2, 2, '#fde047');
    // Iconic wide football head!
    outlinedBox(ctx, -10, -27, 20, 10, '#f8b998', '#fcd5be', '#df9675');
    px(ctx, -4, -29, 8, 2, '#0f172a'); // sparse hair strands
    px(ctx, -5, -24, 4, 3, '#ffffff');
    px(ctx, 2, -24, 4, 3, '#ffffff');
    px(ctx, -3, -23, 2, 2, '#0f172a');
    px(ctx, 4, -23, 2, 2, '#0f172a');
    px(ctx, -5, -25, 4, 1, '#5c3629'); // scheming brows
    px(ctx, 2, -25, 4, 1, '#5c3629');
    px(ctx, -2, -20, 5, 1, '#5c3629');
  } else if (id === 'chris') {
    // Big armored bruiser in blue cyber-vest & iconic blue baseball cap!
    outlinedBox(ctx, -7 - legSwing, -12, 5, 10, '#1e293b', '#334155');
    outlinedBox(ctx, 2 + legSwing, -12, 5, 10, '#1e293b', '#334155');
    outlinedBox(ctx, -8 - legSwing, -2, 6, 3, '#334155');
    outlinedBox(ctx, 2 + legSwing, -2, 6, 3, '#334155');
    outlinedBox(ctx, -11, -26, 22, 14, '#1d4ed8', '#3b82f6', '#1e3a8a');
    px(ctx, -6, -23, 12, 4, '#4ade80'); // green energy core
    outlinedBox(ctx, -14, -24, 4, 8, '#334155', '#4ade80'); // heavy shoulder armor
    outlinedBox(ctx, 10, -24, 4, 8, '#334155', '#4ade80');
    outlinedBox(ctx, -7, -36, 14, 10, '#f8b998', '#fcd5be', '#df9675');
    // Blonde hair + Blue Baseball Cap
    px(ctx, -8, -33, 3, 5, '#facc15');
    outlinedBox(ctx, -8, -40, 16, 4, '#2563eb', '#60a5fa', '#1e3a8a');
    px(ctx, 6, -37, 5, 2, '#1d4ed8'); // cap visor
    px(ctx, -4, -33, 3, 2, '#ffffff');
    px(ctx, 2, -33, 3, 2, '#ffffff');
    px(ctx, -3, -33, 1, 1, '#0f172a');
    px(ctx, 3, -33, 1, 1, '#0f172a');
  } else if (id === 'lois') {
    // Iconic orange-red hair, teal cyber commander jacket, khaki pants!
    outlinedBox(ctx, -4 - legSwing, -12, 3, 10, '#b49b6c', '#d6be8e', '#85704a');
    outlinedBox(ctx, 1 + legSwing, -12, 3, 10, '#b49b6c', '#d6be8e', '#85704a');
    outlinedBox(ctx, -5 - legSwing, -2, 4, 2, '#7c2d12');
    outlinedBox(ctx, 1 + legSwing, -2, 4, 2, '#7c2d12');
    outlinedBox(ctx, -7, -24, 14, 12, '#0d9488', '#2dd4bf', '#115e59');
    px(ctx, -3, -22, 6, 4, '#a855f7'); // commander insignia
    outlinedBox(ctx, -6, -35, 12, 11, '#f8b998', '#fcd5be', '#df9675');
    // Iconic orange-red flared hair!
    outlinedBox(ctx, -8, -39, 16, 6, '#ea580c', '#fb923c', '#9a3412');
    px(ctx, -9, -34, 4, 7, '#ea580c');
    px(ctx, 5, -34, 3, 5, '#c2410c');
    px(ctx, -3, -32, 3, 2, '#ffffff');
    px(ctx, 2, -32, 3, 2, '#ffffff');
    px(ctx, -2, -32, 1, 1, '#0f172a');
    px(ctx, 3, -32, 1, 1, '#0f172a');
    px(ctx, -2, -27, 4, 1, '#dc2626');
  } else if (id === 'cartman') {
    // Unmistakable wide round parka silhouette, red cyber coat, cyan beanie with yellow pom-pom, yellow mittens!
    outlinedBox(ctx, -8 - legSwing, -7, 6, 5, '#78350f', '#92400e');
    outlinedBox(ctx, 2 + legSwing, -7, 6, 5, '#78350f', '#92400e');
    outlinedBox(ctx, -9 - legSwing, -2, 7, 2, '#0f172a');
    outlinedBox(ctx, 2 + legSwing, -2, 7, 2, '#0f172a');
    // Wide round bright red cyber-parka!
    outlinedBox(ctx, -12, -20, 24, 13, '#dc2626', '#ef4444', '#991b1b');
    px(ctx, 0, -20, 1, 13, '#0f172a'); // zipper
    // Yellow mittens!
    outlinedBox(ctx, -14, -15, 4, 4, '#facc15', '#fef08a', '#ca8a04');
    outlinedBox(ctx, 10, -15, 4, 4, '#facc15', '#fef08a', '#ca8a04');
    // Wide round face + double chin
    outlinedBox(ctx, -9, -31, 18, 11, '#f8b998', '#fcd5be', '#df9675');
    px(ctx, -6, -21, 12, 1, '#b56e52');
    // Iconic cyan beanie + yellow trim + yellow pom-pom!
    outlinedBox(ctx, -9, -36, 18, 5, '#06b6d4', '#67e8f9', '#0e7490');
    px(ctx, -9, -32, 18, 2, '#facc15');
    outlinedBox(ctx, -2, -39, 4, 3, '#facc15', '#fef08a');
    // Expressive angry/smug eyes
    px(ctx, -5, -29, 4, 3, '#ffffff');
    px(ctx, 1, -29, 4, 3, '#ffffff');
    px(ctx, -3, -28, 1, 1, '#0f172a');
    px(ctx, 2, -28, 1, 1, '#0f172a');
    px(ctx, -3, -24, 6, 2, '#451a1a');
  }

  if (animState === 'hurt') {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
    ctx.fillRect(-26, -72, 52, 72);
  }
  ctx.restore();

  // Hero signature weapon
  if (animState !== 'defeat' && animState !== 'victory') {
    ctx.save();
    ctx.translate(facing * 6, -22 + Math.round(bob));
    ctx.rotate(aimAngle);
    if (Math.cos(aimAngle) < 0) ctx.scale(1, -1);
    const vis: WeaponVisual =
      id === 'stewie'
        ? 'experimental'
        : id === 'lois'
          ? 'rifle'
          : id === 'chris'
            ? 'plasma_blade'
            : id === 'cartman'
              ? 'rocket'
              : 'pistol';
    drawWeaponInHand(ctx, vis, selColors[id], animState === 'shoot' ? 1 : 0);
    ctx.restore();
  }

  ctx.restore();
}

export function drawPeterHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  animState: HeroAnimState,
  animTimer: number,
  loadout: PeterVisualLoadout,
  aimAngle: number,
  selected: boolean
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  ctx.fillStyle = 'rgba(4, 8, 18, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (selected) {
    const pulse = 0.7 + 0.3 * Math.sin(animTimer * 7);
    ctx.strokeStyle = `rgba(34, 211, 238, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 4, 27, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (animState === 'ability') {
    const r = 24 + Math.sin(animTimer * 18) * 6;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -24, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (animState === 'defeat') {
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(facing * 0.48);
    drawPeterBodyPixels(ctx, animState, animTimer, loadout, 0);
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const a = animTimer * 4 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(Math.cos(a) * 18 - 3, -42 + Math.sin(a) * 6 - 3, 6, 6);
    }
    ctx.restore();
    return;
  }

  const isMoving = animState === 'walk' || animState === 'run';
  const freq = animState === 'run' ? 15 : 9;
  const stride = isMoving ? Math.sin(animTimer * freq) : 0;
  const bob = isMoving
    ? -Math.abs(Math.cos(animTimer * freq)) * (animState === 'run' ? 3 : 2)
    : animState === 'victory'
      ? -Math.abs(Math.sin(animTimer * 10)) * 5
      : Math.sin(animTimer * 3.5) * 0.8;

  ctx.save();
  ctx.translate(0, Math.round(bob));
  if (animState === 'run') ctx.rotate(facing * 0.08);
  if (animState === 'hurt') ctx.translate(Math.sin(animTimer * 60) > 0 ? 3 : -3, 0);
  ctx.scale(facing, 1);

  drawPeterBodyPixels(ctx, animState, animTimer, loadout, stride);

  if (animState === 'victory') {
    px(ctx, 7, -34, 4, 8, '#f8b998');
    px(ctx, 6, -36, 5, 4, '#f8b998');
  }
  if (animState === 'hurt') {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
    ctx.fillRect(-26, -68, 52, 68);
  }
  ctx.restore();

  if (animState !== 'victory' && !loadout.bossReaction) {
    ctx.save();
    ctx.translate(facing * 6, -24 + Math.round(bob));
    const localAim = animState === 'reload' ? -0.9 * facing : aimAngle;
    ctx.rotate(localAim);
    if (Math.cos(localAim) < 0) ctx.scale(1, -1);
    const recoil = animState === 'shoot' ? Math.abs(Math.sin(animTimer * 35)) : 0;
    drawWeaponInHand(ctx, loadout.weaponVisual, loadout.weaponColor, recoil, animTimer);
    ctx.restore();
  }
  ctx.restore();
}

function drawPeterBodyPixels(
  ctx: CanvasRenderingContext2D,
  animState: HeroAnimState,
  animTimer: number,
  loadout: PeterVisualLoadout,
  stride: number
): void {
  const { armorTier, armorStyle, helmetVisual, shoulderVisual, gloveVisual, backVisual, hasOptics, hasNeural, hasCore, bossReaction } = loadout;
  const legSwing = Math.round(stride * 3);

  // ===== 1. BACK GEAR (Cape / Jetpack behind Peter!) =====
  if (backVisual === 'cyber_cape') {
    const wave = Math.round(Math.sin(animTimer * 8) * 2);
    outlinedBox(ctx, -15 - Math.abs(wave), -23, 8, 17, '#be185d', '#f472b6', '#831843');
    px(ctx, -14 - Math.abs(wave), -20, 2, 13, '#22d3ee');
  } else if (backVisual === 'jet_thruster') {
    outlinedBox(ctx, -15, -24, 6, 12, '#334155', '#94a3b8', '#0f172a');
    px(ctx, -14, -22, 4, 3, '#22d3ee');
    const flame = 3 + Math.round(Math.abs(Math.sin(animTimer * 24)) * 4);
    px(ctx, -14, -12, 4, flame, '#38bdf8');
    px(ctx, -13, -12, 2, Math.max(2, flame - 2), '#ffffff');
  }

  // ===== 2. SIGNATURE GREEN PANTS & BOOTS =====
  outlinedBox(ctx, -6 - legSwing, -11, 5, 8, '#174210', '#246319', '#0d2908');
  outlinedBox(ctx, -7 - legSwing, -3, 6, 3, '#7f1111', '#a31c1c', '#4c0707');
  outlinedBox(ctx, 1 + legSwing, -11, 5, 8, '#1f5415', '#2c741f', '#10300b');
  if (armorStyle === 'shirt' && armorTier === 0) px(ctx, 2 + legSwing, -8, 3, 2, '#cbd5e1');
  else if (armorTier >= 3 || armorStyle === 'hunter_coat') {
    px(ctx, 1 + legSwing, -9, 5, 5, '#334155');
    px(ctx, 3 + legSwing, -8, 2, 3, armorStyle === 'overlord' ? '#f472b6' : '#38bdf8');
  }
  outlinedBox(ctx, 1 + legSwing, -3, 6, 3, '#7f1111', '#b91c1c', '#4c0707');

  // Belt
  outlinedBox(ctx, -8, -13, 16, 2, '#1e293b', '#334155', '#0f172a');
  px(ctx, -2, -13, 4, 2, '#f59e0b');
  px(ctx, -1, -13, 2, 1, '#fde047');

  // ===== 3. TORSO: WHITE SHIRT BASE + 7 DISTINCT ARMOR / JACKET / COAT STYLES =====
  outlinedBox(ctx, -10, -23, 20, 10, '#f1f5f9', '#ffffff', '#cbd5e1');
  px(ctx, -6, -23, 2, 2, '#475569');
  px(ctx, 4, -23, 2, 2, '#475569');
  px(ctx, 0, -22, 1, 9, '#94a3b8');

  if (armorStyle === 'neon_jacket') {
    // Sleek dark punk cyber-jacket with neon pink collar & cyan stripe (white shirt visible in center!)
    outlinedBox(ctx, -10, -23, 7, 10, '#18181b', '#ec4899', '#09090b');
    outlinedBox(ctx, 3, -23, 7, 10, '#18181b', '#ec4899', '#09090b');
    px(ctx, -9, -23, 5, 2, '#f472b6');
    px(ctx, 4, -23, 5, 2, '#f472b6');
    px(ctx, -8, -16, 4, 1, '#22d3ee');
    px(ctx, 4, -16, 4, 1, '#22d3ee');
  } else if (armorStyle === 'hunter_coat') {
    // Long cyber-noir trenchcoat with glowing cyan lapels and coat tails!
    outlinedBox(ctx, -11, -23, 8, 15, '#0f172a', '#22d3ee', '#020617');
    outlinedBox(ctx, 3, -23, 8, 15, '#0f172a', '#22d3ee', '#020617');
    px(ctx, -3, -23, 1, 13, '#38bdf8');
    px(ctx, 2, -23, 1, 13, '#38bdf8');
  } else if (armorStyle === 'roadsign' || armorTier === 1) {
    outlinedBox(ctx, -8, -22, 16, 8, '#eab308', '#fde047', '#a16207');
    px(ctx, -6, -21, 2, 6, '#1e293b');
    px(ctx, -1, -21, 2, 6, '#1e293b');
    px(ctx, 4, -21, 2, 6, '#1e293b');
  } else if (armorStyle === 'biohazard' || armorTier === 2) {
    outlinedBox(ctx, -9, -22, 18, 9, '#334155', '#475569', '#1e293b');
    px(ctx, -5, -20, 10, 3, '#22c55e');
  } else if (armorStyle === 'exo' || armorTier === 3) {
    outlinedBox(ctx, -10, -23, 20, 10, '#334155', '#64748b', '#0f172a');
    px(ctx, -3, -21, 6, 5, '#06b6d4');
    px(ctx, -2, -20, 4, 3, '#e0f2fe');
  } else if (armorStyle === 'overlord' || armorTier === 4) {
    outlinedBox(ctx, -10, -23, 20, 10, '#1e1b4b', '#3b0764', '#090d1a');
    px(ctx, -8, -22, 16, 1, '#fbbf24');
    px(ctx, -3, -21, 6, 5, '#ec4899');
  } else {
    // Classic battered shirt with dirt marks & scrap shoulder patch
    px(ctx, -6, -18, 3, 2, '#78716c');
    px(ctx, 4, -16, 3, 2, '#64748b');
    if (shoulderVisual === 'none') {
      outlinedBox(ctx, -12, -23, 5, 5, '#78716c', '#a8a29e', '#44403c');
      px(ctx, -11, -22, 2, 2, '#b45309');
      px(ctx, -10, -20, 3, 1, '#22d3ee');
    }
  }

  // Core implant chest glow
  if (hasCore) {
    px(ctx, -2, -20, 4, 3, '#f472b6');
    px(ctx, -1, -19, 2, 1, '#ffffff');
  }

  // ===== 4. VISIBLE SHOULDER PAULDRONS =====
  if (shoulderVisual === 'scrap_spikes') {
    outlinedBox(ctx, -13, -24, 5, 6, '#78716c', '#f59e0b', '#292524');
    outlinedBox(ctx, 8, -24, 5, 6, '#78716c', '#f59e0b', '#292524');
    px(ctx, -12, -26, 2, 2, '#fbbf24'); // spikes!
    px(ctx, 10, -26, 2, 2, '#fbbf24');
  } else if (shoulderVisual === 'codex_plates') {
    outlinedBox(ctx, -13, -24, 6, 6, '#f8fafc', '#ffffff', '#94a3b8');
    outlinedBox(ctx, 7, -24, 6, 6, '#f8fafc', '#ffffff', '#94a3b8');
    px(ctx, -11, -22, 2, 2, '#38bdf8');
    px(ctx, 9, -22, 2, 2, '#38bdf8');
  } else if (shoulderVisual === 'plasma_pauldron') {
    outlinedBox(ctx, -14, -25, 6, 7, '#581c87', '#e879f9', '#2e1065');
    outlinedBox(ctx, 8, -25, 6, 7, '#581c87', '#e879f9', '#2e1065');
    px(ctx, -12, -23, 3, 3, '#22d3ee');
    px(ctx, 9, -23, 3, 3, '#22d3ee');
  }

  // ===== 5. HANDS & VISIBLE GLOVES / GAUNTLETS =====
  if (gloveVisual === 'power_fists') {
    outlinedBox(ctx, -13, -18, 4, 6, '#ea580c', '#fb923c', '#7c2d12');
    outlinedBox(ctx, 9, -18, 4, 6, '#ea580c', '#fb923c', '#7c2d12');
    px(ctx, -12, -15, 2, 2, '#fde047');
    px(ctx, 10, -15, 2, 2, '#fde047');
  } else if (gloveVisual === 'nano_grip') {
    outlinedBox(ctx, -12, -18, 3, 5, '#0284c7', '#67e8f9', '#0c4a6e');
    outlinedBox(ctx, 9, -18, 3, 5, '#0284c7', '#67e8f9', '#0c4a6e');
  } else if (gloveVisual === 'tesla_gauntlets') {
    outlinedBox(ctx, -13, -18, 4, 6, '#1e3a8a', '#facc15', '#0f172a');
    outlinedBox(ctx, 9, -18, 4, 6, '#1e3a8a', '#facc15', '#0f172a');
    if (Math.floor(animTimer * 14) % 2 === 0) {
      px(ctx, -14, -17, 2, 2, '#fef08a');
      px(ctx, 12, -17, 2, 2, '#fef08a');
    }
  } else {
    outlinedBox(ctx, -12, -18, 3, 5, '#f8b998');
    outlinedBox(ctx, 9, -18, 3, 5, '#f8b998');
  }

  // ===== 6. ICONIC PETER HEAD, CHIN, GLASSES & EXPRESSIONS =====
  outlinedBox(ctx, -7, -35, 14, 12, '#f8b998', '#fcd5be', '#df9675');
  px(ctx, -3, -24, 2, 2, '#df9675');
  px(ctx, 0, -24, 2, 2, '#df9675');
  px(ctx, -1, -24, 1, 2, '#6b4234');

  // Brown hair (shown under cap/crown/goggles; covered cleanly by full riot helmet!)
  if (helmetVisual !== 'riot_visor') {
    outlinedBox(ctx, -7, -38, 14, 4, '#8b240c', '#a83316', '#591406');
  }

  // Bruise & bandage (early battered look softens slightly as armor upgrades)
  if (armorTier < 3) {
    px(ctx, -6, -30, 3, 2, '#6d3ca6');
    px(ctx, 3, -30, 3, 2, '#e5c191');
  }

  const blink = !bossReaction && animState === 'idle' && Math.floor(animTimer * 0.7) % 5 === 0 && (animTimer % 1) < 0.1;
  px(ctx, -6, -34, 5, 4, '#2b1d17');
  px(ctx, 1, -34, 5, 4, '#2b1d17');
  px(ctx, -1, -33, 2, 1, '#2b1d17');

  // Expressive Eyes (Boss Reactions OR Normal/Optics)
  if (bossReaction === 'surprised') {
    px(ctx, -5, -34, 4, 3, '#ffffff');
    px(ctx, 2, -34, 4, 3, '#ffffff');
    px(ctx, -4, -33, 1, 1, '#0f172a');
    px(ctx, 3, -33, 1, 1, '#0f172a');
    px(ctx, -6, -36, 4, 1, '#471509'); // raised brows!
    px(ctx, 2, -36, 4, 1, '#471509');
  } else {
    px(ctx, -5, -33, 3, 2, blink ? '#df9675' : '#ffffff');
    if (hasOptics) {
      px(ctx, 1, -34, 6, 4, '#0284c7');
      px(ctx, 2, -33, 4, 2, '#38bdf8');
      px(ctx, 4, -33, 2, 1, '#ef4444');
    } else {
      px(ctx, 2, -33, 3, 2, blink ? '#df9675' : '#ffffff');
      px(ctx, 3, -33, 1, 1, '#64748b');
      px(ctx, 4, -32, 1, 1, '#38bdf8');
    }
    if (!blink) {
      px(ctx, -4, -33, 1, 1, '#0f172a');
      if (!hasOptics) px(ctx, 3, -33, 1, 1, '#0f172a');
    }
    if (bossReaction === 'serious') {
      // Determined angled brows!
      px(ctx, -6, -35, 3, 1, '#471509');
      px(ctx, -3, -34, 2, 1, '#471509');
      px(ctx, 1, -34, 2, 1, '#471509');
      px(ctx, 3, -35, 3, 1, '#471509');
    } else {
      px(ctx, -6, -35, 4, 1, '#471509');
      px(ctx, 2, -35, 4, 1, '#471509');
    }
  }

  if (hasNeural) px(ctx, -7, -33, 2, 2, '#a855f7');
  px(ctx, -1, -31, 3, 2, '#f8b998');
  px(ctx, -1, -29, 3, 1, '#b56e52');

  // Mouth (Boss Reactions + Talking + Idle Smirk)
  if (bossReaction === 'surprised') {
    // Wide shocked O-mouth!
    px(ctx, -3, -28, 6, 4, '#451a1a');
    px(ctx, -2, -27, 4, 2, '#991b1b');
  } else if (bossReaction === 'burp') {
    // Open comedic burp mouth with puffed cheeks + rising green bubbles!
    const puff = animTimer > 0.45;
    if (puff) {
      px(ctx, -4, -28, 8, 4, '#3f1d1d');
      px(ctx, -2, -27, 5, 2, '#86efac');
    } else {
      px(ctx, -5, -28, 10, 3, '#f4a282');
      px(ctx, -2, -27, 4, 1, '#5c3629');
    }
  } else if (bossReaction === 'confident') {
    // Huge confident toothy smirk!
    px(ctx, -4, -28, 8, 2, '#ffffff');
    px(ctx, 3, -29, 2, 1, '#5c3629');
  } else if (bossReaction === 'serious') {
    // Flat grim line
    px(ctx, -4, -27, 8, 1, '#451a1a');
  } else if (animState === 'talk' && Math.floor(animTimer * 12) % 2 === 0) {
    px(ctx, -3, -27, 6, 2, '#451a1a');
    px(ctx, -2, -27, 4, 1, '#ffffff');
  } else {
    px(ctx, -4, -27, 7, 1, '#5c3629');
    px(ctx, 3, -28, 1, 1, '#5c3629');
  }

  // ===== 7. VISIBLE HELMETS & HEADGEAR (Layered cleanly above face so Peter stays 100% recognizable!) =====
  if (helmetVisual === 'cyber_cap') {
    outlinedBox(ctx, -8, -40, 16, 4, '#0284c7', '#22d3ee', '#0c4a6e');
    px(ctx, 5, -37, 6, 2, '#22d3ee'); // neon cap brim
    px(ctx, -2, -39, 4, 2, '#fbbf24'); // emblem
  } else if (helmetVisual === 'aviator_goggles') {
    outlinedBox(ctx, -8, -39, 16, 3, '#7f1d1d', '#ef4444');
    outlinedBox(ctx, -6, -40, 5, 4, '#334155', '#fbbf24');
    outlinedBox(ctx, 1, -40, 5, 4, '#334155', '#fbbf24');
    px(ctx, -5, -39, 3, 2, '#38bdf8');
    px(ctx, 2, -39, 3, 2, '#38bdf8');
  } else if (helmetVisual === 'riot_visor') {
    outlinedBox(ctx, -8, -40, 16, 6, '#1e293b', '#64748b', '#0f172a');
    px(ctx, -7, -35, 14, 3, '#0284c7'); // glowing tactical visor over glasses!
    px(ctx, -5, -34, 10, 1, '#67e8f9');
  } else if (helmetVisual === 'neon_crown') {
    const floatY = Math.round(Math.sin(animTimer * 6));
    outlinedBox(ctx, -7, -43 + floatY, 14, 4, '#f59e0b', '#fde047', '#b45309');
    px(ctx, -6, -45 + floatY, 2, 2, '#fde047');
    px(ctx, -1, -46 + floatY, 2, 3, '#22d3ee');
    px(ctx, 4, -45 + floatY, 2, 2, '#fde047');
  }
}

// =========================================================================
// PORTRAIT RENDERER (Supports ALL 7 Heroes/NPCs + NEXUS + Bosses!)
// =========================================================================
export function renderCharacterPortrait(
  canvas: HTMLCanvasElement,
  speaker: HeroId | 'nexus' | 'boss' | 'grok' | 'system',
  opts?: Partial<PeterVisualLoadout> & { mood?: string; talking?: boolean }
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#131d38');
  g.addColorStop(1, '#070b17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  if (speaker === 'peter' || speaker === 'quagmire' || speaker === 'brian' || speaker === 'stewie' || speaker === 'chris' || speaker === 'lois' || speaker === 'cartman') {
    ctx.save();
    const scale = w / 58;
    ctx.scale(scale, scale);
    ctx.translate(29, speaker === 'stewie' ? 68 : 88);
    drawAllyHero(
      ctx,
      speaker,
      0,
      0,
      1,
      opts?.talking ? 'talk' : opts?.mood === 'hurt' ? 'hurt' : 'idle',
      0.1,
      0,
      false,
      opts
    );
    ctx.restore();
    return;
  }

  // GROK / NEXUS / Boss / System Hologram Portrait
  const s = w / 32;
  ctx.save();
  ctx.scale(s, s);
  if (speaker === 'grok') {
    // Signature dark obsidian + glowing 3-optic electric blue GROK portrait!
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#111827';
    ctx.fillRect(5, 4, 22, 24);
    ctx.strokeStyle = '#00b4ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 4, 22, 24);
    // Angular crest horns
    ctx.fillStyle = '#334155';
    ctx.fillRect(4, 2, 5, 6);
    ctx.fillRect(23, 2, 5, 6);
    // 3 glowing electric-blue optics (central cyclops + 2 tactical side eyes!)
    ctx.fillStyle = '#00b4ff';
    ctx.fillRect(12, 9, 8, 6);
    ctx.fillRect(7, 13, 4, 3);
    ctx.fillRect(21, 13, 4, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(14, 11, 4, 2);
    ctx.fillRect(8, 14, 2, 1);
    ctx.fillRect(22, 14, 2, 1);
    // Glowing chest energy core bar
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(10, 20, 12, 4);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(13, 21, 6, 2);
    ctx.restore();
    return;
  }
  const accent = speaker === 'nexus' ? '#ec4899' : speaker === 'boss' ? '#ef4444' : '#38bdf8';
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(4, 4, 24, 24);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 24, 24);
  ctx.fillStyle = accent;
  ctx.fillRect(7, 10, 8, 6);
  ctx.fillRect(17, 10, 8, 6);
  ctx.fillRect(15, 12, 2, 2);
  ctx.fillStyle = '#090d1a';
  ctx.fillRect(9, 12, 4, 2);
  ctx.fillRect(19, 12, 4, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(10, 12, 2, 2);
  ctx.fillRect(20, 12, 2, 2);
  ctx.restore();
}

export function drawWeaponInHand(ctx: CanvasRenderingContext2D, visual: WeaponVisual, color: string, recoil: number, animTimer = 0): void {
  ctx.save();
  ctx.translate(-recoil * 5, 0);
  if (visual === 'plasma_blade') {
    outlinedBox(ctx, 0, -2, 6, 4, '#334155');
    outlinedBox(ctx, 6, -5, 11, 10, color, '#ffffff', '#1e293b');
  } else if (visual === 'rocket') {
    outlinedBox(ctx, -3, -3, 14, 6, '#365314', '#84cc16', '#1a2e05');
    px(ctx, 9, -4, 3, 8, color);
  } else if (visual === 'minigun') {
    outlinedBox(ctx, -3, -4, 10, 8, '#334155', '#94a3b8', '#0f172a');
    const spin = Math.floor(animTimer * 24) % 2;
    outlinedBox(ctx, 7, -4 + spin, 11, 2, '#94a3b8', color);
    outlinedBox(ctx, 7, -1, 12, 2, '#cbd5e1', '#ffffff');
    outlinedBox(ctx, 7, 2 - spin, 11, 2, '#94a3b8', color);
  } else if (visual === 'sniper') {
    outlinedBox(ctx, -3, -2, 19, 3, '#1e3a8a', '#60a5fa', '#0f172a');
    outlinedBox(ctx, 2, -5, 7, 2, '#0284c7', '#67e8f9'); // optic scope
    px(ctx, 15, -1, 4, 1, color);
  } else if (visual === 'singularity') {
    outlinedBox(ctx, -2, -4, 12, 8, '#312e81', '#818cf8', '#090d1a');
    outlinedBox(ctx, 9, -3, 6, 6, '#090d1a', '#c084fc'); // black hole core!
    px(ctx, 11, -1, 2, 2, '#ffffff');
  } else if (visual === 'cryo') {
    outlinedBox(ctx, -2, -3, 13, 6, '#0c4a6e', '#67e8f9', '#082f49');
    px(ctx, 10, -2, 4, 4, '#bae6fd');
  } else if (visual === 'dual_pistols') {
    outlinedBox(ctx, 0, -4, 8, 3, '#475569', color, '#1e293b');
    outlinedBox(ctx, 2, 2, 8, 3, '#475569', color, '#1e293b');
  } else if (visual === 'smg') {
    outlinedBox(ctx, -1, -3, 10, 4, '#334155', '#94a3b8', '#0f172a');
    px(ctx, 4, 1, 2, 4, '#475569'); // extended mag
    px(ctx, 8, -2, 3, 2, color);
  } else if (visual === 'carbine' || visual === 'ion_rifle') {
    outlinedBox(ctx, -2, -3, 15, 5, '#0f172a', color, '#020617');
    px(ctx, 4, -1, 9, 2, '#ffffff');
  } else if (visual === 'experimental' || visual === 'railgun') {
    outlinedBox(ctx, -2, -3, 15, 5, '#1e1b4b', color, '#090d1a');
    px(ctx, 3, -1, 10, 1, '#ffffff');
  } else if (visual === 'rifle' || visual === 'shotgun' || visual === 'flamer' || visual === 'tesla') {
    outlinedBox(ctx, -2, -2, 13, 4, '#334155', '#94a3b8', '#0f172a');
    px(ctx, 4, -1, 7, 1, color);
  } else {
    outlinedBox(ctx, 0, -2, 8, 3, '#475569', '#94a3b8', '#1e293b');
    px(ctx, 6, -1, 2, 1, color);
  }
  ctx.restore();
}

// =========================================================================
// ALL 20 UNIQUE TOWERS PIXEL-ART RENDERER
// =========================================================================
export function drawTower20(
  ctx: CanvasRenderingContext2D,
  towerId: TowerId,
  level: 1 | 2 | 3 | 4 | 5,
  branch: TowerBranch,
  x: number,
  y: number,
  angle: number,
  animTimer: number,
  recoil: number,
  jammed: boolean,
  overclocked: boolean,
  buildAnim: number
): void {
  const def = TOWERS[towerId];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  if (buildAnim < 1) {
    const s = 0.55 + 0.45 * Math.sin(buildAnim * Math.PI * 0.5) + Math.sin(buildAnim * Math.PI) * 0.14;
    ctx.scale(s, s);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(4, 8, 18, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 27, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  if (overclocked) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 5, 31, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const accent =
    level >= 4 && branch !== 'none'
      ? def.branches[branch === 'A' ? 0 : 1].color
      : def.color;

  const baseH = 7 + Math.min(4, level) * 2;
  outlinedBox(ctx, -13, -baseH + 4, 26, baseH, '#1e293b', '#475569', '#0f172a');
  px(ctx, -11, -baseH + 6, 22, 2, accent);

  const mountY = -(baseH + 4) * 2;
  const pulse = Math.round(Math.sin(animTimer * 6) * 2);

  if (def.category === 'mg') {
    outlinedBox(ctx, -9, -baseH - 4, 18, 8, '#334155', '#64748b', '#1e293b');
    ctx.save();
    ctx.translate(0, mountY);
    ctx.rotate(angle);
    ctx.translate(-recoil * 5, 0);
    outlinedBox(ctx, -7, -6, 14, 12, '#1e293b', accent, '#090d1a');
    if (towerId === 'mg_light') {
      outlinedBox(ctx, 6, -2, 11, 4, '#94a3b8', accent);
    } else if (towerId === 'mg_heavy') {
      outlinedBox(ctx, 5, -4, 14, 8, '#475569', accent, '#0f172a');
    } else if (towerId === 'mg_twin') {
      outlinedBox(ctx, 6, -5, 12, 3, '#cbd5e1', accent);
      outlinedBox(ctx, 6, 2, 12, 3, '#cbd5e1', accent);
    } else if (towerId === 'mg_rapid') {
      outlinedBox(ctx, 6, -5, 13, 2, '#fde047');
      outlinedBox(ctx, 6, -1, 14, 2, '#ffffff');
      outlinedBox(ctx, 6, 3, 13, 2, '#fde047');
    } else {
      // mg_aa: twin angled anti-air radar cannons!
      outlinedBox(ctx, 5, -6, 13, 3, '#22d3ee', '#ffffff');
      outlinedBox(ctx, 5, 3, 13, 3, '#22d3ee', '#ffffff');
      px(ctx, -5, -8, 4, 3, '#38bdf8'); // radar dish
    }
    ctx.restore();
  } else if (def.category === 'artillery') {
    outlinedBox(ctx, -11, -baseH - 4, 22, 9, '#3f3f46', '#71717a', '#18181b');
    ctx.save();
    ctx.translate(0, mountY);
    ctx.rotate(angle);
    ctx.translate(-recoil * 6, 0);
    if (towerId === 'art_basic') {
      outlinedBox(ctx, -8, -6, 16, 12, '#44403c', '#fb923c', '#1c1917');
      outlinedBox(ctx, 5, -5, 10, 10, '#292524', accent);
    } else if (towerId === 'art_rocket' || towerId === 'art_heavy_rocket') {
      const sz = towerId === 'art_heavy_rocket' ? 18 : 14;
      outlinedBox(ctx, -8, -sz / 2, 16, sz, '#365314', accent, '#1a2e05');
      px(ctx, 6, -5, 4, 3, '#ef4444');
      px(ctx, 6, -1, 4, 3, '#fb923c');
      px(ctx, 6, 3, 4, 3, '#ef4444');
    } else if (towerId === 'art_emp_cannon') {
      outlinedBox(ctx, -8, -6, 16, 12, '#1e3a8a', '#60a5fa', '#0f172a');
      outlinedBox(ctx, 6, -4, 12, 8, '#38bdf8', '#e0f2fe');
    } else {
      // art_siege
      outlinedBox(ctx, -10, -7, 20, 14, '#78350f', '#fbbf24', '#451a03');
      outlinedBox(ctx, 7, -4, 16, 8, '#1e293b', '#f59e0b');
    }
    ctx.restore();
  } else if (def.category === 'energy') {
    outlinedBox(ctx, -8, -baseH - 9, 16, 13, '#0f172a', accent, '#020617');
    if (towerId === 'en_tesla') {
      outlinedBox(ctx, -3, -baseH - 17, 6, 10, '#475569', '#facc15');
      px(ctx, -8, -baseH - 14, 16, 2, '#facc15');
      outlinedBox(ctx, -5, -baseH - 21 + pulse, 10, 6, '#facc15', '#ffffff');
    } else if (towerId === 'en_gravity') {
      outlinedBox(ctx, -6, -baseH - 17 + pulse, 12, 10, '#312e81', '#818cf8');
      px(ctx, -3, -baseH - 14 + pulse, 6, 4, '#090d1a'); // black hole center!
    } else if (towerId === 'en_suppressor') {
      outlinedBox(ctx, -8, -baseH - 18 + pulse, 16, 11, '#581c87', '#ec4899');
      px(ctx, -4, -baseH - 15 + pulse, 8, 5, '#fbcfe8');
    } else {
      // en_laser / en_plasma
      outlinedBox(ctx, -5, -baseH - 16 + pulse, 10, 9, accent, '#ffffff');
    }
  } else {
    // SPECIAL (sp_slow, sp_poison, sp_support, sp_repair, sp_drone)
    outlinedBox(ctx, -10, -baseH - 9, 20, 13, '#0f172a', accent, '#020617');
    if (towerId === 'sp_slow') {
      outlinedBox(ctx, -5, -baseH - 16 + pulse, 10, 8, '#0284c7', '#bae6fd');
      px(ctx, -2, -baseH - 14 + pulse, 4, 4, '#ffffff');
    } else if (towerId === 'sp_poison') {
      outlinedBox(ctx, -6, -baseH - 15, 12, 8, '#15803d', '#84cc16');
      px(ctx, -3, -baseH - 13, 6, 4, '#4ade80');
    } else if (towerId === 'sp_repair') {
      // Glowing green medical repair cross!
      px(ctx, -2, -baseH - 15, 4, 10, '#4ade80');
      px(ctx, -5, -baseH - 12, 10, 4, '#4ade80');
    } else if (towerId === 'sp_drone') {
      outlinedBox(ctx, -8, -baseH - 12, 16, 5, '#0891b2', '#67e8f9');
      px(ctx, -2, -baseH - 16 + pulse, 4, 4, '#22d3ee');
    } else {
      // sp_support
      px(ctx, -6, -baseH - 6, 12, 8, '#042f2e');
      outlinedBox(ctx, -5, -baseH - 15, 10, 6, '#14b8a6', '#99f6e4');
    }
  }

  // Level stars under tower (Lv.5 Master star glows bright electric cyan!)
  for (let i = 0; i < level; i++) {
    const sx = -((level - 1) * 5) + i * 10;
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(sx - 4, 8, 8, 8);
    ctx.fillStyle = i === 4 ? '#22d3ee' : level >= 4 ? '#f472b6' : '#fbbf24';
    ctx.fillRect(sx - 3, 9, 6, 6);
  }

  if (jammed) {
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -20, 24 + Math.sin(animTimer * 18) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFriendlyGuardUnit(
  ctx: CanvasRenderingContext2D,
  kind: 'guard' | 'drone',
  x: number,
  y: number,
  facing: 1 | -1,
  animTimer: number,
  hpRatio: number,
  isSpec: boolean
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = 'rgba(4, 8, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, kind === 'drone' ? 14 : 2, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const bob = kind === 'drone' ? -14 + Math.sin(animTimer * 9) * 3 : 0;
  ctx.translate(0, Math.round(bob));
  ctx.scale(facing, 1);

  if (kind === 'drone') {
    outlinedBox(ctx, -6, -7, 12, 7, '#0f172a', '#22d3ee');
    px(ctx, 1, -5, 4, 3, '#67e8f9');
  } else {
    const step = Math.round(Math.sin(animTimer * 10) * 2);
    outlinedBox(ctx, -4 - step, -7, 3, 7, '#334155');
    outlinedBox(ctx, 1 + step, -7, 3, 7, '#334155');
    outlinedBox(ctx, -6, -16, 12, 10, isSpec ? '#15803d' : '#1e3a8a', isSpec ? '#86efac' : '#38bdf8');
    outlinedBox(ctx, 5, -15, 3, 9, '#2dd4bf', '#ccfbf1');
  }
  ctx.restore();
  if (hpRatio < 1) {
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(x - 13, y - (kind === 'drone' ? 32 : 40), 26, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x - 12, y - (kind === 'drone' ? 31 : 39), Math.round(24 * Math.max(0, hpRatio)), 2);
  }
}

const thumbCache = new Map<TowerId, string>();
export function getTowerThumbDataUrl(towerId: TowerId): string {
  const cached = thumbCache.get(towerId);
  if (cached) return cached;
  const [c, ctx] = makeCanvas(64, 64);
  ctx.save();
  ctx.scale(64 / 68, 64 / 68);
  drawTower20(ctx, towerId, 1, 'none', 34, 50, -0.35, 0.5, 0, false, false, 1);
  ctx.restore();
  const url = c.toDataURL();
  thumbCache.set(towerId, url);
  return url;
}

// =========================================================================
// 6 AI ROBOT FACTIONS + 7 CAMPAIGN & USMH BOSSES
// =========================================================================
export function drawFactionRobot(
  ctx: CanvasRenderingContext2D,
  type: EnemyType,
  x: number,
  y: number,
  facing: 1 | -1,
  animTimer: number,
  hurt: boolean,
  elite: boolean,
  isIllusion = false,
  bossPhase: 1 | 2 | 3 | 4 = 1,
  attackAnim = 0
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (isIllusion) ctx.globalAlpha = 0.58 + 0.15 * Math.sin(animTimer * 18);

  const isFlying =
    type.startsWith('agy_') ||
    type === 'claude_analyst' ||
    type === 'codex_repair' ||
    type === 'alisa_illusion' ||
    type === 'alisa_experimental' ||
    type === 'boss_neon_seraph';

  ctx.fillStyle = 'rgba(4, 8, 18, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, isFlying ? 18 : 3, type.startsWith('boss_') ? 44 : 16, type.startsWith('boss_') ? 14 : 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (elite) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, isFlying ? 18 : 3, 22, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const hover = isFlying ? -18 + Math.sin(animTimer * 7) * 4 : 0;
  const step = Math.round(Math.sin(animTimer * 12) * 3);
  ctx.translate(0, Math.round(hover));
  ctx.scale(facing, 1);

  if (type.startsWith('claude_')) {
    outlinedBox(ctx, -5 - step, -9, 4, 9, '#27272a');
    outlinedBox(ctx, 1 + step, -9, 4, 9, '#27272a');
    const big = type === 'claude_commander';
    outlinedBox(ctx, big ? -12 : -7, big ? -28 : -19, big ? 24 : 14, big ? 18 : 11, '#18181b', '#f97316', '#09090b');
    px(ctx, big ? -8 : -4, big ? -24 : -17, big ? 16 : 8, big ? 5 : 4, '#f97316');
    px(ctx, 0, big ? -23 : -16, big ? 7 : 4, 2, '#fde047');
  } else if (type.startsWith('codex_')) {
    if (type === 'codex_tank') {
      outlinedBox(ctx, -16, -9, 32, 9, '#334155', '#64748b');
      outlinedBox(ctx, -14, -22, 28, 13, '#f8fafc', '#ffffff', '#cbd5e1');
      outlinedBox(ctx, -8, -29, 16, 8, '#e2e8f0', '#ffffff');
      outlinedBox(ctx, 6, -27, 14, 4, '#64748b', '#7dd3fc');
    } else if (type === 'codex_repair') {
      outlinedBox(ctx, -7, -14, 14, 13, '#f8fafc', '#ffffff', '#94a3b8');
      px(ctx, -2, -12, 4, 9, '#38bdf8');
      px(ctx, -5, -9, 10, 3, '#38bdf8');
    } else {
      outlinedBox(ctx, -6 - step, -10, 5, 10, '#94a3b8');
      outlinedBox(ctx, 1 + step, -10, 5, 10, '#94a3b8');
      outlinedBox(ctx, -9, -23, 18, 14, '#f8fafc', '#ffffff', '#94a3b8');
      px(ctx, -4, -20, 10, 4, '#38bdf8');
    }
  } else if (type.startsWith('agy_')) {
    const big = type === 'agy_interceptor';
    const w = big ? 28 : 20;
    outlinedBox(ctx, -w / 2, -14 + Math.round(Math.sin(animTimer * 16) * 2), w, 5, '#14b8a6', '#5eead4');
    outlinedBox(ctx, big ? -9 : -6, big ? -22 : -17, big ? 18 : 12, big ? 12 : 9, '#ecfeff', '#ffffff', '#22d3ee');
    px(ctx, 1, big ? -18 : -14, 5, 3, '#06b6d4');
  } else if (type.startsWith('deepseek_')) {
    const big = type === 'deepseek_warden';
    outlinedBox(ctx, -5 - step, -11, 4, 11, '#1e3a8a');
    outlinedBox(ctx, 1 + step, -11, 4, 11, '#1e3a8a');
    outlinedBox(ctx, big ? -12 : -7, big ? -29 : -23, big ? 24 : 14, big ? 18 : 13, '#1e1b4b', '#3b82f6');
    px(ctx, 0, big ? -25 : -20, 7, 3, '#60a5fa');
    outlinedBox(ctx, 4, big ? -20 : -16, 15, 3, '#2563eb', '#93c5fd');
  } else if (type.startsWith('alisa_')) {
    const big = type === 'alisa_experimental';
    outlinedBox(ctx, big ? -11 : -7, big ? -25 : -20, big ? 22 : 14, big ? 19 : 13, '#6b21a8', '#e879f9', '#3b0764');
    px(ctx, -4, big ? -19 : -16, 8, 5, '#f472b6');
    px(ctx, -2, big ? -18 : -15, 4, 3, '#ffffff');
  } else if (type.startsWith('verdant_')) {
    const big = type === 'verdant_juggernaut';
    outlinedBox(ctx, big ? -12 : -7, big ? -28 : -13, big ? 24 : 14, big ? 18 : 9, '#065f46', '#34d399', '#022c22');
    px(ctx, big ? -7 : -4, big ? -24 : -11, big ? 14 : 8, 4, '#84cc16');
  } else if (type === 'boss_grok') {
    // =========================================================================
    // GROK — THE FINAL INTELLIGENCE (Original Ultra-Detailed Cybernetic Boss!)
    // Black, gunmetal titanium, metallic silver & intense electric blue (#00b4ff)!
    // =========================================================================
    const corePulse = Math.sin(animTimer * (bossPhase >= 3 ? 16 : 9));
    const coreCol = bossPhase >= 3 ? '#e0f2fe' : bossPhase === 2 ? '#38bdf8' : '#00b4ff';
    const rimCol = bossPhase >= 3 ? '#67e8f9' : '#00b4ff';
    const atkLift = Math.round(Math.min(1, attackAnim) * 7);

    // Phase 2/3 pulsing electric singularity aura behind body!
    if (bossPhase >= 2) {
      ctx.save();
      ctx.strokeStyle = bossPhase >= 3 ? '#67e8f9' : '#00b4ff';
      ctx.lineWidth = bossPhase >= 3 ? 3 : 2;
      ctx.globalAlpha = 0.55 + 0.3 * corePulse;
      ctx.beginPath();
      ctx.arc(0, -64, 54 + corePulse * 5, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting electric plasma nodes!
      for (let k = 0; k < (bossPhase >= 3 ? 6 : 4); k++) {
        const a = animTimer * (bossPhase >= 3 ? 4.5 : 2.6) + (k * Math.PI * 2) / (bossPhase >= 3 ? 6 : 4);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(Math.cos(a) * 56 - 3, -64 + Math.sin(a) * 24 - 3, 6, 6);
      }
      ctx.restore();
    }

    // Twin floating back energy-conduit pylons
    const pylonFloat = Math.round(Math.sin(animTimer * 5) * 2);
    outlinedBox(ctx, -31, -56 + pylonFloat, 7, 26, '#090d1a', '#475569', '#020617');
    outlinedBox(ctx, 24, -56 - pylonFloat, 7, 26, '#090d1a', '#475569', '#020617');
    px(ctx, -29, -52 + pylonFloat, 3, 18, rimCol);
    px(ctx, 26, -52 - pylonFloat, 3, 18, rimCol);

    // Heavy multi-jointed hydraulic cyber-legs (distinct walking stride!)
    const stride = Math.round(Math.sin(animTimer * 8) * 3);
    outlinedBox(ctx, -22 - stride, -19, 10, 19, '#0f172a', '#64748b', '#020617');
    outlinedBox(ctx, 12 + stride, -19, 10, 19, '#0f172a', '#64748b', '#020617');
    px(ctx, -20 - stride, -12, 6, 3, rimCol); // knee conduits
    px(ctx, 14 + stride, -12, 6, 3, rimCol);
    outlinedBox(ctx, -25 - stride, -5, 14, 5, '#1e293b', '#94a3b8'); // armored feet
    outlinedBox(ctx, 11 + stride, -5, 14, 5, '#1e293b', '#94a3b8');

    // Armored lower pelvis & spine pistons
    outlinedBox(ctx, -16, -26, 32, 9, '#111827', '#475569', '#020617');
    px(ctx, -5, -24, 10, 4, '#0284c7');

    // Massive Broad Cybernetic Rib-Torso + Central Glowing Energy Core!
    outlinedBox(ctx, -26, -52, 52, 28, '#0b1020', '#475569', '#020617');
    // Metallic armor chest ribs flanking the Energy Core
    outlinedBox(ctx, -24, -49, 13, 6, '#1e293b', '#94a3b8', '#090d1a');
    outlinedBox(ctx, 11, -49, 13, 6, '#1e293b', '#94a3b8', '#090d1a');
    outlinedBox(ctx, -22, -41, 11, 5, '#1e293b', '#64748b', '#090d1a');
    outlinedBox(ctx, 11, -41, 11, 5, '#1e293b', '#64748b', '#090d1a');

    // CENTRAL ENERGY CORE (expands & intensifies in Phase 2 & 3!)
    const coreR = bossPhase >= 3 ? 11 : bossPhase === 2 ? 9 : 7;
    outlinedBox(ctx, -coreR, -47 + (7 - coreR), coreR * 2, coreR * 2 - 2, '#0369a1', '#67e8f9', '#082f49');
    px(ctx, -(coreR - 3), -44 + (7 - coreR), (coreR - 3) * 2, (coreR - 3) * 2 - 2, coreCol);
    px(ctx, -2, -42, 4, 4, '#ffffff'); // white-hot singularity nucleus!

    // Towering Mechanical Shoulder Pauldrons
    outlinedBox(ctx, -35, -54, 12, 14, '#111827', '#94a3b8', '#020617');
    outlinedBox(ctx, 23, -54, 12, 14, '#111827', '#94a3b8', '#020617');
    px(ctx, -33, -50, 8, 3, rimCol);
    px(ctx, 25, -50, 8, 3, rimCol);

    // Massive Articulated Mechanical Arms & Plasma Claws (animate upward on attack!)
    outlinedBox(ctx, -38, -40 - atkLift, 10, 18, '#1e293b', '#64748b', '#090d1a');
    outlinedBox(ctx, 28, -40 - atkLift, 10, 18, '#1e293b', '#64748b', '#090d1a');
    // Forearm Electric Plasma Cannons
    outlinedBox(ctx, -40, -24 - atkLift, 12, 8, '#0f172a', rimCol);
    outlinedBox(ctx, 28, -24 - atkLift, 14, 8, '#0f172a', rimCol);
    px(ctx, 38, -22 - atkLift, 5, 4, '#e0f2fe'); // cannon muzzle glow!

    // Expressive Angular Cybernetic Head with 3 Glowing Electric-Blue Optics!
    outlinedBox(ctx, -15, -69, 30, 17, '#0b1020', '#64748b', '#020617');
    // Crown horns / sensory antennae
    outlinedBox(ctx, -18, -75, 5, 9, '#1e293b', rimCol);
    outlinedBox(ctx, 13, -75, 5, 9, '#1e293b', rimCol);
    px(ctx, -6, -73, 12, 3, '#334155');
    // 3 DISTINCT ELECTRIC-BLUE OPTICS (Central Cyclops + Flanking Sensors!)
    px(ctx, -4, -66, 8, 6, '#00b4ff');
    px(ctx, -2, -64, 4, 2, '#ffffff');
    px(ctx, -12, -62, 5, 3, rimCol);
    px(ctx, 7, -62, 5, 3, rimCol);
    px(ctx, -10, -61, 2, 1, '#e0f2fe');
    px(ctx, 9, -61, 2, 1, '#e0f2fe');
    // Vocalizer grill
    px(ctx, -7, -56, 14, 2, '#0284c7');
    if (corePulse > 0) px(ctx, -4, -56, 8, 2, '#67e8f9');

    // Phase 3 crackling jagged electric arcs!
    if (bossPhase >= 3 && Math.floor(animTimer * 18) % 2 === 0) {
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-66, -104);
      ctx.lineTo(-34, -124);
      ctx.lineTo(0, -142);
      ctx.lineTo(34, -124);
      ctx.lineTo(66, -104);
      ctx.stroke();
    }
  } else if (type.startsWith('boss_')) {
    const pCol = bossPhase >= 4 ? '#f472b6' : bossPhase === 3 ? '#f43f5e' : bossPhase === 2 ? '#f97316' : '#fbbf24';
    if (type === 'boss_omni_singularity') {
      // ULTRA SUPER MEGA HARD OMNI-BOSS: Pulsing multi-faction cyber-god!
      const hueColors = ['#f97316', '#f8fafc', '#22d3ee', '#3b82f6', '#a855f7', '#10b981'];
      const curCol = hueColors[Math.floor(animTimer * 3) % hueColors.length];
      outlinedBox(ctx, -40, -50, 13, 36, '#0f172a', curCol);
      outlinedBox(ctx, 27, -50, 13, 36, '#0f172a', curCol);
      outlinedBox(ctx, -26, -60, 52, 50, '#090d1a', '#ec4899');
      px(ctx, -18, -50, 36, 12, curCol);
      px(ctx, -12, -46, 8, 6, '#ffffff');
      px(ctx, 4, -46, 8, 6, '#ffffff');
      px(ctx, -14, -26, 28, 6, pCol);
    } else if (type === 'boss_neon_seraph') {
      // Flying Cyan-Gold Boss Seraph!
      outlinedBox(ctx, -42, -38 + Math.round(Math.sin(animTimer * 10) * 4), 84, 10, '#0d9488', '#67e8f9');
      outlinedBox(ctx, -20, -52, 40, 34, '#ecfeff', '#ffffff', '#22d3ee');
      px(ctx, -10, -42, 20, 8, pCol);
    } else {
      // Massive Chapter Boss Titan (distinct accent by boss ID!)
      const hull =
        type === 'boss_fabricator_x'
          ? '#14532d'
          : type === 'boss_sector_overmind'
            ? '#4c1d95'
            : type === 'boss_nexus_warden'
              ? '#1e3a8a'
              : '#0f172a';
      outlinedBox(ctx, -16 - step, -18, 10, 18, '#1e293b', '#475569');
      outlinedBox(ctx, 6 + step, -18, 10, 18, '#1e293b', '#475569');
      outlinedBox(ctx, -23, -50, 46, 34, hull, pCol, '#020617');
      px(ctx, -14, -41, 11, 8, pCol);
      px(ctx, 3, -41, 11, 8, pCol);
      px(ctx, -11, -39, 5, 4, '#ffffff');
      px(ctx, 6, -39, 5, 4, '#ffffff');
      outlinedBox(ctx, 14, -34, 18, 8, '#334155', pCol);
    }
  }

  if (hurt) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    const sz = type.startsWith('boss_') ? 92 : 38;
    ctx.fillRect(-sz / 2, -sz, sz, sz);
  }
  ctx.restore();
}

// =========================================================================
// CINEMATIC BOSS INTRO MINI-ANIMATION RENDERER (Boss Entrance + Peter Reaction!)
// =========================================================================
export function renderBossIntroCanvas(
  canvas: HTMLCanvasElement,
  intro: BossIntroDef,
  elapsed: number,
  peterLoadout: PeterVisualLoadout
): void {
  if (intro.isGrokIntro) {
    renderGrokIntroCanvas(canvas, intro, elapsed, peterLoadout);
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // 1. Dramatic Cyberpunk Split Backdrop + Speedlines
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#090e22');
  bg.addColorStop(0.5, '#131632');
  bg.addColorStop(1, '#1f0b24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Animated diagonal cyber-energy bands
  ctx.save();
  ctx.strokeStyle = `${intro.accentColor}44`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 74 - elapsed * 240) % (w + 180) + (w + 180)) % (w + 180) - 90;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx - 70, h);
    ctx.stroke();
  }
  ctx.restore();

  // Floor horizon line
  ctx.fillStyle = 'rgba(7, 10, 22, 0.72)';
  ctx.fillRect(0, h - 54, w, 54);
  ctx.fillStyle = intro.accentColor;
  ctx.fillRect(0, h - 54, w, 3);

  // Diagonal VS slash divider
  ctx.save();
  ctx.strokeStyle = intro.accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.44, 14);
  ctx.lineTo(w * 0.37, h - 14);
  ctx.stroke();
  ctx.restore();

  // 2. BOSS ENTRANCE ON RIGHT (Slides/stomps in with impact shake!)
  const enterT = Math.min(1, elapsed / 0.65);
  const easeOut = 1 - Math.pow(1 - enterT, 3);
  const impactShake = elapsed > 0.58 && elapsed < 0.9 ? (Math.random() - 0.5) * 9 : 0;
  const bossX = w * 0.74 + (1 - easeOut) * 220 + impactShake;
  const bossY = h - 16 + (elapsed > 0.58 && elapsed < 0.85 ? Math.abs(impactShake) * 0.5 : 0);

  // Pulsing Threat Spotlight behind Boss
  const radG = ctx.createRadialGradient(bossX, bossY - 70, 12, bossX, bossY - 70, 130);
  radG.addColorStop(0, `${intro.accentColor}88`);
  radG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radG;
  ctx.fillRect(w * 0.35, 0, w * 0.65, h);

  ctx.save();
  ctx.translate(Math.round(bossX), Math.round(bossY));
  ctx.scale(1.65, 1.65);
  drawFactionRobot(ctx, intro.bossType, 0, 0, -1, elapsed * 1.4, false, false, false, 1);
  ctx.restore();

  // 3. PETER GRIFFIN REACTION ON LEFT (Shows Peter's CURRENT equipped gear + unique reaction!)
  const pEnter = Math.min(1, elapsed / 0.45);
  const pxPos = w * 0.2 - (1 - pEnter) * 140;
  const pyPos = h - 16;

  ctx.save();
  ctx.translate(Math.round(pxPos), Math.round(pyPos));
  // Subtle bounce for surprised/confident/burp reactions
  const reactBounce =
    intro.peterReaction === 'surprised' && elapsed > 0.45 && elapsed < 1.1
      ? -Math.abs(Math.sin((elapsed - 0.45) * 14)) * 10
      : intro.peterReaction === 'burp' && elapsed > 0.5 && elapsed < 1.3
        ? Math.sin(elapsed * 28) * 3
        : 0;
  ctx.translate(0, Math.round(reactBounce));
  ctx.scale(2.05, 2.05);
  drawPeterHero(
    ctx,
    0,
    0,
    1,
    intro.peterReaction === 'serious' ? 'ability' : 'idle',
    elapsed,
    { ...peterLoadout, bossReaction: intro.peterReaction },
    0,
    false
  );
  ctx.restore();

  // 4. REACTION-SPECIFIC COMIC PIXEL VFX OVER PETER!
  ctx.save();
  if (intro.peterReaction === 'surprised' && elapsed > 0.35) {
    ctx.fillStyle = '#fde047';
    ctx.font = '700 28px Fredoka, Nunito, sans-serif';
    ctx.fillText('!?!', pxPos + 54, pyPos - 142 + Math.sin(elapsed * 16) * 5);
  } else if (intro.peterReaction === 'confident' && elapsed > 0.35) {
    // Gleaming star glint near Peter's grin!
    const s = 6 + Math.sin(elapsed * 14) * 3;
    ctx.fillStyle = '#fde047';
    ctx.fillRect(pxPos + 42 - s, pyPos - 118, s * 2, 3);
    ctx.fillRect(pxPos + 42, pyPos - 118 - s, 3, s * 2);
    ctx.font = '700 16px Fredoka, Nunito, sans-serif';
    ctx.fillStyle = '#67e8f9';
    ctx.fillText('ЛЕГКО!', pxPos + 54, pyPos - 134);
  } else if (intro.peterReaction === 'serious' && elapsed > 0.35) {
    // Fierce blue determination aura sparks!
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const sy = pyPos - 25 - ((elapsed * 95 + i * 32) % 150);
      const sx = pxPos - 44 + i * 18;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy - 16);
      ctx.stroke();
    }
  } else if (intro.peterReaction === 'burp' && elapsed > 0.45) {
    // Iconic comedic green gas cloud + rising translucent bubbles!
    const bt = elapsed - 0.45;
    for (let i = 0; i < 8; i++) {
      const phase = (bt * 1.4 + i * 0.22) % 1.4;
      const bx = pxPos + 34 + phase * 62 + Math.sin(phase * 10 + i) * 9;
      const by = pyPos - 112 - phase * 48;
      const br = 5 + (i % 4) * 3.2;
      ctx.globalAlpha = Math.max(0, 0.85 - phase * 0.55);
      ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#a3e635';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#dcfce7';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - br * 0.35, by - br * 0.35, 3, 3);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#86efac';
    ctx.font = '700 20px Fredoka, Nunito, sans-serif';
    ctx.fillText('*БУУУРП!*', pxPos + 46, pyPos - 146 - Math.min(14, bt * 14));
  }
  ctx.restore();

  // VS badge in center
  ctx.save();
  ctx.fillStyle = '#090d1a';
  ctx.strokeStyle = intro.accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.41, h * 0.48, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 18px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', w * 0.41, h * 0.49);
  ctx.restore();
}

// =========================================================================
// GRAND 8-BEAT CINEMATIC INTRO FOR GROK — THE FINAL INTELLIGENCE (6.2s!)
// 1. Darken -> 2. Camera focuses spawn zone -> 3. Silhouette + blue optics/core ignite ->
// 4. Full detailed model reveal -> 5. Characteristic power-up shockwave ->
// 6. Peter Griffin reaction -> 7. Massive title "GROK — THE FINAL INTELLIGENCE" -> 8. Battle!
// =========================================================================
function renderGrokIntroCanvas(
  canvas: HTMLCanvasElement,
  intro: BossIntroDef,
  elapsed: number,
  peterLoadout: PeterVisualLoadout
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Beat 1: Darkening cyberpunk storm void
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#02040d');
  bg.addColorStop(0.5, '#071026');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle electric-blue cyber grid
  ctx.strokeStyle = 'rgba(0, 180, 255, 0.14)';
  ctx.lineWidth = 1;
  const gridShift = (elapsed * 45) % 36;
  for (let gx = -36; gx < w + 36; gx += 36) {
    ctx.beginPath();
    ctx.moveTo(gx - gridShift, 0);
    ctx.lineTo(gx - gridShift, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Beat 1 (0.0 - 0.7s): Dramatic darkening & omega signal scan
  if (elapsed < 0.7) {
    const t = elapsed / 0.7;
    ctx.fillStyle = `rgba(0, 0, 0, ${0.82 - t * 0.25})`;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00b4ff';
    ctx.font = '700 20px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⟁ ПЕРЕХВАТ УРОВНЯ ОМЕГА... СИГНАЛ ПРИБЛИЖАЕТСЯ...', w / 2, h / 2);
    return;
  }

  // Beat 2 (0.7 - 1.4s): Camera focuses onto Grok's spawn portal with electric-blue rifts!
  const floorY = h - 22;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.fillStyle = '#00b4ff';
  ctx.fillRect(0, floorY, w, 3);

  if (elapsed < 1.4) {
    const t = (elapsed - 0.7) / 0.7;
    const portalR = 24 + t * 95;
    const rg = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, portalR);
    rg.addColorStop(0, 'rgba(224, 242, 254, 0.9)');
    rg.addColorStop(0.45, 'rgba(0, 180, 255, 0.55)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    // Targeting brackets zooming onto Grok spawn point
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    const bw = 180 - t * 40;
    const bh = 130 - t * 20;
    ctx.strokeRect(w / 2 - bw / 2, h / 2 - bh / 2, bw, bh);
    ctx.fillStyle = '#67e8f9';
    ctx.font = '700 14px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('КАМЕРА: ЗОНА ПОЯВЛЕНИЯ ЦЕНТРАЛЬНОГО ЯДРА', w / 2, 34);
    return;
  }

  // Beats 3-5 (1.4 - 4.1s): Silhouette -> Energy Ignition -> Full Model Reveal -> Signature Power-Up!
  if (elapsed < 4.1) {
    const cx = w * 0.5;
    const cy = h - 18;
    const revealAlpha = elapsed < 2.3 ? (elapsed - 1.4) / 0.9 : 1;
    const powerPhase = elapsed >= 3.2;
    const shake = powerPhase && elapsed < 3.65 ? (Math.random() - 0.5) * 10 : 0;

    // Electric-blue spotlight halo
    const rg = ctx.createRadialGradient(cx, cy - 105, 16, cx, cy - 105, 160);
    rg.addColorStop(0, powerPhase ? 'rgba(103, 232, 249, 0.65)' : 'rgba(0, 180, 255, 0.42)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    if (elapsed < 2.3) {
      // Beat 3: Dark menacing silhouette + igniting 3 electric-blue optics & energy core!
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      ctx.scale(1.48, 1.48);
      ctx.globalAlpha = 0.25 + revealAlpha * 0.75;
      drawFactionRobot(ctx, 'boss_grok', 0, 0, -1, elapsed, false, false, false, 1, 0);
      ctx.restore();

      // Overlay darkness mask that lifts while electric optics/core blaze brightly!
      ctx.fillStyle = `rgba(2, 6, 20, ${0.72 * (1 - revealAlpha)})`;
      ctx.fillRect(0, 0, w, h);
      // Blazing 3 optics & chest core piercing the shadow
      ctx.fillStyle = '#00b4ff';
      ctx.fillRect(cx - 12, cy - 190, 24, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 6, cy - 186, 12, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 34, cy - 180, 14, 8);
      ctx.fillRect(cx + 20, cy - 180, 14, 8);
      ctx.beginPath();
      ctx.arc(cx, cy - 126, 12 + revealAlpha * 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Beat 4 & Beat 5: Full detailed model + characteristic energy-core power-up shockwave!
      const atkLift = powerPhase ? Math.min(1, (elapsed - 3.2) * 3.5) : 0;
      ctx.save();
      ctx.translate(Math.round(cx + shake), Math.round(cy));
      ctx.scale(1.48, 1.48);
      drawFactionRobot(ctx, 'boss_grok', 0, 0, -1, elapsed * 1.6, false, false, false, powerPhase ? 3 : 2, atkLift);
      ctx.restore();

      if (powerPhase) {
        const pt = (elapsed - 3.2) / 0.9;
        // Expanding electric-blue shockwave ring + lightning bolts!
        ctx.save();
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 4;
        ctx.globalAlpha = Math.max(0, 1 - pt * 0.85);
        ctx.beginPath();
        ctx.arc(cx, cy - 120, 26 + pt * 210, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#00b4ff';
        ctx.lineWidth = 3;
        for (let b = 0; b < 4; b++) {
          const bx = cx + (b - 1.5) * 110;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + (Math.random() - 0.5) * 28, h * 0.45);
          ctx.lineTo(bx + (Math.random() - 0.5) * 24, floorY);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    ctx.fillStyle = '#67e8f9';
    ctx.font = '700 13px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      elapsed < 2.3 ? '⟁ ИНИЦИАЛИЗАЦИЯ ЯДРА...' : powerPhase ? '⚡ АКТИВАЦИЯ ФИНАЛЬНОГО ИНТЕЛЛЕКТА!' : '⟁ ОБНАРУЖЕН: GROK',
      w / 2,
      26
    );
    return;
  }

  // Beat 6 & Beat 7 (4.1 - 6.2s): Dramatic Split Showdown — Peter Reaction + Grok + Giant Title Banner!
  const showBanner = elapsed >= 5.0;
  const pReaction = elapsed < 4.55 ? 'surprised' : 'serious';

  // Electric speedlines
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 180, 255, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const lx = ((i * 68 - elapsed * 280) % (w + 180) + (w + 180)) % (w + 180) - 90;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx - 75, h);
    ctx.stroke();
  }
  ctx.restore();

  // Left: Peter Griffin reaction (surprised -> gritty serious!)
  ctx.save();
  ctx.translate(Math.round(w * 0.22), Math.round(h - 14));
  ctx.scale(2.1, 2.1);
  drawPeterHero(
    ctx,
    0,
    0,
    1,
    pReaction === 'serious' ? 'ability' : 'idle',
    elapsed,
    { ...peterLoadout, bossReaction: pReaction },
    0,
    false
  );
  ctx.restore();

  if (pReaction === 'surprised') {
    ctx.fillStyle = '#fde047';
    ctx.font = '700 28px Fredoka, Nunito, sans-serif';
    ctx.fillText('!?!', w * 0.22 + 54, h - 148);
  }

  // Right: Grok towering in Phase 3 electric glory!
  ctx.save();
  ctx.translate(Math.round(w * 0.77), Math.round(h - 14));
  ctx.scale(1.42, 1.42);
  drawFactionRobot(ctx, 'boss_grok', 0, 0, -1, elapsed * 1.5, false, false, false, 3, 0.6);
  ctx.restore();

  // Beat 7 (5.0 - 6.2s): MASSIVE GLOWING TITLE BANNER: GROK — THE FINAL INTELLIGENCE!
  if (showBanner) {
    const bt = Math.min(1, (elapsed - 5.0) / 0.28);
    const bandH = 66 * bt;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.fillRect(0, h * 0.44 - bandH / 2, w, bandH);
    ctx.fillStyle = '#00b4ff';
    ctx.fillRect(0, h * 0.44 - bandH / 2, w, 3);
    ctx.fillRect(0, h * 0.44 + bandH / 2 - 3, w, 3);

    if (bt > 0.5) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 32px Fredoka, Nunito, sans-serif';
      ctx.shadowColor = '#00b4ff';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(intro.bannerTitle ?? 'GROK — THE FINAL INTELLIGENCE', w / 2, h * 0.44);
      ctx.restore();
    }
  }
}
