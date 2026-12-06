import * as THREE from 'three';

export interface LegendCanvasOptions {
  title: string;
  maxAnisotropy: number;
  leftItems: { label: string; sublabel?: string; color: string }[];
  rightItems: { label: string; sublabel?: string; color: string }[];
}

/**
 * Generates a high-resolution CanvasTexture for the top surface of a display stand.
 * Uses SRGBColorSpace and maximum anisotropy for crisp Vietnamese text at grazing angles.
 */
export function createStandLegendTexture(opts: LegendCanvasOptions): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d')!;
  // Matte gray stand base matching #6B7280
  ctx.fillStyle = '#6B7280';
  ctx.fillRect(0, 0, width, height);

  // Subtle brushed surface grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let y = 0; y < height; y += 6) {
    ctx.fillRect(0, y, width, 2);
  }

  // Outer recessed dark border frame
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, width - 44, height - 44);

  // Inner subtle highlight line
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, width - 68, height - 68);

  // Left & Right Legend Plate Panels (subtle darker slate plates for crisp text contrast)
  const drawPlate = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.18)';
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  drawPlate(54, 62, 830, 770);
  drawPlate(1164, 62, 830, 770);

  // Section headings on left and right plates
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('BASE NITƠ (ĐƠN PHÂN)', 92, 112);
  ctx.fillText('KHUNG ĐƯỜNG – PHOSPHATE', 1202, 112);

  // Subtle divider lines under section titles
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.18)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 144);
  ctx.lineTo(846, 144);
  ctx.moveTo(1202, 144);
  ctx.lineTo(1956, 144);
  ctx.stroke();

  // Left items (4 nitrogenous bases) - physical 3D bars sit at x ~ 170 in canvas coords
  const leftStartY = 235;
  const leftStepY = 165;
  opts.leftItems.forEach((item, idx) => {
    const cy = leftStartY + idx * leftStepY;

    // Sample slot pad
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(88, cy - 42, 196, 84, 14);
    ctx.fill();

    // Small color dot indicator beside label
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(318, cy - (item.sublabel ? 12 : 0), 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.label, 344, cy - (item.sublabel ? 14 : 0));

    if (item.sublabel) {
      ctx.fillStyle = '#F9A8D4';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.sublabel, 344, cy + 24);
    }
  });

  // Right items (2 backbone spheres) - physical 3D spheres sit at x ~ 1295 in canvas coords
  const rightYs = [320, 600];
  opts.rightItems.forEach((item, idx) => {
    const cy = rightYs[idx] ?? 320 + idx * 260;

    // Circular pedestal pad
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(1292, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Color swatch dot
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(1386, cy - (item.sublabel ? 14 : 0), 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 31px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.label, 1412, cy - (item.sublabel ? 16 : 0));

    if (item.sublabel) {
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.sublabel, 1412, cy + 24);
    }
  });

  // Central bearing ring graphic around (width/2, height/2)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Bottom engraved title bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
  ctx.beginPath();
  ctx.roundRect(380, 864, width - 760, 102, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(opts.title, width / 2, 916);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, opts.maxAnisotropy || 1);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a crisp 3D floating plaque CanvasTexture for Codon triplet markers.
 */
export function createCodonBadgeTexture(
  index: number,
  triplet: string,
  aminoAcid: string,
  role: 'start' | 'amino' | 'stop',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const accent =
    role === 'start' ? '#10B981' : role === 'stop' ? '#F59E0B' : '#38BDF8';

  ctx.clearRect(0, 0, 512, 192);

  // Dark pill-free rounded technical plate
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 172, 22);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Left index badge block
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(26, 26, 70, 140, 14);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 44px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${index + 1}`, 61, 96);

  // Triplet code
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 54px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(triplet, 122, 68);

  // Amino acid translation
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(aminoAcid, 122, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(16, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a procedural laboratory epoxy benchtop CanvasTexture with fine calibration grid.
 */
export function createLabBenchTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Clean laboratory dark slate epoxy top
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, size, size);

  // Subtle mineral speckle
  for (let i = 0; i < 1800; i++) {
    const x = (i * 197) % size;
    const y = (i * 353) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(15,23,42,0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Fine grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let p = 0; p <= size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Major grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 2;
  for (let p = 0; p <= size; p += 256) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.anisotropy = Math.min(16, maxAnisotropy || 1);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a soft radial contact shadow texture to ground stands onto the lab table.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.35)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
