// Sunpetal Acres' drawing: every pixel of the garden, the panels, the tool bar
// and the overlays is drawn here on one canvas. All art is original vector shapes.

import {
  BED_COLS, BED_ROWS, BOTTOM_BAR_HEIGHT, CANVAS_HEIGHT, CANVAS_WIDTH,
  CROPS, DAYS_PER_SEASON, GARDEN_HEIGHT, GARDEN_WIDTH, GARDEN_X, GARDEN_Y,
  LEFT_PANEL_WIDTH, PLOT_GAP_X, PLOT_GAP_Y, PLOT_SIZE, RIGHT_PANEL_WIDTH,
  SEASONS, TOOLS, TOP_BAR_HEIGHT, WEATHER,
} from './config.js';
import { cropById, growthStage, seasonGoal, seasonOf } from './state.js';

const BED_NAMES = ['Bed A', 'Bed B', 'Bed C'];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function plotRect(row, col) {
  const totalW = BED_COLS * PLOT_SIZE + (BED_COLS - 1) * PLOT_GAP_X;
  const totalH = BED_ROWS * PLOT_SIZE + (BED_ROWS - 1) * PLOT_GAP_Y;
  const startX = GARDEN_X + (GARDEN_WIDTH - totalW) / 2;
  const startY = GARDEN_Y + 34 + (GARDEN_HEIGHT - 34 - totalH) / 2;
  return {
    x: startX + col * (PLOT_SIZE + PLOT_GAP_X),
    y: startY + row * (PLOT_SIZE + PLOT_GAP_Y),
    w: PLOT_SIZE,
    h: PLOT_SIZE,
  };
}

export function toolButtonRect(index) {
  const w = 104;
  const gap = 8;
  const x = LEFT_PANEL_WIDTH + 14 + index * (w + gap);
  const y = CANVAS_HEIGHT - BOTTOM_BAR_HEIGHT + 22;
  return { x, y, w, h: 52 };
}

export function endDayButtonRect() {
  return { x: CANVAS_WIDTH - RIGHT_PANEL_WIDTH - 118, y: CANVAS_HEIGHT - BOTTOM_BAR_HEIGHT + 22, w: 104, h: 52 };
}

/** Which plot (row, col) holds point (x, y), or null. */
export function plotAtPoint(x, y) {
  for (let row = 0; row < BED_ROWS; row += 1) {
    for (let col = 0; col < BED_COLS; col += 1) {
      const r = plotRect(row, col);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { row, col };
    }
  }
  return null;
}

/** Which seed row holds point (x, y) in the left panel, or null. */
export function seedRowAtPoint(state, x, y) {
  if (x < 10 || x > LEFT_PANEL_WIDTH - 10) return null;
  for (let i = 0; i < CROPS.length; i += 1) {
    const rowY = TOP_BAR_HEIGHT + 52 + i * 118;
    if (y >= rowY && y <= rowY + 106) return CROPS[i];
  }
  return null;
}

export function seedBuyButtonAtPoint(x, y) {
  if (x < 10 || x > LEFT_PANEL_WIDTH - 10) return null;
  for (let i = 0; i < CROPS.length; i += 1) {
    const rowY = TOP_BAR_HEIGHT + 52 + i * 118;
    const buy = { x: 18, y: rowY + 76, w: 164, h: 24 };
    if (x >= buy.x && x <= buy.x + buy.w && y >= buy.y && y <= buy.y + buy.h) return CROPS[i];
  }
  return null;
}

