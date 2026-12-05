import React, { useEffect, useRef, useState } from 'react';
import { GOBLIN_PALETTES } from '../data/kanaData';
import { GoblinPaletteId, GoblinRole, MonsterId, SpriteId } from '../types/game';

/**
 * Crisp 2D Pixel Buffer with automatic 1px dark pixel outline pass
 * and integer-aligned pixel primitives for authentic 16-bit HD-2D sprites.
 */
class PixelSurface {
  public readonly width: number;
  public readonly height: number;
  public readonly grid: (string | null)[][];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.grid = Array.from({ length: height }, () => Array<string | null>(width).fill(null));
  }

  public set(x: number, y: number, color: string | null) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return;
    this.grid[iy][ix] = color;
  }

  public get(x: number, y: number): string | null {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return null;
    return this.grid[y][x];
  }

  public rect(x: number, y: number, w: number, h: number, color: string) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        this.set(x + dx, y + dy, color);
      }
    }
  }

  public hline(x1: number, x2: number, y: number, color: string) {
    const start = Math.min(x1, x2);
    const end = Math.max(x1, x2);
    for (let x = start; x <= end; x++) {
      this.set(x, y, color);
    }
  }

  public vline(x: number, y1: number, y2: number, color: string) {
    const start = Math.min(y1, y2);
    const end = Math.max(y1, y2);
    for (let y = start; y <= end; y++) {
      this.set(x, y, color);
    }
  }

  public ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          this.set(x, y, color);
        }
      }
    }
  }

  public applyOutline(outlineColor = '#14101c') {
    const copy = this.grid.map((row) => [...row]);
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (copy[y][x] !== null) continue;
        let touchesBody = false;
        for (const [dx, dy] of dirs) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height && copy[ny][nx] !== null) {
            touchesBody = true;
            break;
          }
        }
        if (touchesBody) {
          this.grid[y][x] = outlineColor;
        }
      }
    }
  }
}

interface HeroBuildOptions {
  breathe: number; // 0 or 1
  blink: boolean;
}

function drawHeroHead(
  s: PixelSurface,
  yOff: number,
  opts: {
    skin: string;
    skinShade: string;
    skinHi: string;
    hairDark: string;
    hairMid: string;
    hairHi: string;
    eyeColor: string;
    blink: boolean;
    longHair?: boolean;
    silverHair?: boolean;
  }
) {
  const { skin, skinShade, skinHi, hairDark, hairMid, hairHi, eyeColor, blink, longHair } = opts;

  // Back hair silhouette if long hair
  if (longHair) {
    s.rect(9, 7 + yOff, 14, 15, hairDark);
    s.rect(10, 8 + yOff, 12, 13, hairMid);
    s.vline(9, 10 + yOff, 21 + yOff, hairDark);
    s.vline(22, 10 + yOff, 21 + yOff, hairDark);
  }

  // Face oval (Octopath proportions: ~10px wide, ~11px tall)
  s.rect(11, 7 + yOff, 10, 10, skin);
  s.hline(12, 19, 17 + yOff, skinShade); // jaw shadow
  s.hline(12, 19, 7 + yOff, skinShade); // forehead shadow under bangs
  s.vline(11, 9 + yOff, 15 + yOff, skinShade); // left cheek shade
  s.vline(20, 9 + yOff, 15 + yOff, skinShade); // right cheek shade
  s.set(13, 14 + yOff, skinHi); // cheek highlight
  s.set(18, 14 + yOff, skinHi);

  // Ears
  s.rect(10, 12 + yOff, 1, 3, skinShade);
  s.rect(21, 12 + yOff, 1, 3, skinShade);

  // Eyes (2x2 expressive JRPG eyes)
  if (blink) {
    s.hline(12, 14, 13 + yOff, '#241a24');
    s.hline(17, 19, 13 + yOff, '#241a24');
  } else {
    // Left eye
    s.set(12, 12 + yOff, '#f8fafc');
    s.set(13, 12 + yOff, eyeColor);
    s.set(14, 12 + yOff, eyeColor);
    s.set(12, 13 + yOff, skinShade);
    s.set(13, 13 + yOff, '#14101c');
    s.set(14, 13 + yOff, eyeColor);
    // Right eye
    s.set(17, 12 + yOff, eyeColor);
    s.set(18, 12 + yOff, eyeColor);
    s.set(19, 12 + yOff, '#f8fafc');
    s.set(17, 13 + yOff, eyeColor);
    s.set(18, 13 + yOff, '#14101c');
    s.set(19, 13 + yOff, skinShade);
  }

  // Subtle nose/mouth shadow
  s.set(15, 14 + yOff, skinShade);
  s.hline(15, 16, 16 + yOff, skinShade);

  // Multi-shaded Hair Crown & Strands
  s.hline(12, 19, 4 + yOff, hairDark);
  s.hline(11, 20, 5 + yOff, hairMid);
  s.rect(10, 6 + yOff, 12, 3, hairMid);
  s.hline(12, 18, 5 + yOff, hairHi); // top specular strand
  s.set(13, 6 + yOff, hairHi);
  s.set(16, 6 + yOff, hairHi);
  s.set(18, 6 + yOff, hairHi);

  // Bangs & side locks
  s.rect(10, 8 + yOff, 2, 5, hairDark);
  s.rect(20, 8 + yOff, 2, 5, hairDark);
  s.vline(11, 8 + yOff, 11 + yOff, hairMid);
  s.vline(20, 8 + yOff, 11 + yOff, hairMid);

  // Textured bangs across forehead
  s.set(12, 8 + yOff, hairMid);
  s.set(12, 9 + yOff, hairDark);
  s.set(13, 8 + yOff, hairHi);
  s.set(14, 8 + yOff, hairMid);
  s.set(14, 9 + yOff, hairDark);
  s.set(15, 8 + yOff, hairMid);
  s.set(16, 8 + yOff, hairHi);
  s.set(16, 9 + yOff, hairDark);
  s.set(17, 8 + yOff, hairMid);
  s.set(18, 8 + yOff, hairMid);
  s.set(19, 9 + yOff, hairDark);
}

