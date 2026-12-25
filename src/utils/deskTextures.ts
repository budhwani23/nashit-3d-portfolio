import * as THREE from 'three';

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWoodDeskTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm sunlit honey-oak base
    ctx.fillStyle = '#e7c399';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle planks
    const plankCount = 4;
    const plankH = 512 / plankCount;
    const tints = ['#e6c195', '#e9c89f', '#e2bb8e', '#e8c49b'];
    for (let p = 0; p < plankCount; p++) {
      ctx.fillStyle = tints[p % tints.length];
      ctx.fillRect(0, p * plankH, 512, plankH);

      // Soft organic grain lines
      for (let i = 0; i < 36; i++) {
        const y = p * plankH + (i / 36) * plankH;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(166, 114, 62, 0.14)' : 'rgba(255, 240, 214, 0.18)';
        ctx.lineWidth = 1 + (i % 2);
        ctx.beginPath();
        ctx.moveTo(0, y);
        const wave = Math.sin(i * 1.4 + p * 2) * 3.5;
        ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y);
        ctx.stroke();
      }

      // Plank seam
      ctx.fillStyle = 'rgba(120, 72, 32, 0.18)';
      ctx.fillRect(0, p * plankH, 512, 2);
    }
  }
  return finalizeTexture(canvas, 5, 4);
}

export function createFloorDecalTexture(
  lines: string[],
  color = '#451a03',
  bg = 'rgba(255, 247, 237, 0.52)',
  border?: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 224);
    ctx.fillStyle = bg;
    roundRect(ctx, 10, 10, 492, 204, 28);
    ctx.fill();

    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 8;
      roundRect(ctx, 14, 14, 484, 196, 26);
      ctx.stroke();
    }

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (lines.length === 1) {
      ctx.font = '700 48px "Space Grotesk", Inter, system-ui, sans-serif';
      ctx.fillText(lines[0], 256, 112, 448);
    } else {
      ctx.font = '700 42px "Space Grotesk", Inter, system-ui, sans-serif';
      ctx.fillText(lines[0], 256, 86, 448);
      ctx.font = '600 28px "JetBrains Mono", Inter, monospace';
      ctx.fillText(lines[1], 256, 142, 448);
    }
  }
  return finalizeTexture(canvas);
}

export function createBillboardTexture(
  tag: string,
  title: string,
  subtitle: string,
  metrics: { value: string; label: string }[],
  accent: string,
  bgColor = '#fffaf2'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgColor;
    roundRect(ctx, 12, 12, 1000, 552, 34);
    ctx.fill();

    // Accent border & top stripe
    ctx.strokeStyle = accent;
    ctx.lineWidth = 12;
    roundRect(ctx, 18, 18, 988, 540, 30);
    ctx.stroke();

    ctx.fillStyle = accent;
    roundRect(ctx, 56, 52, 290, 48, 24);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 24px "JetBrains Mono", Inter, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag.toUpperCase(), 201, 76, 260);

    // Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 58px "Space Grotesk", Inter, system-ui, sans-serif';
    ctx.fillText(title, 56, 178, 912);

    // Subtitle
    ctx.fillStyle = '#57534e';
    ctx.font = '600 32px Inter, system-ui, sans-serif';
    ctx.fillText(subtitle, 56, 242, 912);

    // Metric pills row
    const gap = 28;
    const cardW = (912 - gap * 2) / 3;
    metrics.slice(0, 3).forEach((m, i) => {
      const x = 56 + i * (cardW + gap);
      const y = 304;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x, y, cardW, 148, 22);
      ctx.fill();
      ctx.strokeStyle = `${accent}55`;
      ctx.lineWidth = 4;
      roundRect(ctx, x, y, cardW, 148, 22);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = accent;
      ctx.font = '700 48px "Space Grotesk", Inter, sans-serif';
      ctx.fillText(m.value, x + cardW / 2, y + 60, cardW - 24);

      ctx.fillStyle = '#57534e';
      ctx.font = '600 22px "JetBrains Mono", Inter, monospace';
      ctx.fillText(m.label, x + cardW / 2, y + 112, cardW - 24);
    });

    // Bottom prompt CTA
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1c1917';
    ctx.font = '700 24px "JetBrains Mono", Inter, monospace';
    ctx.fillText('DRIVE ON PAD · PRESS ENTER TO INSPECT', 512, 506);
  }
  return finalizeTexture(canvas);
}

export function createKeycapTexture(label: string, accent: string, isSpace = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isSpace ? 512 : 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isSpace ? '#fff7ed' : '#fafaf9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    roundRect(ctx, 14, 14, canvas.width - 28, canvas.height - 28, 24);
    ctx.stroke();

    ctx.fillStyle = isSpace ? accent : '#1c1917';
    ctx.font = isSpace
      ? '700 46px "Space Grotesk", Inter, sans-serif'
      : '700 54px "Space Grotesk", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2, canvas.width - 56);
  }
  return finalizeTexture(canvas);
}

export function createLetterBlockTexture(letter: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 14;
    roundRect(ctx, 16, 16, 224, 224, 28);
    ctx.stroke();

    ctx.fillStyle = '#fffaf5';
    ctx.font = '700 156px "Space Grotesk", Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 138);
  }
  return finalizeTexture(canvas);
}

export function createSoccerBallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#ea580c';
    for (let x = 0; x < 512; x += 128) {
      ctx.fillRect(x, 0, 64, 256);
    }
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 108, 512, 40);
  }
  return finalizeTexture(canvas);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
