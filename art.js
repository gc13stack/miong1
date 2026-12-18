function oval(ctx, x, y, width, height, color, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, width, height, angle, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function stroke(ctx, color, width, path) {
  ctx.beginPath();
  path(ctx);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawToy(ctx, toy, x, y, angle, time, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  const sway = Math.sin(time * 11);
  if (toy === 'fish') {
    oval(ctx, -1, 7, 32, 15, '#041126a6');
    ctx.save();
    ctx.translate(-19, 0);
    ctx.rotate(sway * .24);
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.quadraticCurveTo(-11, -2, -22, -14);
    ctx.quadraticCurveTo(-25, -8, -20, 0);
    ctx.quadraticCurveTo(-25, 8, -22, 14);
    ctx.quadraticCurveTo(-11, 2, 5, 0);
    ctx.fillStyle = '#ffdb38';
    ctx.fill();
    ctx.restore();
    oval(ctx, 5, -10, 11, 5, '#fff491', .6);
    oval(ctx, 5, 10, 11, 5, '#ffdc39', -.6);
    oval(ctx, 2, 0, 25, 11, '#fffde6');
    oval(ctx, -12, 0, 10, 8, '#ffc409', .25);
    oval(ctx, 8, -2, 8, 7, '#ffca0a', -.35);
    oval(ctx, 7, -5, 5, 2, '#ffed57', -.3);
    oval(ctx, 19, -5, 2, 2, '#10192b');
    oval(ctx, 19, 5, 2, 2, '#10192b');
  } else if (toy === 'mouse') {
    stroke(ctx, '#82dfff', 3, p => {
      p.moveTo(-13, 0);
      p.bezierCurveTo(-26, 5, -36, -14 + sway * 6, -42, -4 + sway * 6);
    });
    oval(ctx, 0, 5, 26, 13, '#100f20a6');
    oval(ctx, -4, 0, 21, 13, '#8cdeff');
    oval(ctx, -7, -5, 12, 5, '#caf5ff', -.1);
    oval(ctx, 8, -9, 8, 7, '#8cdeff');
    oval(ctx, 8, 9, 8, 7, '#8cdeff');
    oval(ctx, 8, -10, 4.5, 4, '#429de7');
    oval(ctx, 8, 10, 4.5, 4, '#429de7');
    oval(ctx, 14, 0, 13, 8, '#d3f6ff');
    oval(ctx, 19, -4, 2, 2, '#091832');
    oval(ctx, 19, 4, 2, 2, '#091832');
    oval(ctx, 26, 0, 3, 2.8, '#ffdd49');
  } else {
    const glow = ctx.createRadialGradient(-4, 0, 0, -4, 0, 33 + sway * 4);
    glow.addColorStop(0, '#fff645db');
    glow.addColorStop(.45, '#ffe02966');
    glow.addColorStop(1, '#ffe02900');
    oval(ctx, -4, 0, 38, 38, glow);
    oval(ctx, 0, 0, 16, 8, '#ffe322');
    oval(ctx, -7, 0, 8, 6, '#ffffbb');
    oval(ctx, 0, -7, 11, 4.5, '#d5f9ffed', .45 + sway * .2);
    oval(ctx, 0, 7, 11, 4.5, '#d5f9ffed', -.45 - sway * .2);
    oval(ctx, 13, 0, 5, 5, '#182a50');
    stroke(ctx, '#fff36e', 1.3, p => {
      p.moveTo(13, -2);
      p.lineTo(21, -7);
      p.moveTo(13, 2);
      p.lineTo(21, 7);
    });
  }
  ctx.restore();
}

function lily(ctx, x, y, size, angle, flower) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  oval(ctx, 2, 5, 40, 34, '#0b252d64');
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.ellipse(0, 0, 38, 33, 0, .3, 5.85);
  ctx.closePath();
  const green = ctx.createLinearGradient(-24, -28, 20, 28);
  green.addColorStop(0, '#2b7181');
  green.addColorStop(1, '#155061');
  ctx.fillStyle = green;
  ctx.fill();
  for (let i = 0; i < 6; i += 1) {
    const theta = .7 + i * .95;
    stroke(ctx, '#86c8d230', 1, p => {
      p.moveTo(0, 0);
      p.quadraticCurveTo(Math.cos(theta - .22) * 14, Math.sin(theta - .22) * 12,
        Math.cos(theta) * 31, Math.sin(theta) * 28);
    });
  }
  if (flower) {
    ctx.save();
    ctx.translate(-13, -7);
    for (let n = 0; n < 8; n += 1) {
      ctx.rotate(Math.PI / 4);
      oval(ctx, 10, 0, 10, 4.5, n % 2 ? '#6189a7' : '#446690');
    }
    oval(ctx, 0, 0, 5, 5, '#8ca6ba');
    ctx.restore();
  }
  ctx.restore();
}

function drawBackground(ctx, toy, w, h) {
  const palette = {
    fish: ['#104b7c', '#09355f', '#061c3b'],
    mouse: ['#483a35', '#362a2a', '#201b22'],
    glow: ['#182653', '#0b1739', '#050b21'],
  }[toy];
  const gradient = ctx.createRadialGradient(w * .43, h * .4, 0, w * .43, h * .4, Math.max(w, h) * .73);
  palette.forEach((color, index) => gradient.addColorStop(index * .5, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  let seed = 471;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < w * h / 470; i += 1) {
    const x = random() * w;
    const y = random() * h;
    oval(ctx, x, y, random() * 1.3 + .3, .65, toy === 'glow' ? '#b6c8ef40' : '#f2f5cc25');
  }
  if (toy === 'fish') {
    for (let i = 0; i < 17; i += 1) {
      const x = random() * w;
      const y = random() * h;
      const r = 8 + random() * 46;
      stroke(ctx, '#84cfff28', 1, p => p.ellipse(x, y, r, r * .32, -.1, .12, 2.1));
      stroke(ctx, '#84cfff1f', 1, p => p.ellipse(x, y, r + 7, r * .32 + 4, -.1, 3, 4.45));
    }
    const scale = Math.max(.72, Math.min(1.25, w / 630));
    lily(ctx, w * .075, h * .16, scale * 1.05, .5, false);
    lily(ctx, w * .16, h * .20, scale * .68, 1.7, true);
    lily(ctx, w * .055, h * .37, scale * .55, -.8, false);
    lily(ctx, w * .91, h * .79, scale * 1.07, 3.2, true);
    lily(ctx, w * .99, h * .68, scale * .72, 2.6, false);
    lily(ctx, w * .84, h * .93, scale * .63, 1.3, false);
  } else if (toy === 'mouse') {
    for (let y = 38; y < h; y += 56) {
      stroke(ctx, '#100d1370', 2, p => {
        p.moveTo(0, y);
        p.lineTo(w, y);
        for (let x = 55 + (y % 3) * 60; x < w; x += 170) {
          p.moveTo(x, y);
          p.lineTo(x, Math.min(h, y + 56));
        }
      });
    }
    for (let i = 0; i < 32; i += 1) {
      const x = random() * w;
      const y = random() * h;
      stroke(ctx, '#cfaa8524', 1, p => p.ellipse(x, y, 8 + random() * 16, 2, 0, .4, 4.3));
    }
  } else {
    for (let i = 0; i < 22; i += 1) {
      const x = random() * w;
      const y = random() * h;
      oval(ctx, x, y, 1.7, 1.7, i % 3 ? '#90ace182' : '#bdd8ff82');
    }
    for (let i = 0; i < 44; i += 1) {
      const x = random() * w;
      const y = h + random() * 27;
      const length = 15 + random() * 46;
      const lean = (random() - .5) * 70;
      stroke(ctx, i % 2 ? '#213969' : '#172a51', 1.8, p => {
        p.moveTo(x, y);
        p.quadraticCurveTo(x + lean * .15, y - length * .6, x + lean, y - length);
      });
    }
  }
}