function buildHeroSurface(spriteId: SpriteId, { breathe, blink }: HeroBuildOptions): PixelSurface {
  const s = new PixelSurface(32, 48);
  const yOff = breathe;

  if (spriteId === 'tokyo_student') {
    // Grounded Boots & Trousers (rows 33..45, fixed to ground)
    // Left leg
    s.rect(11, 33, 4, 9, '#232b40');
    s.vline(11, 33, 41, '#181e2e'); // outer fold shadow
    s.vline(13, 34, 40, '#34405e'); // front crease highlight
    // Right leg
    s.rect(17, 33, 4, 9, '#232b40');
    s.vline(20, 33, 41, '#181e2e');
    s.vline(18, 34, 40, '#34405e');
    // Boots/Loafers
    s.rect(10, 42, 5, 3, '#472c1e');
    s.hline(10, 14, 42, '#69432f');
    s.hline(10, 14, 44, '#24160f');
    s.rect(17, 42, 5, 3, '#472c1e');
    s.hline(17, 21, 42, '#69432f');
    s.hline(17, 21, 44, '#24160f');

    // Neck
    s.rect(14, 17 + yOff, 4, 2, '#d6a57a');

    // Blazer Torso (rows 19..33)
    s.rect(10, 19 + yOff, 12, 14, '#1f2b47'); // navy blazer
    s.rect(11, 19 + yOff, 10, 12, '#28385c'); // midtone
    // Lapels & Collar
    s.rect(13, 19 + yOff, 6, 6, '#eef2f6'); // crisp white dress shirt
    s.hline(13, 18, 19 + yOff, '#cbd5e1');
    s.vline(15, 20 + yOff, 26 + yOff, '#b91c1c'); // crimson tie
    s.vline(16, 20 + yOff, 25 + yOff, '#dc2626');
    s.set(15, 27 + yOff, '#991b1b');
    // Blazer lapel folds & brass buttons
    s.vline(12, 20 + yOff, 25 + yOff, '#394f80');
    s.vline(19, 20 + yOff, 25 + yOff, '#394f80');
    s.set(15, 29 + yOff, '#d4af37');
    s.set(15, 31 + yOff, '#d4af37');
    s.hline(10, 21, 32 + yOff, '#151d30'); // jacket hem shadow

    // Left Arm + Hand
    s.rect(7, 20 + yOff, 3, 9, '#1f2b47');
    s.vline(8, 21 + yOff, 27 + yOff, '#2f426b');
    s.rect(7, 29 + yOff, 3, 3, '#f2cba6'); // hand

    // Right Arm + Leather School Satchel
    s.rect(22, 20 + yOff, 3, 9, '#1f2b47');
    s.vline(23, 21 + yOff, 27 + yOff, '#2f426b');
    s.rect(22, 29 + yOff, 3, 3, '#f2cba6');
    // Satchel strap diagonal
    s.set(19, 19 + yOff, '#8c552b');
    s.set(18, 21 + yOff, '#a6693a');
    s.set(17, 23 + yOff, '#8c552b');
    s.set(16, 25 + yOff, '#a6693a');
    s.set(15, 27 + yOff, '#8c552b');
    // Satchel bag at hip
    s.rect(20, 27 + yOff, 5, 7, '#6b3e1e');
    s.rect(21, 28 + yOff, 3, 5, '#8c552b');
    s.hline(20, 24, 30 + yOff, '#4a2912');
    s.set(22, 30 + yOff, '#d4af37'); // brass clasp

    drawHeroHead(s, yOff, {
      skin: '#f5cfa8',
      skinShade: '#d6a57a',
      skinHi: '#ffe4c7',
      hairDark: '#1b2030',
      hairMid: '#29324a',
      hairHi: '#425075',
      eyeColor: '#1e293b',
      blink,
    });
  } else if (spriteId === 'academy_girl') {
    // Legs + Knee Socks + Loafers
    s.rect(12, 36, 3, 4, '#f2caa4');
    s.rect(17, 36, 3, 4, '#f2caa4');
    s.rect(12, 40, 3, 2, '#f1f5f9'); // white socks
    s.rect(17, 40, 3, 2, '#f1f5f9');
    s.rect(11, 42, 4, 3, '#4a251c'); // brown loafers
    s.hline(11, 14, 42, '#6e3a2d');
    s.rect(17, 42, 4, 3, '#4a251c');
    s.hline(17, 20, 42, '#6e3a2d');

    // Pleated Navy Skirt (rows 30..36)
    s.rect(10, 30, 12, 6, '#1f2f54');
    s.vline(12, 31, 35, '#334d87');
    s.vline(15, 31, 35, '#334d87');
    s.vline(18, 31, 35, '#334d87');
    s.hline(10, 21, 35, '#15203b');

    // Neck
    s.rect(14, 17 + yOff, 4, 2, '#d9ab84');

    // Sailor Uniform Blouse (rows 19..30)
    s.rect(10, 19 + yOff, 12, 11, '#f1f5f9');
    s.vline(10, 20 + yOff, 29 + yOff, '#cbd5e1');
    s.vline(21, 20 + yOff, 29 + yOff, '#cbd5e1');
    // Navy sailor collar
    s.rect(11, 19 + yOff, 10, 4, '#1f335c');
    s.hline(12, 19, 22 + yOff, '#e2e8f0'); // white collar stripe
    // Crimson Chest Ribbon
    s.rect(14, 22 + yOff, 4, 2, '#dc2626');
    s.set(14, 24 + yOff, '#b91c1c');
    s.set(17, 24 + yOff, '#b91c1c');
    s.set(15, 22 + yOff, '#f87171');

    // Sleeves & Hands
    s.rect(7, 20 + yOff, 3, 8, '#e2e8f0');
    s.hline(7, 9, 27 + yOff, '#1f335c');
    s.rect(7, 28 + yOff, 3, 3, '#f7d5b5');
    s.rect(22, 20 + yOff, 3, 8, '#e2e8f0');
    s.hline(22, 24, 27 + yOff, '#1f335c');
    s.rect(22, 28 + yOff, 3, 3, '#f7d5b5');

    drawHeroHead(s, yOff, {
      skin: '#f7d5b5',
      skinShade: '#d9ab84',
      skinHi: '#ffe8d1',
      hairDark: '#4a2b1d',
      hairMid: '#6b402c',
      hairHi: '#965d42',
      eyeColor: '#3b2436',
      blink,
      longHair: true,
    });
  } else if (spriteId === 'arcane_scholar') {
    // Boots
    s.rect(11, 41, 4, 4, '#2b1c16');
    s.rect(17, 41, 4, 4, '#2b1c16');
    s.hline(11, 14, 41, '#4a3126');
    s.hline(17, 20, 41, '#4a3126');

    // Flowing Indigo Cloak & Gold Trim (rows 19..41)
    s.rect(9, 20 + yOff, 14, 21, '#2a2247');
    s.rect(11, 20 + yOff, 10, 20, '#3a3063');
    // Cloak folds
    s.vline(13, 24 + yOff, 40, '#221b3b');
    s.vline(18, 24 + yOff, 40, '#221b3b');
    s.vline(15, 22 + yOff, 40, '#4c3f80');
    // Gold embroidery along hem & collar
    s.hline(9, 22, 40, '#d4af37');
    s.hline(12, 19, 19 + yOff, '#d4af37');
    s.rect(14, 21 + yOff, 4, 2, '#f5d76e');

    // Arcane Wooden Staff (left side)
    s.vline(5, 11 + yOff, 43, '#5c3a21');
    s.vline(6, 11 + yOff, 43, '#7c5030');
    // Glowing Amber Orb on Staff
    s.ellipse(5.5, 9 + yOff, 2.5, 2.5, '#f59e0b');
    s.set(5, 8 + yOff, '#fef08a');
    s.set(6, 9 + yOff, '#fde047');

    // Right arm holding grimoire
    s.rect(22, 22 + yOff, 3, 7, '#2a2247');
    s.rect(22, 29 + yOff, 3, 2, '#f2cba6');
    // Hooded Head
    drawHeroHead(s, yOff, {
      skin: '#f2cba6',
      skinShade: '#cfa078',
      skinHi: '#ffe3c4',
      hairDark: '#1c1830',
      hairMid: '#2d264a',
      hairHi: '#4a3f75',
      eyeColor: '#2563eb',
      blink,
    });
    // Outer Hood arch
    s.hline(11, 20, 3 + yOff, '#2a2247');
    s.hline(10, 21, 4 + yOff, '#3a3063');
    s.vline(9, 5 + yOff, 16 + yOff, '#2a2247');
    s.vline(22, 5 + yOff, 16 + yOff, '#2a2247');
    s.hline(10, 21, 5 + yOff, '#d4af37');
  } else if (spriteId === 'tower_vanguard') {
    // Steel Greaves & Boots
    s.rect(11, 33, 4, 12, '#475569');
    s.vline(12, 34, 43, '#94a3b8');
    s.rect(17, 33, 4, 12, '#475569');
    s.vline(18, 34, 43, '#94a3b8');
    s.hline(11, 14, 44, '#1e293b');
    s.hline(17, 20, 44, '#1e293b');

    // Crimson Cape behind shoulders
    s.rect(7, 20 + yOff, 18, 17, '#881337');
    s.rect(8, 22 + yOff, 16, 14, '#be123c');

    // Silver Breastplate & Pauldrons
    s.rect(10, 19 + yOff, 12, 13, '#64748b');
    s.rect(11, 20 + yOff, 10, 10, '#94a3b8');
    s.rect(13, 21 + yOff, 6, 6, '#cbd5e1'); // chest plate gleam
    s.hline(10, 21, 30 + yOff, '#d4af37'); // gold belt
    s.rect(15, 29 + yOff, 2, 3, '#f5d76e'); // belt buckle
    // Shoulder Pauldrons
    s.rect(7, 19 + yOff, 4, 5, '#94a3b8');
    s.hline(7, 10, 19 + yOff, '#e2e8f0');
    s.rect(21, 19 + yOff, 4, 5, '#94a3b8');
    s.hline(21, 24, 19 + yOff, '#e2e8f0');

    // Broadsword held at right
    s.rect(24, 25 + yOff, 2, 4, '#d4af37'); // crossguard
    s.rect(25, 11 + yOff, 2, 14, '#cbd5e1'); // steel blade
    s.vline(25, 11 + yOff, 24 + yOff, '#f8fafc'); // blade edge

    drawHeroHead(s, yOff, {
      skin: '#f2caa4',
      skinShade: '#cfa078',
      skinHi: '#ffe2c4',
      hairDark: '#334155',
      hairMid: '#475569',
      hairHi: '#94a3b8',
      eyeColor: '#0f172a',
      blink,
    });
    // Knight Helm Crest & Crimson Plume
    s.rect(10, 5 + yOff, 12, 5, '#94a3b8');
    s.hline(11, 20, 5 + yOff, '#e2e8f0');
    s.rect(14, 1 + yOff, 4, 4, '#dc2626');
    s.set(15, 2 + yOff, '#fb7185');
  } else if (spriteId === 'azure_slime') {
    // Stacked Azure Slime Adventurer with Crimson Hero Scarf
    // Base slime body
    s.ellipse(16, 36, 9, 8, '#1d4ed8');
    s.ellipse(16, 35, 8, 7, '#2563eb');
    s.ellipse(14, 33, 4, 3, '#60a5fa');
    s.set(12, 31, '#dbeafe');
    // Upper slime knight head
    s.ellipse(16, 21 + yOff, 8, 7, '#1d4ed8');
    s.ellipse(16, 20 + yOff, 7, 6, '#3b82f6');
    s.ellipse(13, 17 + yOff, 3, 2, '#93c5fd');
    s.set(12, 16 + yOff, '#eff6ff');
    // Crimson adventurer scarf
    s.rect(9, 25 + yOff, 14, 3, '#be123c');
    s.hline(10, 21, 26 + yOff, '#f43f5e');
    s.rect(20, 27 + yOff, 3, 6, '#be123c');
    // Expressive eyes
    if (blink) {
      s.hline(12, 14, 21 + yOff, '#0f172a');
      s.hline(18, 20, 21 + yOff, '#0f172a');
    } else {
      s.rect(12, 19 + yOff, 2, 3, '#0f172a');
      s.set(12, 19 + yOff, '#ffffff');
      s.rect(18, 19 + yOff, 2, 3, '#0f172a');
      s.set(18, 19 + yOff, '#ffffff');
    }
  } else if (spriteId === 'king_slime') {
    // Royal Sapphire Slime Body
    s.ellipse(16, 33, 11, 11, '#1e40af');
    s.ellipse(16, 31, 10, 9, '#2563eb');
    s.ellipse(13, 27, 4, 3, '#60a5fa');
    s.set(11, 25, '#dbeafe');
    // Ornate Gold Crown
    s.rect(10, 16 + yOff, 12, 5, '#ca8a04');
    s.rect(11, 17 + yOff, 10, 3, '#eab308');
    s.rect(10, 13 + yOff, 2, 3, '#facc15');
    s.rect(15, 12 + yOff, 2, 4, '#facc15');
    s.rect(20, 13 + yOff, 2, 3, '#facc15');
    s.rect(15, 17 + yOff, 2, 2, '#e11d48'); // ruby gem
    // Eyes
    if (blink) {
      s.hline(11, 13, 28 + yOff, '#0f172a');
      s.hline(19, 21, 28 + yOff, '#0f172a');
    } else {
      s.rect(11, 26 + yOff, 2, 3, '#0f172a');
      s.set(11, 26 + yOff, '#ffffff');
      s.rect(19, 26 + yOff, 2, 3, '#0f172a');
      s.set(19, 26 + yOff, '#ffffff');
    }
  } else if (spriteId === 'sage_of_kana') {
    // Sandals & Tabi
    s.rect(11, 41, 4, 4, '#f8fafc');
    s.rect(17, 41, 4, 4, '#f8fafc');
    s.hline(11, 14, 44, '#5c3a21');
    s.hline(17, 20, 44, '#5c3a21');

    // Mystic White & Gold Hakama/Kimono
    s.rect(10, 19 + yOff, 12, 22, '#e2e8f0');
    s.rect(11, 20 + yOff, 10, 20, '#f8fafc');
    s.rect(10, 29 + yOff, 12, 4, '#581c87'); // plum obi sash
    s.hline(10, 21, 30 + yOff, '#d4af37');
    s.hline(10, 21, 40, '#d4af37');
    // Wide kimono sleeves
    s.rect(6, 20 + yOff, 4, 11, '#e2e8f0');
    s.rect(22, 20 + yOff, 4, 11, '#e2e8f0');
    // Floating Golden Kana Talisman
    s.rect(4, 13 + yOff, 3, 5, '#fef08a');
    s.set(5, 15 + yOff, '#b45309');

    drawHeroHead(s, yOff, {
      skin: '#f5cfa8',
      skinShade: '#cfa078',
      skinHi: '#ffe6cb',
      hairDark: '#94a3b8',
      hairMid: '#cbd5e1',
      hairHi: '#f8fafc',
      eyeColor: '#4c1d95',
      blink,
      longHair: true,
    });
  } else {
    // astral_blade
    s.rect(11, 33, 4, 12, '#1e1b2e');
    s.vline(12, 34, 43, '#4c1d95');
    s.rect(17, 33, 4, 12, '#1e1b2e');
    s.vline(18, 34, 43, '#4c1d95');

    // Starlit Obsidian Mantle
    s.rect(8, 20 + yOff, 16, 16, '#2e1065');
    s.rect(10, 20 + yOff, 12, 13, '#3b0764');
    s.hline(10, 21, 29 + yOff, '#d4af37');
    s.set(12, 24 + yOff, '#7dd3fc');
    s.set(18, 26 + yOff, '#fde047');

    // Astral Katana
    s.vline(25, 10 + yOff, 27 + yOff, '#38bdf8');
    s.vline(26, 10 + yOff, 25 + yOff, '#e0f2fe');
    s.hline(24, 27, 27 + yOff, '#d4af37');

    drawHeroHead(s, yOff, {
      skin: '#e2e8f0',
      skinShade: '#94a3b8',
      skinHi: '#f8fafc',
      hairDark: '#1e1b4b',
      hairMid: '#312e81',
      hairHi: '#6366f1',
      eyeColor: '#38bdf8',
      blink,
    });
  }

  s.applyOutline('#14101c');
  return s;
}

