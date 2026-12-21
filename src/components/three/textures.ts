import * as THREE from 'three';
import { DmmMode, SimulationMetrics } from '../../types/lab';

export function makeEsdMatTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Matte precision slate-teal ESD mat
  ctx.fillStyle = '#253445';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle speckle grain
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * c.width;
    const y = Math.random() * c.height;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Fine grid lines
  ctx.strokeStyle = 'rgba(148, 197, 232, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Major 128px grid
  ctx.strokeStyle = 'rgba(148, 197, 232, 0.28)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 1024; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Subtle millimeter ruler ticks along bottom edge
  ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.font = '600 18px IBM Plex Mono, monospace';
  ctx.fillText('ESD SAFE · ISOLATED LOW-VOLTAGE WORKBENCH (≤ 24V)', 36, 986);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function makeBreadboardTopTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Warm ivory ABS plastic body
  ctx.fillStyle = '#f3f2ed';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle center DIP trench
  ctx.fillStyle = '#dfddd5';
  ctx.fillRect(0, 242, c.width, 28);

  // Power rail stripes (top and bottom)
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(42, 28, c.width - 84, 5);
  ctx.fillRect(42, 434, c.width - 84, 5);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(42, 74, c.width - 84, 5);
  ctx.fillRect(42, 480, c.width - 84, 5);

  ctx.font = '700 20px IBM Plex Mono, monospace';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('+', 16, 40);
  ctx.fillText('+', 16, 446);
  ctx.fillStyle = '#0284c7';
  ctx.fillText('−', 16, 86);
  ctx.fillText('−', 16, 492);

  // Draw power rail holes
  const drawHole = (x: number, y: number) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 4, y - 4, 8, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x - 2, y - 2, 4, 4);
  };

  for (let col = 0; col < 50; col++) {
    if (col % 6 === 5) continue;
    const x = 60 + col * 18.2;
    drawHole(x, 45);
    drawHole(x, 65);
    drawHole(x, 449);
    drawHole(x, 469);
  }

  // Main terminal tie points (A–E and F–J)
  const rowLabelsTop = ['A', 'B', 'C', 'D', 'E'];
  const rowLabelsBot = ['F', 'G', 'H', 'I', 'J'];
  ctx.font = '600 13px IBM Plex Mono, monospace';
  ctx.fillStyle = '#475569';

  for (let r = 0; r < 5; r++) {
    const yT = 112 + r * 26;
    const yB = 294 + r * 26;
    ctx.fillText(rowLabelsTop[r], 18, yT + 4);
    ctx.fillText(rowLabelsBot[r], 18, yB + 4);
    for (let col = 0; col < 50; col++) {
      const x = 60 + col * 18.2;
      drawHole(x, yT);
      drawHole(x, yB);
    }
  }

  // Column numbers every 5
  ctx.fillStyle = '#64748b';
  ctx.font = '600 12px IBM Plex Mono, monospace';
  for (let col = 0; col < 50; col += 5) {
    const x = 54 + col * 18.2;
    ctx.fillText(String(col + 1), x, 99);
    ctx.fillText(String(col + 1), x, 422);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function makeResistorTexture(resistanceOhm: number, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  // Ceramic tan body
  ctx.fillStyle = '#e7cf9e';
  ctx.fillRect(0, 0, 256, 128);

  const digitColors = [
    '#111827', // 0 black
    '#78350f', // 1 brown
    '#dc2626', // 2 red
    '#ea580c', // 3 orange
    '#eab308', // 4 yellow
    '#16a34a', // 5 green
    '#2563eb', // 6 blue
    '#7c3aed', // 7 violet
    '#64748b', // 8 gray
    '#f8fafc', // 9 white
  ];

  const val = Math.max(1, Math.round(resistanceOhm));
  const s = String(val);
  const d1 = parseInt(s[0] || '1', 10);
  const d2 = parseInt(s[1] || '0', 10);
  const mult = Math.max(0, Math.min(7, s.length - 2));

  const bands = [
    { x: 46, w: 20, color: digitColors[d1] || '#78350f' },
    { x: 82, w: 20, color: digitColors[d2] || '#111827' },
    { x: 118, w: 20, color: digitColors[mult] || '#dc2626' },
    { x: 192, w: 18, color: '#d4af37' }, // 5% gold tolerance
  ];

  bands.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, 0, b.w, 128);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function makePackageLabelTexture(
  title: string,
  subtitle: string,
  bg = '#1e2430',
  fg = '#e2e8f0'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = fg;
  ctx.font = '700 32px IBM Plex Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 58);
  ctx.font = '500 20px IBM Plex Mono, monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(subtitle, 128, 92);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function paintOscilloscopeCanvas(
  canvas: HTMLCanvasElement,
  metrics: SimulationMetrics,
  phaseShift = 0
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;

  // Deep instrument phosphor background
  ctx.fillStyle = '#09111a';
  ctx.fillRect(0, 0, W, H);

  // Graticule grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const x = (W * i) / 8;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let j = 1; j < 6; j++) {
    const y = (H * j) / 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Center crosshair
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, H / 2);
  ctx.lineTo(W, H / 2);
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();

  if (!metrics.validCircuit) {
    ctx.fillStyle = '#ef4444';
    ctx.font = '700 22px IBM Plex Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL / FAULT', W / 2, H / 2 - 6);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '500 13px IBM Plex Mono, monospace';
    ctx.fillText(metrics.errorCode || 'OPEN CIRCUIT', W / 2, H / 2 + 18);
    ctx.textAlign = 'left';
    return;
  }

  const allVals = [...metrics.waveforms.ch1, ...metrics.waveforms.ch2];
  const minV = Math.min(...allVals, -1);
  const maxV = Math.max(...allVals, 1);
  const span = Math.max(0.5, maxV - minV);
  const mid = (maxV + minV) / 2;

  const drawTrace = (arr: number[], color: string) => {
    if (!arr.length) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i++) {
      const idx = (i + Math.floor(phaseShift * arr.length)) % arr.length;
      const x = (i / (arr.length - 1)) * (W - 12) + 6;
      const y = H / 2 - ((arr[idx] - mid) / (span * 0.65)) * (H * 0.36);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  drawTrace(metrics.waveforms.ch1, '#38bdf8');
  drawTrace(metrics.waveforms.ch2, '#fbbf24');

  // Readout bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 0, W, 24);
  ctx.font = '600 12px IBM Plex Mono, monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(`CH1 ${metrics.scopeStats.ch1Rms.toFixed(2)}Vrms`, 10, 16);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`CH2 ${metrics.scopeStats.ch2Rms.toFixed(2)}Vrms`, 145, 16);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(
    metrics.scopeStats.ch1FreqHz > 0
      ? `f=${metrics.scopeStats.ch1FreqHz >= 1000 ? (metrics.scopeStats.ch1FreqHz / 1000).toFixed(2) + 'kHz' : metrics.scopeStats.ch1FreqHz.toFixed(1) + 'Hz'}`
      : 'DC',
    W - 95,
    16
  );
}