// ---- crop drawing -------------------------------------------------------

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size, time) {
  const tw = 0.6 + 0.4 * Math.sin(time / 300 + x);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(tw, tw);
  ctx.fillStyle = '#fff7ae';
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.quadraticCurveTo(0, 0, 0, size);
  ctx.quadraticCurveTo(0, 0, -size, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at growth stage 0-3, centred at (cx, cy) inside a plot. */
export function drawCrop(ctx, crop, stage, cx, cy, time) {
  const soilY = cy + 26;
  if (stage === 0) {
    ctx.fillStyle = '#8a5a33';
    for (const [dx, dy] of [[-12, -4], [4, 2], [12, -6]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, soilY + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // Stem.
  const stemH = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, soilY);
  ctx.lineTo(cx, soilY - stemH);
  ctx.stroke();
  drawLeaf(ctx, cx - 4, soilY - stemH * 0.45, 16, -0.7, crop.leaf);
  drawLeaf(ctx, cx + 4, soilY - stemH * 0.6, 16, 0.7, crop.leaf);
  if (stage === 1) return;
  if (stage === 2) {
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(cx, soilY - stemH - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stage 3: the ripe crop, drawn differently per kind.
  const topY = soilY - stemH;
  if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = crop.petal;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 14, topY + Math.sin(a) * 14, 9, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(cx, topY, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'moonberry') {
    ctx.fillStyle = '#2f7d3a';
    ctx.beginPath();
    ctx.arc(cx, topY - 4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    for (const [dx, dy] of [[-10, -8], [8, -12], [0, 2], [-2, -14], [12, 2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, topY + dy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.arc(cx - 12, topY - 10, 2, 0, Math.PI * 2);
    ctx.arc(cx + 6, topY - 14, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'embercarrot') {
    drawLeaf(ctx, cx - 6, topY - 8, 22, -0.5, crop.leaf);
    drawLeaf(ctx, cx + 6, topY - 8, 22, 0.5, crop.leaf);
    drawLeaf(ctx, cx, topY - 12, 24, 0, '#6fbf44');
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.moveTo(cx - 11, soilY - 2);
    ctx.lineTo(cx + 11, soilY - 2);
    ctx.lineTo(cx, soilY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c24e00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 6, soilY + 6);
    ctx.lineTo(cx + 6, soilY + 6);
    ctx.moveTo(cx - 4, soilY + 13);
    ctx.lineTo(cx + 4, soilY + 13);
    ctx.stroke();
  } else {
    // Star Melon: a big striped melon resting on the soil.
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.ellipse(cx, soilY - 2, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f7a33';
    ctx.lineWidth = 3;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, soilY - 20);
      ctx.quadraticCurveTo(cx + dx + 4, soilY, cx + dx, soilY + 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff7ae';
    ctx.beginPath();
    ctx.moveTo(cx - 2, soilY - 26);
    ctx.lineTo(cx + 4, soilY - 18);
    ctx.lineTo(cx - 6, soilY - 16);
    ctx.closePath();
    ctx.fill();
  }
  drawSparkle(ctx, cx + 26, topY - 14, 7, time);
  drawSparkle(ctx, cx - 28, topY + 2, 5, time + 400);
}

// ---- tool icons ---------------------------------------------------------

export function drawToolIcon(ctx, toolId, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size / 14);
  ctx.lineCap = 'round';
  if (toolId === 'can') {
    // Watering can: body, spout, handle, drops.
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, -size * 0.1);
    ctx.lineTo(size * 0.28, -size * 0.1);
    ctx.lineTo(size * 0.2, size * 0.32);
    ctx.lineTo(-size * 0.24, size * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(size * 0.28, -size * 0.02);
    ctx.lineTo(size * 0.52, -size * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(size * 0.52, -size * 0.3);
    ctx.lineTo(size * 0.6, -size * 0.18);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-size * 0.3, size * 0.08, size * 0.2, Math.PI * 0.6, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#4aa3df';
    for (const [dx, dy] of [[0.58, -0.08], [0.5, 0.06], [0.64, 0.1]]) {
      ctx.beginPath();
      ctx.arc(size * dx, size * dy, size * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (toolId === 'glove') {
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.3);
    ctx.lineTo(-size * 0.3, -size * 0.1);
    ctx.lineTo(-size * 0.12, -size * 0.1);
    ctx.lineTo(-size * 0.12, -size * 0.32);
    ctx.lineTo(size * 0.05, -size * 0.32);
    ctx.lineTo(size * 0.05, -size * 0.1);
    ctx.lineTo(size * 0.22, -size * 0.1);
    ctx.lineTo(size * 0.22, -size * 0.28);
    ctx.lineTo(size * 0.38, -size * 0.28);
    ctx.lineTo(size * 0.38, size * 0.05);
    ctx.lineTo(size * 0.3, size * 0.3);
    ctx.closePath();
    ctx.fill();
  } else if (toolId === 'shovel') {
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, -size * 0.4);
    ctx.lineTo(size * 0.08, -size * 0.4);
    ctx.lineTo(size * 0.08, size * 0.1);
    ctx.lineTo(size * 0.16, size * 0.1);
    ctx.lineTo(0, size * 0.42);
    ctx.lineTo(-size * 0.16, size * 0.1);
    ctx.lineTo(-size * 0.08, size * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (toolId.startsWith('seed-')) {
    const crop = cropById(toolId.slice(5));
    ctx.fillStyle = crop ? crop.petal : color;
    ctx.beginPath();
    ctx.arc(-size * 0.14, 0, size * 0.16, 0, Math.PI * 2);
    ctx.arc(size * 0.14, size * 0.08, size * 0.16, 0, Math.PI * 2);
    ctx.arc(0, -size * 0.16, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- panels -------------------------------------------------------------

function drawTopBar(ctx, state) {
  const season = seasonOf(state);
  ctx.fillStyle = '#2d5a27';
  ctx.fillRect(0, 0, CANVAS_WIDTH, TOP_BAR_HEIGHT);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Sunpetal Acres', 16, TOP_BAR_HEIGHT / 2 - 2);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('a tiny garden, a whole year', 268, TOP_BAR_HEIGHT / 2 + 1);

  // Season, day, weather.
  const weather = WEATHER[state.weather];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${season.name} · Day ${state.day} of ${DAYS_PER_SEASON}`, 640, 22);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#d7e8f5';
  ctx.fillText(`${weather.icon} ${weather.label}${state.weather === 'rainy' ? ' — free watering!' : ''}`, 640, 46);

  // Coins and the season goal.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`🪙 ${state.coins} coins`, CANVAS_WIDTH - 16, 22);
  const goal = seasonGoal(state);
  const share = Math.min(1, state.earnedThisSeason / goal);
  ctx.fillStyle = '#1e3d1a';
  roundRect(ctx, CANVAS_WIDTH - 236, 34, 220, 12, 6);
  ctx.fill();
  ctx.fillStyle = share >= 1 ? '#7ed957' : '#ffd23f';
  roundRect(ctx, CANVAS_WIDTH - 236, 34, Math.max(12, 220 * share), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`Season goal ${state.earnedThisSeason}/${goal} coins`, CANVAS_WIDTH - 16, 58);
  ctx.textAlign = 'left';
}

function drawSeedPanel(ctx, state) {
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(0, TOP_BAR_HEIGHT, LEFT_PANEL_WIDTH, CANVAS_HEIGHT - TOP_BAR_HEIGHT - BOTTOM_BAR_HEIGHT);
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('🌱 SEED BOX', 14, TOP_BAR_HEIGHT + 22);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText('Click a seed to plant it.', 14, TOP_BAR_HEIGHT + 40);

  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const rowY = TOP_BAR_HEIGHT + 52 + i * 118;
    const selected = state.tool === `seed-${crop.id}`;
    ctx.fillStyle = selected ? '#fff3c4' : '#fffaf0';
    roundRect(ctx, 10, rowY, LEFT_PANEL_WIDTH - 20, 106, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e07b39' : '#c9b48a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(34, rowY + 24, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.centre;
    ctx.beginPath();
    ctx.arc(34, rowY + 24, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d3a1e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(crop.name, 56, rowY + 20);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#5a4632';
    ctx.fillText(`Seeds: ${state.seeds[crop.id]}  ·  ${crop.days} days`, 56, rowY + 40);
    ctx.fillText(`Sells for ${crop.sellPrice} coins`, 56, rowY + 58);
    ctx.fillStyle = '#2d5a27';
    roundRect(ctx, 18, rowY + 76, 164, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`BUY SEED — ${crop.seedPrice} coins  [${crop.key}]`, 100, rowY + 89);
    ctx.textAlign = 'left';
  }

  // Watering-can level, under the seeds.
  const canY = TOP_BAR_HEIGHT + 52 + CROPS.length * 118 + 8;
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('💧 Watering can', 14, canY + 14);
  ctx.fillStyle = '#d7e8f5';
  roundRect(ctx, 14, canY + 24, 172, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#4aa3df';
  roundRect(ctx, 14, canY + 24, Math.max(12, 172 * (state.waterLeft / 12)), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${state.waterLeft} / 12 pours — refills at dawn`, 14, canY + 56);
}

function drawRightPanel(ctx, state) {
  const x0 = CANVAS_WIDTH - RIGHT_PANEL_WIDTH;
  ctx.fillStyle = '#eef3e2';
  ctx.fillRect(x0, TOP_BAR_HEIGHT, RIGHT_PANEL_WIDTH, CANVAS_HEIGHT - TOP_BAR_HEIGHT - BOTTOM_BAR_HEIGHT);
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('🧺 HARVEST BASKET', x0 + 14, TOP_BAR_HEIGHT + 26);
  let y = TOP_BAR_HEIGHT + 52;
  let any = false;
  for (const crop of CROPS) {
    const count = state.basket[crop.id];
    if (count > 0) any = true;
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(x0 + 26, y + 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d3a1e';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`${crop.name}: ${count}`, x0 + 42, y + 6);
    y += 26;
  }
  if (!any) {
    ctx.fillStyle = '#7a6a55';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Nothing harvested yet.', x0 + 14, y + 6);
    y += 26;
  }
  ctx.fillStyle = '#5a4632';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Harvested this season: ${state.harvestedThisSeason}`, x0 + 14, y + 10);
  ctx.fillText(`Earned this season: ${state.earnedThisSeason} coins`, x0 + 14, y + 30);

  // Season calendar: every day of the season on screen.
  const calY = y + 58;
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('📅 SEASON CALENDAR', x0 + 14, calY);
  const season = seasonOf(state);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(`${season.name} — ${DAYS_PER_SEASON} days`, x0 + 14, calY + 22);
  const cellW = 23;
  const cellH = 30;
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const cx = x0 + 8 + (d - 1) * (cellW + 2);
    const cy = calY + 34;
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? season.color : isPast ? '#cfe3b8' : '#ffffff';
    roundRect(ctx, cx, cy, cellW, cellH, 5);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#2d5a27' : '#b9c9a3';
    ctx.lineWidth = isToday ? 2.5 : 1;
    ctx.stroke();
    ctx.fillStyle = isToday ? '#ffffff' : '#2d3a1e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(isPast ? '✓' : String(d), cx + cellW / 2, cy + 20);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#5a4632';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('✓ done   ● today', x0 + 14, calY + 78);
  ctx.fillText(`Season ${state.seasonIndex + 1}/4 · goal ${season.goal} coins`, x0 + 14, calY + 96);
  const next = SEASONS[state.seasonIndex + 1];
  if (next) ctx.fillText(`Next: ${next.name}`, x0 + 14, calY + 114);
  else ctx.fillText('Last season of the year!', x0 + 14, calY + 114);

  // Weather note.
  const wY = calY + 150;
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Today’s sky', x0 + 14, wY);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  const weather = WEATHER[state.weather];
  ctx.fillText(`${weather.icon} ${weather.label}`, x0 + 14, wY + 22);
  ctx.font = '12px Georgia, serif';
  ctx.fillText(state.weather === 'rainy' ? 'Rain waters all plots.' : state.weather === 'cloudy' ? 'Soil dries slowly.' : 'Soil dries fast — water!', x0 + 14, wY + 40);
}

function drawGarden(ctx, state, time) {
  const season = seasonOf(state);
  // Sky-tinted garden ground.
  ctx.fillStyle = season.sky;
  ctx.fillRect(GARDEN_X, GARDEN_Y, GARDEN_WIDTH, GARDEN_HEIGHT);
  ctx.fillStyle = '#8fbf6f';
  roundRect(ctx, GARDEN_X + 4, GARDEN_Y + 4, GARDEN_WIDTH - 8, GARDEN_HEIGHT - 8, 14);
  ctx.fill();

  // Bed labels.
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  for (let row = 0; row < BED_ROWS; row += 1) {
    const r = plotRect(row, 0);
    ctx.fillText(BED_NAMES[row], r.x, r.y - 10);
  }

  for (let row = 0; row < BED_ROWS; row += 1) {
    for (let col = 0; col < BED_COLS; col += 1) {
      const plot = state.plots[row * BED_COLS + col];
      const r = plotRect(row, col);
      const hovered = state.hover && state.hover.row === row && state.hover.col === col;
      // Soil: dark when wet, pale when dry.
      ctx.fillStyle = plot.moisture > 0 ? '#5b3a1e' : '#a9805a';
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.fillStyle = plot.moisture > 0 ? '#4a2f18' : '#96684a';
      for (let i = 0; i < 5; i += 1) {
        const dx = 14 + ((row * 7 + col * 13 + i * 29) % 74);
        const dy = 16 + ((row * 11 + col * 5 + i * 23) % 70);
        ctx.beginPath();
        ctx.arc(r.x + dx, r.y + dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (plot.moisture === 0 && plot.crop) {
        ctx.fillStyle = '#e8a13a';
        ctx.font = 'bold 15px Georgia, serif';
        ctx.fillText('💧', r.x + r.w - 26, r.y + 20);
      }
      if (plot.crop) {
        const crop = cropById(plot.crop);
        drawCrop(ctx, crop, growthStage(plot), r.x + r.w / 2, r.y + r.h / 2 - 6, time);
        // Growth pips under the plant.
        const total = crop.days;
        for (let p = 0; p < total; p += 1) {
          ctx.fillStyle = p < plot.growth ? '#7ed957' : '#d9c9a8';
          ctx.beginPath();
          ctx.arc(r.x + r.w / 2 - ((total - 1) * 8) + p * 16, r.y + r.h - 12, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(255,250,240,0.55)';
        ctx.font = '13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty plot', r.x + r.w / 2, r.y + r.h / 2 + 4);
        ctx.textAlign = 'left';
      }
      if (hovered) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
        ctx.stroke();
      }
    }
  }

  // Rain streaks on rainy days.
  if (state.weather === 'rainy') {
    ctx.strokeStyle = 'rgba(120,170,220,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i += 1) {
      const rx = GARDEN_X + ((i * 67 + Math.floor(time / 22)) % GARDEN_WIDTH);
      const ry = GARDEN_Y + ((i * 43 + Math.floor(time / 9)) % GARDEN_HEIGHT);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
  }

  // Tip line under the beds.
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Tip: ' + tipText(state), GARDEN_X + 6, GARDEN_Y + GARDEN_HEIGHT - 8);
}

function tipText(state) {
  const planted = state.plots.filter((p) => p.crop).length;
  const ripe = state.plots.filter((p) => p.crop && growthStage(p) === 3).length;
  const dry = state.plots.filter((p) => p.crop && p.moisture === 0).length;
  if (ripe > 0) return `${ripe} crop${ripe > 1 ? 's are' : ' is'} ripe — harvest with the glove (6)!`;
  if (dry > 0) return `${dry} planted plot${dry > 1 ? 's are' : ' is'} dry — water with the can (5).`;
  if (planted === 0) return 'pick a seed (1–4), click a plot to plant, then water it (5).';
  if (state.weather === 'rainy') return 'rain is watering everything today — plant while the soil is wet.';
  return 'crops grow only on days their soil is watered. Water every morning.';
}

function drawToolBar(ctx, state) {
  ctx.fillStyle = '#2d5a27';
  ctx.fillRect(0, CANVAS_HEIGHT - BOTTOM_BAR_HEIGHT, CANVAS_WIDTH, BOTTOM_BAR_HEIGHT);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('TOOLS — click or press a key', LEFT_PANEL_WIDTH + 14, CANVAS_HEIGHT - BOTTOM_BAR_HEIGHT + 15);

  const SHORT_LABELS = {
    'seed-sunpetal': 'Sunpetal', 'seed-moonberry': 'Moonberry',
    'seed-embercarrot': 'Ember Carrot', 'seed-starmelon': 'Star Melon',
    can: 'Watering can', glove: 'Harvest', shovel: 'Shovel',
  };
  TOOLS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#ffd23f' : '#3f7a35';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffffff' : '#2d5a27';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    drawToolIcon(ctx, tool.id, r.x + r.w / 2, r.y + 16, 28, selected ? '#2d5a27' : '#fff8e7');
    ctx.fillStyle = selected ? '#2d5a27' : '#fff8e7';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(SHORT_LABELS[tool.id] ?? tool.label, r.x + r.w / 2, r.y + 38);
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`[${tool.key}]`, r.x + r.w / 2, r.y + 50);
    ctx.textAlign = 'left';
  });

  // End Day button.
  const end = endDayButtonRect();
  ctx.fillStyle = '#e07b39';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('☀ End Day', end.x + end.w / 2, end.y + 22);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('[Space]', end.x + end.w / 2, end.y + 40);
  ctx.textAlign = 'left';

  // Pause / help / mute hints.
  ctx.fillStyle = '#d7e8f5';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('P pause · H help · M sound · R restart', CANVAS_WIDTH - RIGHT_PANEL_WIDTH - 130, CANVAS_HEIGHT - 14);
}

/** The watering can (or other tool) drawn at the cursor, so screenshots show it in hand. */
function drawCursorTool(ctx, state) {
  if (!state.cursor) return;
  const { x, y } = state.cursor;
  if (state.tool === 'can') {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    drawToolIcon(ctx, 'can', x + 16, y - 8, 44, '#2d7a3a');
    ctx.restore();
    ctx.fillStyle = 'rgba(45,90,39,0.92)';
    roundRect(ctx, x + 30, y + 8, 96, 20, 8);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('Watering can', x + 36, y + 22);
  } else if (state.tool.startsWith('seed-')) {
    const crop = cropById(state.tool.slice(5));
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(x + 12, y - 6, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.tool === 'glove') {
    drawToolIcon(ctx, 'glove', x + 14, y - 6, 34, '#8a5a33');
  }
}

function drawMessage(ctx, state, time) {
  if (!state.message || time > state.messageUntil) return;
  ctx.fillStyle = 'rgba(45,90,39,0.92)';
  const w = Math.min(720, 24 + state.message.length * 7.4);
  roundRect(ctx, (CANVAS_WIDTH - w) / 2, TOP_BAR_HEIGHT + 10, w, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, CANVAS_WIDTH / 2, TOP_BAR_HEIGHT + 32);
  ctx.textAlign = 'left';
}

// ---- overlays -----------------------------------------------------------

function dimScreen(ctx) {
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#fffaf0';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#2d5a27';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawTitle(ctx, state, time) {
  dimScreen(ctx);
  panel(ctx, 290, 110, 700, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('🌻 Sunpetal Acres', 640, 180);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText('Plant. Water. Watch it grow. Harvest the year.', 640, 216);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#2d3a1e';
  const lines = [
    'Four seasons, seven days each. Every season sets a coin goal —',
    'meet it by planting cleverly: quick Sunpetals pay fast, slow Star',
    'Melons pay a fortune. Crops grow only on days their soil is wet,',
    'so water every morning. Rain waters for free — plant while it falls!',
    '',
    '1–4 plant a seed · 5 watering can · 6 harvest glove · 7 shovel',
    'Space ends the day · P pauses · H shows this help · M mutes sound',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 256 + i * 28));
  // A little garden strip for charm.
  for (let i = 0; i < 4; i += 1) {
    drawCrop(ctx, CROPS[i], 3, 480 + i * 105, 560, time);
  }
  ctx.fillStyle = '#e07b39';
  roundRect(ctx, 490, 596, 300, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('▶  Start gardening  [Enter]', 640, 630);
  ctx.textAlign = 'left';
}

function drawPause(ctx) {
  dimScreen(ctx);
  panel(ctx, 440, 300, 400, 180);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('Paused', 640, 360);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText('Press P to keep gardening,', 640, 400);
  ctx.fillText('or R to start the year over.', 640, 428);
  ctx.textAlign = 'left';
}

function drawSeasonSummary(ctx, state) {
  const s = state.seasonSummary;
  if (!s) return;
  dimScreen(ctx);
  panel(ctx, 390, 170, 500, 420);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(`${s.season} is over!`, 640, 240);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = s.met ? '#2d7a3a' : '#b3541e';
  ctx.fillText(s.met ? `🎉 Goal met — ${s.earned} of ${s.goal} coins!` : `Goal missed — ${s.earned} of ${s.goal} coins.`, 640, 290);
  ctx.fillStyle = '#2d3a1e';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`You harvested ${s.harvested} crop${s.harvested === 1 ? '' : 's'} this season.`, 640, 330);
  ctx.fillText(`Total earned this year: ${state.earnedTotal} coins.`, 640, 360);
  const next = SEASONS[state.seasonIndex + 1];
  ctx.fillText(next ? `Next up: ${next.name} — goal ${next.goal} coins.` : 'That was the last season!', 640, 390);
  ctx.fillStyle = '#e07b39';
  roundRect(ctx, 490, 430, 300, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(next ? '▶  Begin ' + next.name + '  [Space]' : '▶  See your year  [Space]', 640, 464);
  ctx.textAlign = 'left';
}

function drawYearSummary(ctx, state) {
  const s = state.yearSummary;
  if (!s) return;
  dimScreen(ctx);
  panel(ctx, 340, 140, 600, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('🌻 The year is done!', 640, 210);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#2d3a1e';
  ctx.fillText(`You earned ${s.earned} coins across four seasons.`, 640, 258);
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillStyle = '#e07b39';
  ctx.fillText(`Rank: ${s.rank}`, 640, 308);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#5a4632';
  ctx.fillText('Press R to plant a new year, or keep tending this garden.', 640, 352);
  for (let i = 0; i < 4; i += 1) {
    drawCrop(ctx, CROPS[i], 3, 460 + i * 105, 470, 0);
  }
  ctx.fillStyle = '#e07b39';
  roundRect(ctx, 490, 540, 300, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('↻  Plant a new year  [R]', 640, 574);
  ctx.textAlign = 'left';
}

function drawHelp(ctx) {
  dimScreen(ctx);
  panel(ctx, 340, 130, 600, 520);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2d5a27';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('How to play', 640, 185);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#2d3a1e';
  ctx.textAlign = 'left';
  const lines = [
    '• Click a seed in the seed box (or press 1–4), then click a plot to plant.',
    '• Water with the can (5). A crop grows one stage per watered day.',
    '• Rainy days water every plot for free. Dry soil = no growth that day.',
    '• Harvest ripe crops with the glove (6) — ripe crops sparkle.',
    '• The shovel (7) clears a plot. Buy more seeds in the seed box.',
    '• Space ends the day. Each season lasts 7 days and sets a coin goal.',
    '• Meet the goal to keep your garden thriving; after Winter,',
    '  your year is scored and you earn a gardener’s rank.',
    '',
    'Crops: Sunpetal 2 days · Moonberry 3 · Ember Carrot 4 · Star Melon 5.',
    'Quick crops pay fast; slow crops pay a fortune. Choose well!',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 380, 225 + i * 28));
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a4632';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Press H or Esc to close this help.', 640, 600);
  ctx.textAlign = 'left';
}

/** Draw the whole game for the current screen. */
export function render(ctx, state, time) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state);
  drawRightPanel(ctx, state);
  drawGarden(ctx, state, time);
  drawToolBar(ctx, state);
  drawMessage(ctx, state, time);
  drawCursorTool(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state, time);
  else if (state.screen === 'pause') drawPause(ctx);
  else if (state.screen === 'season') drawSeasonSummary(ctx, state);
  else if (state.screen === 'year') drawYearSummary(ctx, state);
  else if (state.screen === 'help') drawHelp(ctx);
}