function buildMonsterSurface(monsterId: MonsterId, bounce: number): PixelSurface {
  const s = new PixelSurface(36, 36);
  const yOff = bounce;

  if (monsterId === 'forest_slime') {
    s.ellipse(18, 24, 12, 9, '#15803d');
    s.ellipse(18, 22 + yOff, 11, 8, '#22c55e');
    s.ellipse(15, 18 + yOff, 5, 3, '#86efac');
    s.set(13, 16 + yOff, '#dcfce7');
    s.set(14, 16 + yOff, '#dcfce7');
    // Leaf sprout on top
    s.vline(18, 10 + yOff, 14 + yOff, '#166534');
    s.ellipse(21, 10 + yOff, 3, 1.5, '#4ade80');
    s.ellipse(15, 11 + yOff, 2, 1, '#22c55e');
    // Expressive eyes
    s.rect(13, 21 + yOff, 2, 3, '#0f172a');
    s.set(13, 21 + yOff, '#ffffff');
    s.rect(21, 21 + yOff, 2, 3, '#0f172a');
    s.set(21, 21 + yOff, '#ffffff');
  } else if (monsterId === 'moss_slime') {
    s.ellipse(18, 24, 13, 9, '#115e59');
    s.ellipse(18, 22 + yOff, 12, 8, '#0d9488');
    s.ellipse(14, 18 + yOff, 5, 3, '#5eead4');
    // Moss patches & pebble specks
    s.ellipse(18, 14 + yOff, 6, 2, '#65a30d');
    s.hline(15, 20, 13 + yOff, '#a3e635');
    s.rect(10, 26, 2, 2, '#78716c');
    s.rect(24, 25, 2, 2, '#57534e');
    // Glowing amber eyes
    s.rect(13, 20 + yOff, 3, 3, '#f59e0b');
    s.set(14, 21 + yOff, '#fef08a');
    s.rect(21, 20 + yOff, 3, 3, '#f59e0b');
    s.set(22, 21 + yOff, '#fef08a');
  } else if (monsterId === 'shadow_imp') {
    // Wings
    s.ellipse(8, 17 + yOff, 5, 4, '#3b0764');
    s.ellipse(28, 17 + yOff, 5, 4, '#3b0764');
    s.hline(5, 9, 15 + yOff, '#6b21a8');
    s.hline(27, 31, 15 + yOff, '#6b21a8');
    // Imp torso & legs
    s.rect(14, 19 + yOff, 8, 9, '#4c1d95');
    s.rect(15, 20 + yOff, 6, 6, '#7c3aed');
    s.rect(13, 28, 3, 5, '#4c1d95');
    s.rect(20, 28, 3, 5, '#4c1d95');
    // Head & Golden Horns
    s.ellipse(18, 14 + yOff, 6, 5, '#5b21b6');
    s.rect(12, 6 + yOff, 2, 4, '#f59e0b');
    s.set(11, 5 + yOff, '#fef08a');
    s.rect(22, 6 + yOff, 2, 4, '#f59e0b');
    s.set(23, 5 + yOff, '#fef08a');
    // Glowing eyes & grin
    s.rect(14, 13 + yOff, 2, 2, '#fef08a');
    s.rect(20, 13 + yOff, 2, 2, '#fef08a');
    s.hline(16, 19, 16 + yOff, '#fda4af');
  } else if (monsterId === 'rune_golem') {
    // Massive stone legs & torso
    s.rect(11, 26, 5, 8, '#334155');
    s.rect(20, 26, 5, 8, '#334155');
    s.rect(9, 13 + yOff, 18, 14, '#475569');
    s.rect(11, 14 + yOff, 14, 11, '#64748b');
    // Heavy stone arms
    s.rect(4, 14 + yOff, 5, 13, '#475569');
    s.rect(27, 14 + yOff, 5, 13, '#475569');
    // Moss on shoulders
    s.hline(9, 13, 13 + yOff, '#65a30d');
    s.hline(23, 26, 13 + yOff, '#65a30d');
    // Stone head
    s.rect(13, 6 + yOff, 10, 7, '#64748b');
    s.hline(14, 21, 6 + yOff, '#94a3b8');
    // Glowing cyan rune eyes & chest rune
    s.hline(15, 16, 9 + yOff, '#22d3ee');
    s.hline(19, 20, 9 + yOff, '#22d3ee');
    s.rect(16, 17 + yOff, 4, 5, '#0891b2');
    s.set(17, 18 + yOff, '#cffafe');
    s.set(18, 20 + yOff, '#22d3ee');
  } else {
    // king_slime Boss
    s.ellipse(18, 24, 14, 10, '#1e3a8a');
    s.ellipse(18, 22 + yOff, 13, 9, '#2563eb');
    s.ellipse(13, 17 + yOff, 5, 3, '#60a5fa');
    s.set(11, 15 + yOff, '#dbeafe');
    // Grand Golden Crown
    s.rect(10, 8 + yOff, 16, 6, '#ca8a04');
    s.rect(11, 9 + yOff, 14, 4, '#eab308');
    s.rect(10, 4 + yOff, 3, 4, '#facc15');
    s.rect(16, 3 + yOff, 4, 5, '#facc15');
    s.rect(23, 4 + yOff, 3, 4, '#facc15');
    s.rect(17, 9 + yOff, 2, 3, '#e11d48');
    // Fierce eyes & royal grin
    s.rect(12, 19 + yOff, 3, 4, '#0f172a');
    s.set(12, 19 + yOff, '#ffffff');
    s.rect(21, 19 + yOff, 3, 4, '#0f172a');
    s.set(21, 19 + yOff, '#ffffff');
    s.hline(15, 20, 25 + yOff, '#0f172a');
  }

  s.applyOutline('#14101c');
  return s;
}