export function paintPsuCanvas(
  canvas: HTMLCanvasElement,
  voltageText: string,
  currentText: string,
  fault: boolean
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.fillStyle = fault ? '#3b0a0a' : '#0a1929';
  ctx.fillRect(0, 0, W, H);
  ctx.font = '700 40px IBM Plex Mono, monospace';
  ctx.fillStyle = fault ? '#f87171' : '#38bdf8';
  ctx.fillText(voltageText, 18, 52);
  ctx.fillStyle = fault ? '#fca5a5' : '#34d399';
  ctx.font = '600 28px IBM Plex Mono, monospace';
  ctx.fillText(currentText, 18, 96);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px IBM Plex Mono, monospace';
  ctx.fillText(fault ? 'PROT / FAULT' : 'ISOLATED DC/AC', 18, 120);
}

export function paintDmmCanvas(
  canvas: HTMLCanvasElement,
  mode: DmmMode,
  metrics: SimulationMetrics
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  // Classic reflective olive-slate LCD
  ctx.fillStyle = '#b9c6b0';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#3f4b3b';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  const entry = metrics.dmmReadings[mode];
  ctx.fillStyle = '#182218';
  ctx.font = '600 18px IBM Plex Mono, monospace';
  ctx.fillText(mode, 16, 28);

  ctx.font = '700 46px IBM Plex Mono, monospace';
  ctx.textAlign = 'right';
  if (!metrics.validCircuit || entry.status === 'error') {
    ctx.fillText('ERR', W - 20, 86);
  } else if (entry.value === null) {
    ctx.fillText('OL', W - 20, 86);
  } else {
    const valStr = Math.abs(entry.value) >= 1000 ? (entry.value / 1000).toFixed(2) + 'k' : entry.value.toFixed(2);
    ctx.fillText(`${valStr}`, W - 18, 84);
  }
  ctx.font = '600 18px IBM Plex Mono, monospace';
  ctx.fillText(entry.unit, W - 18, 110);
  ctx.textAlign = 'left';
}