function PixelCanvas({
  surface,
  locked = false,
  hitFlash = false,
  className = '',
}: {
  surface: PixelSurface;
  locked?: boolean;
  hitFlash?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, surface.width, surface.height);
    for (let y = 0; y < surface.height; y++) {
      for (let x = 0; x < surface.width; x++) {
        const color = surface.grid[y][x];
        if (!color) continue;
        if (locked) {
          ctx.fillStyle = '#12101a';
        } else if (hitFlash && color !== '#14101c') {
          ctx.fillStyle = '#f87171';
        } else {
          ctx.fillStyle = color;
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, [surface, locked, hitFlash]);

  return (
    <canvas
      ref={canvasRef}
      width={surface.width}
      height={surface.height}
      className={`pixelated w-full h-full block ${className}`}
      aria-hidden="true"
    />
  );
}

export function HeroSprite({
  spriteId,
  size = 96,
  pose = 'idle',
  locked = false,
  animate = true,
  className = '',
  fillContainer = false,
}: {
  spriteId: SpriteId;
  size?: number;
  pose?: 'idle' | 'battle' | 'lunge';
  locked?: boolean;
  animate?: boolean;
  className?: string;
  fillContainer?: boolean;
}) {
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (!animate || locked) return;
    const breatheTimer = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 620);

    const blinkTimer = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 140);
    }, 3400);

    return () => {
      clearInterval(breatheTimer);
      clearInterval(blinkTimer);
    };
  }, [animate, locked]);

  const surface = buildHeroSurface(spriteId, {
    breathe: animate && !locked ? frame : 0,
    blink: !locked && blink,
  });

  const poseTransform =
    pose === 'lunge'
      ? 'translate-x-10 -translate-y-4 scale-110'
      : pose === 'battle'
      ? 'scale-x-[-1]'
      : '';

  const styleObj = fillContainer
    ? undefined
    : { width: size, height: Math.round(size * (48 / 32)) };

  return (
    <div
      style={styleObj}
      className={`relative inline-flex items-end justify-center transition-transform duration-150 ${poseTransform} ${className}`}
    >
      {/* Soft dark ground shadow ellipse directly beneath boots */}
      <div
        className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-[68%] h-2.5 rounded-full bg-black/65 blur-[1.5px]"
        aria-hidden="true"
      />
      <PixelCanvas
        surface={surface}
        locked={locked}
        className={`relative z-10 drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)] ${
          locked ? 'opacity-80' : ''
        }`}
      />
    </div>
  );
}

export function HeroPortrait({
  spriteId,
  size = 38,
}: {
  spriteId: SpriteId;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const surface = buildHeroSurface(spriteId, { breathe: 0, blink: false });
    ctx.clearRect(0, 0, 24, 24);
    // Crop centered around head/shoulders (x: 4..28, y: 2..26)
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const color = surface.get(x + 4, y + 2);
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, [spriteId]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={24}
      style={{ width: size, height: size }}
      className="pixelated block"
      aria-hidden="true"
    />
  );
}

export function MonsterSprite({
  monsterId,
  size = 104,
  hit = false,
  fillContainer = false,
  className = '',
}: {
  monsterId: MonsterId;
  size?: number;
  hit?: boolean;
  fillContainer?: boolean;
  className?: string;
}) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 520);
    return () => clearInterval(t);
  }, []);

  const surface = buildMonsterSurface(monsterId, frame);

  return (
    <div
      style={fillContainer ? undefined : { width: size, height: size }}
      className={`relative inline-flex items-end justify-center transition-transform duration-150 ${
        hit ? '-translate-y-2 translate-x-1 scale-95' : ''
      } ${className}`}
    >
      <div
        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[74%] h-3 rounded-full bg-black/70 blur-[2px]"
        aria-hidden="true"
      />
      <PixelCanvas
        surface={surface}
        hitFlash={hit}
        className="relative z-10 drop-shadow-[0_6px_8px_rgba(0,0,0,0.75)]"
      />
    </div>
  );
}

function buildGoblinSurface(
  role: GoblinRole,
  paletteId: GoblinPaletteId,
  bounce: number
): PixelSurface {
  const pal = GOBLIN_PALETTES[paletteId];
  const yOff = bounce;

  if (role === 'guardian') {
    const s = new PixelSurface(42, 42);
    // Billowing cape behind armor
    s.rect(10, 17 + yOff, 22, 18, pal.armorDark);
    s.rect(8, 22 + yOff, 4, 13, pal.armorDark);
    s.rect(30, 22 + yOff, 4, 13, pal.armorDark);

    // Armored boots & greaves
    s.rect(13, 33, 6, 7, '#1e293b');
    s.rect(23, 33, 6, 7, '#1e293b');
    s.hline(14, 17, 34, pal.armorHi);
    s.hline(24, 27, 34, pal.armorHi);

    // Heavy armored torso & belt
    s.rect(12, 18 + yOff, 18, 15, pal.armorDark);
    s.rect(14, 19 + yOff, 14, 11, pal.armorMid);
    s.hline(14, 27, 29 + yOff, '#eab308');
    s.rect(19, 28 + yOff, 4, 3, '#fde047');
    // Glowing chest emblem
    s.rect(19, 22 + yOff, 4, 4, pal.accent);
    s.set(20, 23 + yOff, '#ffffff');

    // Spiked shoulder pauldrons
    s.ellipse(11, 19 + yOff, 4, 3, pal.armorMid);
    s.hline(9, 13, 17 + yOff, pal.armorHi);
    s.ellipse(31, 19 + yOff, 4, 3, pal.armorMid);
    s.hline(29, 33, 17 + yOff, pal.armorHi);

    // Pointed goblin ears sticking out beneath war helm
    s.hline(6, 11, 13 + yOff, pal.skinDark);
    s.hline(8, 12, 14 + yOff, pal.skinMid);
    s.hline(31, 36, 13 + yOff, pal.skinDark);
    s.hline(30, 34, 14 + yOff, pal.skinMid);

    // Head + fierce eyes + tusks
    s.ellipse(21, 14 + yOff, 7, 5, pal.skinMid);
    s.rect(16, 12 + yOff, 10, 4, pal.skinDark);
    s.hline(16, 18, 13 + yOff, pal.eye);
    s.hline(24, 26, 13 + yOff, pal.eye);
    s.set(17, 16 + yOff, '#fef3c7');
    s.set(25, 16 + yOff, '#fef3c7');
    s.hline(18, 24, 17 + yOff, pal.skinDark);

    // Horned Guardian Crown / Helmet
    s.rect(14, 7 + yOff, 14, 5, pal.armorMid);
    s.hline(15, 26, 8 + yOff, pal.armorHi);
    s.rect(19, 4 + yOff, 4, 4, '#eab308');
    s.set(20, 3 + yOff, '#fef08a');
    // Curved ivory horns
    s.rect(11, 5 + yOff, 3, 4, '#e7e5e4');
    s.set(10, 3 + yOff, '#fef9c3');
    s.rect(28, 5 + yOff, 3, 4, '#e7e5e4');
    s.set(31, 3 + yOff, '#fef9c3');

    // Left Arm: Heavy Tower Shield
    s.rect(4, 19 + yOff, 8, 13, pal.armorDark);
    s.rect(5, 20 + yOff, 6, 11, pal.armorMid);
    s.hline(5, 10, 20 + yOff, pal.armorHi);
    s.rect(7, 23 + yOff, 2, 4, pal.accent);

    // Right Arm: Massive Halberd
    s.vline(36, 5 + yOff, 34 + yOff, '#78350f');
    s.rect(34, 6 + yOff, 5, 8, '#94a3b8');
    s.rect(37, 7 + yOff, 3, 5, '#e2e8f0');
    s.set(36, 4 + yOff, '#f8fafc');
    s.rect(32, 22 + yOff, 4, 3, pal.skinMid);

    s.applyOutline('#14101c');
    return s;
  }

  // Regular 38x38 Goblin (Scout / Spear / Archer / Shaman)
  const s = new PixelSurface(38, 38);

  // Boots & nimble legs
  s.rect(13, 28, 4, 7, '#44403c');
  s.rect(21, 28, 4, 7, '#44403c');
  s.rect(14, 26, 3, 3, pal.skinDark);
  s.rect(21, 26, 3, 3, pal.skinDark);

  // Ragged tunic & belt
  s.rect(13, 18 + yOff, 12, 9, pal.armorDark);
  s.rect(14, 19 + yOff, 10, 6, pal.armorMid);
  s.hline(13, 24, 24 + yOff, '#78350f');
  s.set(18, 24 + yOff, '#eab308');
  s.set(19, 24 + yOff, '#eab308');

  // Goblin arms
  s.rect(9, 19 + yOff, 4, 6, pal.skinDark);
  s.rect(25, 19 + yOff, 4, 6, pal.skinMid);

  // Pointed Goblin Ears
  s.hline(6, 12, 12 + yOff, pal.skinDark);
  s.hline(8, 12, 13 + yOff, pal.skinMid);
  s.hline(26, 32, 12 + yOff, pal.skinDark);
  s.hline(26, 30, 13 + yOff, pal.skinMid);

  // Goblin Head
  s.ellipse(19, 13 + yOff, 6, 5, pal.skinMid);
  s.ellipse(19, 11 + yOff, 5, 2, pal.skinHi);
  // Fierce eyes & toothy grin
  s.rect(15, 12 + yOff, 2, 2, pal.eye);
  s.rect(21, 12 + yOff, 2, 2, pal.eye);
  s.hline(17, 21, 16 + yOff, '#1e1b24');
  s.set(17, 15 + yOff, '#fef9c3');
  s.set(21, 15 + yOff, '#fef9c3');

  if (role === 'scout') {
    // Leather headband & jagged spiked club
    s.hline(14, 24, 9 + yOff, pal.armorHi);
    s.rect(28, 12 + yOff, 4, 10, '#78350f');
    s.rect(27, 10 + yOff, 6, 4, '#57534e');
    s.set(27, 11 + yOff, '#e2e8f0');
    s.set(32, 13 + yOff, '#e2e8f0');
  } else if (role === 'spear') {
    // Iron shoulder pad + tall spear
    s.rect(11, 17 + yOff, 4, 3, '#64748b');
    s.vline(30, 6 + yOff, 32 + yOff, '#78350f');
    s.rect(29, 4 + yOff, 3, 5, '#cbd5e1');
    s.set(30, 3 + yOff, '#f8fafc');
  } else if (role === 'archer') {
    // Hooded cowl + curved bow & arrow
    s.rect(13, 7 + yOff, 12, 4, pal.armorDark);
    s.hline(14, 23, 8 + yOff, pal.armorMid);
    s.vline(6, 12 + yOff, 26 + yOff, '#78350f');
    s.set(7, 11 + yOff, '#92400e');
    s.set(7, 27 + yOff, '#92400e');
    s.hline(5, 13, 19 + yOff, '#cbd5e1');
    s.set(4, 19 + yOff, pal.accent);
  } else {
    // Shaman headdress + rune staff with glowing orb
    s.rect(14, 6 + yOff, 10, 3, pal.armorMid);
    s.set(16, 4 + yOff, pal.accent);
    s.set(19, 3 + yOff, '#fef08a');
    s.set(22, 4 + yOff, pal.accent);
    s.vline(30, 10 + yOff, 32 + yOff, '#5c3a21');
    s.ellipse(30, 8 + yOff, 3, 3, pal.accent);
    s.set(29, 7 + yOff, '#ffffff');
  }

  s.applyOutline('#14101c');
  return s;
}

export function GoblinSprite({
  role,
  paletteId,
  size = 104,
  hit = false,
  fillContainer = false,
  className = '',
}: {
  role: GoblinRole;
  paletteId: GoblinPaletteId;
  size?: number;
  hit?: boolean;
  fillContainer?: boolean;
  className?: string;
}) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 520);
    return () => clearInterval(t);
  }, []);

  const surface = buildGoblinSurface(role, paletteId, frame);

  return (
    <div
      style={fillContainer ? undefined : { width: size, height: size }}
      className={`relative inline-flex items-end justify-center transition-transform duration-150 ${
        hit ? '-translate-y-2 translate-x-1 scale-95' : ''
      } ${className}`}
    >
      <div
        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[74%] h-3 rounded-full bg-black/70 blur-[2px]"
        aria-hidden="true"
      />
      <PixelCanvas
        surface={surface}
        hitFlash={hit}
        className="relative z-10 drop-shadow-[0_6px_8px_rgba(0,0,0,0.75)]"
      />
    </div>
  );
}

export type GolemVariant = 'granite' | 'copper' | 'cobalt' | 'magma' | 'colossus';

function buildGolemSurface(variant: GolemVariant, bounce: number): PixelSurface {
  const yOff = bounce;

  if (variant === 'colossus') {
    const s = new PixelSurface(44, 44);

    // Massive Stone & Gold Legs
    s.rect(12, 33, 7, 9, '#334155');
    s.rect(25, 33, 7, 9, '#334155');
    s.hline(13, 17, 34, '#f59e0b');
    s.hline(26, 30, 34, '#f59e0b');

    // Towering Armored Torso
    s.rect(10, 15 + yOff, 24, 18, '#475569');
    s.rect(12, 16 + yOff, 20, 15, '#64748b');
    // Royal Gold Chest Trim & Belt
    s.hline(11, 32, 16 + yOff, '#eab308');
    s.hline(11, 32, 30 + yOff, '#ca8a04');
    s.rect(20, 29 + yOff, 4, 3, '#fde047');

    // Glowing Arcane Core in Chest
    s.ellipse(22, 23 + yOff, 4, 4, '#0284c7');
    s.ellipse(22, 23 + yOff, 2.5, 2.5, '#38bdf8');
    s.set(21, 22 + yOff, '#ffffff');

    // Heavy Runic Shoulder Pauldrons
    s.rect(4, 14 + yOff, 7, 8, '#475569');
    s.hline(4, 10, 14 + yOff, '#fbbf24');
    s.rect(33, 14 + yOff, 7, 8, '#475569');
    s.hline(33, 39, 14 + yOff, '#fbbf24');

    // Massive Stone Fists / Arms
    s.rect(3, 22 + yOff, 6, 13, '#334155');
    s.rect(4, 23 + yOff, 4, 10, '#64748b');
    s.hline(4, 7, 32 + yOff, '#f59e0b');

    s.rect(35, 22 + yOff, 6, 13, '#334155');
    s.rect(36, 23 + yOff, 4, 10, '#64748b');
    s.hline(36, 39, 32 + yOff, '#f59e0b');

    // Crowned Monolith Head
    s.rect(15, 6 + yOff, 14, 9, '#475569');
    s.rect(16, 7 + yOff, 12, 7, '#94a3b8');
    // Gold Crest Horns
    s.rect(14, 4 + yOff, 3, 3, '#eab308');
    s.rect(21, 3 + yOff, 2, 4, '#fde047');
    s.rect(27, 4 + yOff, 3, 3, '#eab308');
    // Glowing Visor Eyes
    s.hline(17, 20, 10 + yOff, '#38bdf8');
    s.hline(24, 27, 10 + yOff, '#38bdf8');
    s.set(18, 10 + yOff, '#ffffff');
    s.set(25, 10 + yOff, '#ffffff');

    s.applyOutline('#14101c');
    return s;
  }

  // Pebble Golem (Stages 1–4) with 4 distinct elemental palettes
  const palettes: Record<
    Exclude<GolemVariant, 'colossus'>,
    {
      bodyDark: string;
      bodyMid: string;
      bodyHi: string;
      coreOuter: string;
      coreInner: string;
      accent: string;
    }
  > = {
    granite: {
      bodyDark: '#334155',
      bodyMid: '#64748b',
      bodyHi: '#94a3b8',
      coreOuter: '#0284c7',
      coreInner: '#7dd3fc',
      accent: '#65a30d', // mossy pebble top
    },
    copper: {
      bodyDark: '#78350f',
      bodyMid: '#b45309',
      bodyHi: '#f59e0b',
      coreOuter: '#059669',
      coreInner: '#6ee7b7',
      accent: '#34d399', // oxidized copper shard
    },
    cobalt: {
      bodyDark: '#1e3a8a',
      bodyMid: '#2563eb',
      bodyHi: '#60a5fa',
      coreOuter: '#0891b2',
      coreInner: '#cffafe',
      accent: '#38bdf8', // glowing sapphire rune
    },
    magma: {
      bodyDark: '#1c1917',
      bodyMid: '#44403c',
      bodyHi: '#78716c',
      coreOuter: '#dc2626',
      coreInner: '#fde047',
      accent: '#f97316', // molten magma cracks
    },
  };

  const pal = palettes[variant];
  const s = new PixelSurface(36, 36);

  // Stubby Pebble Feet
  s.rect(11, 28, 5, 6, pal.bodyDark);
  s.rect(20, 28, 5, 6, pal.bodyDark);

  // Round Boulder Body
  s.ellipse(18, 20 + yOff, 10, 9, pal.bodyDark);
  s.ellipse(18, 19 + yOff, 9, 8, pal.bodyMid);
  s.ellipse(15, 14 + yOff, 4, 2, pal.bodyHi);

  // Elemental Ridge / Cracks on Top
  s.hline(14, 22, 11 + yOff, pal.accent);
  s.set(12, 18 + yOff, pal.accent);
  s.set(24, 19 + yOff, pal.accent);

  // Pebble Arms
  s.rect(5, 17 + yOff, 4, 9, pal.bodyDark);
  s.rect(6, 18 + yOff, 2, 7, pal.bodyMid);
  s.rect(27, 17 + yOff, 4, 9, pal.bodyDark);
  s.rect(28, 18 + yOff, 2, 7, pal.bodyMid);

  // Glowing Golem Eyes
  s.hline(13, 15, 16 + yOff, pal.coreInner);
  s.hline(21, 23, 16 + yOff, pal.coreInner);

  // Central Elemental Pebble Core
  s.rect(16, 20 + yOff, 4, 4, pal.coreOuter);
  s.rect(17, 21 + yOff, 2, 2, pal.coreInner);

  s.applyOutline('#14101c');
  return s;
}

export function GolemSprite({
  variant = 'granite',
  size = 104,
  hit = false,
  locked = false,
  fillContainer = false,
  className = '',
}: {
  variant?: GolemVariant;
  size?: number;
  hit?: boolean;
  locked?: boolean;
  fillContainer?: boolean;
  className?: string;
}) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (locked) return;
    const t = window.setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 560);
    return () => clearInterval(t);
  }, [locked]);

  const surface = buildGolemSurface(variant, locked ? 0 : frame);

  return (
    <div
      style={fillContainer ? undefined : { width: size, height: size }}
      className={`relative inline-flex items-end justify-center transition-transform duration-150 ${
        hit ? '-translate-y-2 translate-x-1 scale-95' : ''
      } ${className}`}
    >
      <div
        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-[74%] h-3 rounded-full bg-black/70 blur-[2px]"
        aria-hidden="true"
      />
      <PixelCanvas
        surface={surface}
        locked={locked}
        hitFlash={hit}
        className={`relative z-10 drop-shadow-[0_6px_8px_rgba(0,0,0,0.75)] ${
          locked ? 'opacity-75' : ''
        }`}
      />
    </div>
  );
}

export function PixelCampfire({ size = 56 }: { size?: number }) {
  const [flameFrame, setFlameFrame] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setFlameFrame((f) => (f + 1) % 3);
    }, 180);
    return () => clearInterval(t);
  }, []);

  const frames = [
    [
      '......OO......',
      '.....ORRO.....',
      '....ORYYRO....',
      '...ORYWWYRO...',
      '..ORRYWWYRRO..',
      '..ORYYYYYYRO..',
      '...ORRRRRRO...',
      '.OOBBBBBBBOO..',
      'OBBKKKKKKKKBBO',
    ],
    [
      '.....OO.......',
      '....ORRO......',
      '....ORYRO..O..',
      '...ORYWYRO.RO.',
      '..ORYWWWYRYO..',
      '..ORYYYYYYRO..',
      '...ORRRRRRO...',
      '.OOBBBBBBBOO..',
      'OBBKKKKKKKKBBO',
    ],
    [
      '.......OO.....',
      '......ORRO....',
      '..O..ORYRO....',
      '.OR.ORYWYRO...',
      '..ORYWWWWYRO..',
      '..ORYYYYYYRO..',
      '...ORRRRRRO...',
      '.OOBBBBBBBOO..',
      'OBBKKKKKKKKBBO',
    ],
  ];

  const palette: Record<string, string> = {
    O: '#1a1014',
    R: '#ea580c',
    Y: '#facc15',
    W: '#fef9c3',
    B: '#5c3a21',
    K: '#44403c',
  };

  return (
    <div
      style={{ width: size, height: Math.round(size * (9 / 14)) }}
      className="relative inline-flex items-center justify-center"
    >
      <div
        className="absolute -inset-6 rounded-full bg-amber-500/30 blur-xl animate-campfire-glow pointer-events-none"
        aria-hidden="true"
      />
      <span
        className="absolute -top-2 left-3 w-1 h-1 bg-amber-300 rounded-none animate-ember pointer-events-none"
        style={{ '--duration': '1.6s', '--delay': '0s' } as React.CSSProperties}
      />
      <span
        className="absolute -top-3 right-3 w-1 h-1 bg-orange-400 rounded-none animate-ember pointer-events-none"
        style={{ '--duration': '2.1s', '--delay': '0.6s' } as React.CSSProperties}
      />
      <span
        className="absolute -top-1 left-1/2 w-1 h-1 bg-yellow-200 rounded-none animate-ember pointer-events-none"
        style={{ '--duration': '1.4s', '--delay': '1.1s' } as React.CSSProperties}
      />
      <svg
        viewBox="0 0 14 9"
        shapeRendering="crispEdges"
        className="pixelated relative z-10 w-full h-full"
        aria-hidden="true"
      >
        {frames[flameFrame].map((r, y) =>
          r.split('').map((ch, x) =>
            ch === '.' ? null : (
              <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[ch]} />
            )
          )
        )}
      </svg>
    </div>
  );
}

export function PixelWisp({ size = 44 }: { size?: number }) {
  const rows = [
    '....OOOO....',
    '...OCCCCO...',
    '..OCWWWWCO..',
    '.OCWWEEWWCO.',
    '.OCWWWWWWCO.',
    '..OCWWWWCO..',
    '...OCCCCO...',
    '....OCCO....',
    '.....OO.....',
  ];
  const palette: Record<string, string> = {
    O: '#1e3a5f',
    C: '#38bdf8',
    W: '#e0f2fe',
    E: '#0c4a6e',
  };

  return (
    <div
      style={{ width: size, height: Math.round(size * (9 / 12)) }}
      className="relative inline-flex items-center justify-center animate-wisp-bob"
    >
      <div className="absolute -inset-3 rounded-full bg-sky-400/35 blur-md pointer-events-none" />
      <svg
        viewBox="0 0 12 9"
        shapeRendering="crispEdges"
        className="pixelated w-full h-full relative z-10"
        aria-hidden="true"
      >
        {rows.map((r, y) =>
          r.split('').map((ch, x) =>
            ch === '.' ? null : (
              <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[ch]} />
            )
          )
        )}
      </svg>
    </div>
  );
}

export function PixelCoin({ size = 16 }: { size?: number }) {
  const rows = [
    '..OOOO..',
    '.OGggGO.',
    'OGgYYgGO',
    'OGYGGYGO',
    'OGYGGYGO',
    'OGgYYgGO',
    '.OGggGO.',
    '..OOOO..',
  ];
  const palette: Record<string, string> = {
    O: '#3b2407',
    G: '#d4af37',
    g: '#fde047',
    Y: '#ca8a04',
  };
  return (
    <svg
      viewBox="0 0 8 8"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
      aria-hidden="true"
    >
      {rows.map((r, y) =>
        r.split('').map((ch, x) =>
          ch === '.' ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={palette[ch]} />
          )
        )
      )}
    </svg>
  );
}
