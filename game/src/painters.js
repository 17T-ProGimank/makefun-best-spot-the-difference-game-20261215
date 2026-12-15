// Canvas prop painters: every object in the twin pictures is drawn from
// shapes here — no images, no fonts to load, nothing from the network.
// A prop is centred on (x, y) with `size` as its rough height in panel pixels.

const TAU = Math.PI * 2;

function circle(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

function ellipse(ctx, x, y, radiusX, radiusY, color, rotation = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, TAU);
  ctx.fill();
}

function box(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - width / 2, y - height / 2, width, height);
}

function roundBox(ctx, x, y, width, height, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - height / 2, width, height, radius);
  ctx.fill();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function starPath(ctx, x, y, outer, inner, points = 5, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = rotation + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function glowHalo(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 2, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
}

// Stripes or dots clipped loosely to the prop's bounding box.
function patternOverlay(ctx, x, y, size, pattern) {
  if (!pattern) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - size * 0.42, y - size * 0.5, size * 0.84, size);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(x + i * size * 0.22 - size * 0.045, y - size * 0.55, size * 0.09, size * 1.1);
  }
  ctx.restore();
}

const PAINTERS = {
  lantern(ctx, x, y, s, color, o) {
    if (o.lit) glowHalo(ctx, x, y, s * 1.15, 'rgba(255,190,80,0.55)');
    line(ctx, x, y - s * 0.72, x, y - s * 0.42, Math.max(2, s * 0.05), '#3a2c20');
    ellipse(ctx, x, y, s * 0.34, s * 0.44, o.lit ? color : '#6b6472');
    patternOverlay(ctx, x, y, s * 0.8, o.pattern);
    box(ctx, x, y - s * 0.46, s * 0.3, s * 0.1, '#3a2c20');
    box(ctx, x, y + s * 0.46, s * 0.3, s * 0.1, '#3a2c20');
    if (o.lit) circle(ctx, x, y, s * 0.13, '#fff3c4');
  },
  boat(ctx, x, y, s, color) {
    triangle(ctx, x, y - s * 0.55, x, y + s * 0.05, x + s * 0.42, y + s * 0.05, color);
    triangle(ctx, x - s * 0.06, y - s * 0.42, x - s * 0.06, y + s * 0.05, x - s * 0.34, y + s * 0.05, '#f4f1de');
    line(ctx, x, y - s * 0.58, x, y + s * 0.22, Math.max(2, s * 0.05), '#5c4030');
    ctx.fillStyle = '#8a5a3b';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.52, y + s * 0.14);
    ctx.lineTo(x + s * 0.52, y + s * 0.14);
    ctx.lineTo(x + s * 0.36, y + s * 0.42);
    ctx.lineTo(x - s * 0.36, y + s * 0.42);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x, y + s * 0.27, s * 0.07, '#ffd166');
  },
  pine(ctx, x, y, s, color) {
    box(ctx, x, y + s * 0.38, s * 0.12, s * 0.26, '#5c4030');
    const green = color === '#f4f1de' ? '#2f6f4e' : color;
    triangle(ctx, x, y - s * 0.55, x - s * 0.3, y - s * 0.05, x + s * 0.3, y - s * 0.05, green);
    triangle(ctx, x, y - s * 0.32, x - s * 0.4, y + s * 0.18, x + s * 0.4, y + s * 0.18, green);
    triangle(ctx, x, y - s * 0.08, x - s * 0.48, y + s * 0.4, x + s * 0.48, y + s * 0.4, green);
  },
  palm(ctx, x, y, s, color) {
    ctx.strokeStyle = '#8a5a3b';
    ctx.lineWidth = Math.max(3, s * 0.07);
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.5);
    ctx.quadraticCurveTo(x + s * 0.08, y, x + s * 0.22, y - s * 0.34);
    ctx.stroke();
    const green = color === '#f4f1de' ? '#2a9d8f' : color;
    for (let i = 0; i < 6; i++) {
      const angle = Math.PI * (0.05 + i * 0.17);
      line(ctx, x + s * 0.22, y - s * 0.34,
        x + s * 0.22 + Math.cos(angle) * s * 0.48,
        y - s * 0.34 - Math.sin(angle) * s * 0.3 + s * 0.1,
        Math.max(2, s * 0.045), green);
    }
    circle(ctx, x + s * 0.18, y - s * 0.28, s * 0.07, '#6b4a2a');
    circle(ctx, x + s * 0.28, y - s * 0.26, s * 0.06, '#6b4a2a');
  },
  house(ctx, x, y, s, color, o) {
    box(ctx, x, y + s * 0.16, s * 0.78, s * 0.56, '#f4ead8');
    triangle(ctx, x - s * 0.48, y - s * 0.1, x + s * 0.48, y - s * 0.1, x, y - s * 0.52, color);
    box(ctx, x + s * 0.26, y - s * 0.34, s * 0.13, s * 0.26, '#8a5a3b');
    roundBox(ctx, x, y + s * 0.28, s * 0.2, s * 0.34, s * 0.08, '#6b4a2a');
    circle(ctx, x + s * 0.05, y + s * 0.28, s * 0.025, '#ffd166');
    box(ctx, x - s * 0.26, y + s * 0.08, s * 0.17, s * 0.17, o.lit ? '#ffd166' : '#54607a');
    box(ctx, x + s * 0.26, y + s * 0.08, s * 0.17, s * 0.17, o.lit ? '#ffd166' : '#54607a');
  },
  window(ctx, x, y, s, color, o) {
    if (o.lit) glowHalo(ctx, x, y, s * 1.05, 'rgba(255,205,90,0.5)');
    roundBox(ctx, x, y, s * 0.72, s * 0.92, s * 0.1, '#4a3325');
    box(ctx, x, y, s * 0.58, s * 0.78, o.lit ? '#ffd166' : '#3d4a63');
    line(ctx, x, y - s * 0.39, x, y + s * 0.39, Math.max(2, s * 0.05), '#4a3325');
    line(ctx, x - s * 0.29, y, x + s * 0.29, y, Math.max(2, s * 0.05), '#4a3325');
    if (o.lit) circle(ctx, x - s * 0.14, y - s * 0.18, s * 0.07, '#fff3c4');
  },
  telescope(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y - s * 0.12);
    ctx.rotate(-0.62);
    roundBox(ctx, 0, 0, s * 0.95, s * 0.24, s * 0.1, color);
    box(ctx, s * 0.42, 0, s * 0.14, s * 0.3, '#ffd166');
    box(ctx, -s * 0.5, 0, s * 0.12, s * 0.16, '#3a2c20');
    ctx.restore();
    line(ctx, x, y, x - s * 0.34, y + s * 0.5, Math.max(3, s * 0.06), '#5c4030');
    line(ctx, x, y, x + s * 0.34, y + s * 0.5, Math.max(3, s * 0.06), '#5c4030');
    line(ctx, x, y, x, y + s * 0.5, Math.max(3, s * 0.06), '#5c4030');
    circle(ctx, x, y, s * 0.08, '#ffd166');
  },
  coral(ctx, x, y, s, color) {
    const branch = (bx, by, angle, length, width) => {
      const ex = bx + Math.cos(angle) * length;
      const ey = by + Math.sin(angle) * length;
      line(ctx, bx, by, ex, ey, width, color);
      circle(ctx, ex, ey, width * 0.62, color);
      if (length > s * 0.2) {
        branch(ex, ey, angle - 0.55, length * 0.68, width * 0.75);
        branch(ex, ey, angle + 0.5, length * 0.64, width * 0.75);
      }
    };
    branch(x, y + s * 0.48, -Math.PI / 2, s * 0.42, Math.max(4, s * 0.11));
  },
  flag(ctx, x, y, s, color, o) {
    line(ctx, x - s * 0.3, y - s * 0.55, x - s * 0.3, y + s * 0.55, Math.max(2, s * 0.05), '#5c4030');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.3, y - s * 0.55);
    ctx.quadraticCurveTo(x + s * 0.1, y - s * 0.44, x + s * 0.5, y - s * 0.34);
    ctx.quadraticCurveTo(x + s * 0.1, y - s * 0.2, x - s * 0.3, y - s * 0.12);
    ctx.closePath();
    ctx.fill();
    if (o.pattern) {
      circle(ctx, x - s * 0.08, y - s * 0.34, s * 0.07, 'rgba(255,255,255,0.8)');
      circle(ctx, x + s * 0.18, y - s * 0.32, s * 0.055, 'rgba(255,255,255,0.8)');
    }
  },
  book(ctx, x, y, s, color, o) {
    roundBox(ctx, x, y, s * 0.62, s * 0.88, s * 0.05, color);
    box(ctx, x - s * 0.2, y, s * 0.1, s * 0.88, 'rgba(0,0,0,0.22)');
    box(ctx, x + s * 0.05, y - s * 0.24, s * 0.34, s * 0.07, '#f4f1de');
    box(ctx, x + s * 0.05, y - s * 0.1, s * 0.34, s * 0.05, 'rgba(244,241,222,0.7)');
    if (o.pattern) {
      ctx.fillStyle = '#ffd166';
      starPath(ctx, x + s * 0.05, y + s * 0.18, s * 0.13, s * 0.055);
      ctx.fill();
    }
  },
  camel(ctx, x, y, s, color) {
    const body = '#d9a05b';
    void color;
    ellipse(ctx, x, y, s * 0.42, s * 0.24, body);
    ellipse(ctx, x - s * 0.08, y - s * 0.24, s * 0.2, s * 0.17, body);
    line(ctx, x + s * 0.36, y - s * 0.08, x + s * 0.52, y - s * 0.42, Math.max(4, s * 0.13), body);
    ellipse(ctx, x + s * 0.58, y - s * 0.46, s * 0.14, s * 0.09, body, 0.3);
    circle(ctx, x + s * 0.56, y - s * 0.5, s * 0.025, '#2c1f14');
    for (const legX of [-0.3, -0.16, 0.2, 0.34]) {
      line(ctx, x + s * legX, y + s * 0.18, x + s * legX, y + s * 0.52, Math.max(3, s * 0.07), body);
    }
    roundBox(ctx, x - s * 0.08, y - s * 0.36, s * 0.3, s * 0.14, s * 0.05, '#c1666b');
    line(ctx, x - s * 0.44, y - s * 0.05, x - s * 0.52, y + s * 0.3, Math.max(2, s * 0.04), body);
  },
  star(ctx, x, y, s, color, o) {
    if (o.lit) glowHalo(ctx, x, y, s * 1.2, 'rgba(255,230,150,0.45)');
    ctx.fillStyle = o.lit ? color : '#7a8296';
    starPath(ctx, x, y, s * 0.5, s * 0.21);
    ctx.fill();
  },
  moon(ctx, x, y, s, color) {
    glowHalo(ctx, x, y, s * 1.05, 'rgba(240,240,200,0.35)');
    circle(ctx, x, y, s * 0.42, '#f7ead0');
    circle(ctx, x + s * 0.2, y - s * 0.1, s * 0.36, 'rgba(30,40,80,0.0)');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.restore();
    circle(ctx, x - s * 0.12, y + s * 0.1, s * 0.07, 'rgba(190,170,130,0.55)');
    circle(ctx, x + s * 0.14, y - s * 0.16, s * 0.05, 'rgba(190,170,130,0.55)');
    void color;
  },
  sun(ctx, x, y, s, color) {
    glowHalo(ctx, x, y, s * 1.25, 'rgba(255,190,80,0.5)');
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TAU;
      line(ctx, x + Math.cos(angle) * s * 0.42, y + Math.sin(angle) * s * 0.42,
        x + Math.cos(angle) * s * 0.6, y + Math.sin(angle) * s * 0.6,
        Math.max(3, s * 0.07), '#ffb703');
    }
    circle(ctx, x, y, s * 0.38, '#ffd166');
    void color;
    circle(ctx, x - s * 0.12, y - s * 0.05, s * 0.04, '#8a5a1b');
    circle(ctx, x + s * 0.12, y - s * 0.05, s * 0.04, '#8a5a1b');
  },
  barrel(ctx, x, y, s, color) {
    roundBox(ctx, x, y, s * 0.62, s * 0.86, s * 0.16, '#9a6a42');
    box(ctx, x, y - s * 0.26, s * 0.64, s * 0.09, '#5c4030');
    box(ctx, x, y + s * 0.26, s * 0.64, s * 0.09, '#5c4030');
    ellipse(ctx, x, y - s * 0.43, s * 0.31, s * 0.09, color);
  },
  crate(ctx, x, y, s, color) {
    box(ctx, x, y, s * 0.8, s * 0.8, '#b0824f');
    ctx.strokeStyle = '#7a5636';
    ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.strokeRect(x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.8);
    line(ctx, x - s * 0.4, y - s * 0.4, x + s * 0.4, y + s * 0.4, Math.max(2, s * 0.05), '#7a5636');
    line(ctx, x + s * 0.4, y - s * 0.4, x - s * 0.4, y + s * 0.4, Math.max(2, s * 0.05), '#7a5636');
    circle(ctx, x, y, s * 0.09, color);
  },
  flower(ctx, x, y, s, color, o) {
    line(ctx, x, y + s * 0.5, x, y - s * 0.05, Math.max(2, s * 0.06), '#2f7a4d');
    ellipse(ctx, x - s * 0.14, y + s * 0.22, s * 0.16, s * 0.07, '#3d9963', -0.6);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * TAU;
      ellipse(ctx, x + Math.cos(angle) * s * 0.2, y - s * 0.22 + Math.sin(angle) * s * 0.2,
        s * 0.16, s * 0.1, color, angle);
    }
    circle(ctx, x, y - s * 0.22, s * 0.12, o.pattern ? '#ffd166' : '#f4f1de');
  },
  mushroom(ctx, x, y, s, color, o) {
    roundBox(ctx, x, y + s * 0.24, s * 0.34, s * 0.5, s * 0.12, '#f4ead8');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.02, s * 0.48, s * 0.34, 0, Math.PI, TAU);
    ctx.fill();
    if (o.pattern) {
      circle(ctx, x - s * 0.2, y - s * 0.2, s * 0.07, 'rgba(255,255,255,0.85)');
      circle(ctx, x + s * 0.14, y - s * 0.28, s * 0.055, 'rgba(255,255,255,0.85)');
      circle(ctx, x + s * 0.3, y - s * 0.1, s * 0.045, 'rgba(255,255,255,0.85)');
    }
    if (o.lit) glowHalo(ctx, x, y - s * 0.1, s * 0.85, 'rgba(160,255,200,0.3)');
  },
  clock(ctx, x, y, s, color) {
    circle(ctx, x, y, s * 0.46, '#4a3325');
    circle(ctx, x, y, s * 0.39, '#f7ead0');
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU;
      circle(ctx, x + Math.cos(angle) * s * 0.32, y + Math.sin(angle) * s * 0.32, s * 0.022, '#4a3325');
    }
    line(ctx, x, y, x + s * 0.18, y - s * 0.2, Math.max(3, s * 0.05), '#2c1f14');
    line(ctx, x, y, x - s * 0.08, y - s * 0.3, Math.max(2, s * 0.04), color);
    circle(ctx, x, y, s * 0.05, color);
    triangle(ctx, x - s * 0.3, y - s * 0.44, x + s * 0.3, y - s * 0.44, x, y - s * 0.68, '#4a3325');
  },
  umbrella(ctx, x, y, s, color, o) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.05, s * 0.55, s * 0.34, 0, Math.PI, TAU);
    ctx.fill();
    if (o.pattern) {
      // White polka dots across the canopy; the plain twin has none.
      for (const [dotX, dotY, dotR] of [[-0.34, -0.14, 0.07], [-0.12, -0.26, 0.08], [0.12, -0.26, 0.08], [0.34, -0.14, 0.07], [0, -0.1, 0.07]]) {
        circle(ctx, x + dotX * s, y + dotY * s, dotR * s, 'rgba(255,255,255,0.85)');
      }
    }
    line(ctx, x, y - s * 0.4, x, y + s * 0.42, Math.max(2, s * 0.05), '#5c4030');
    ctx.strokeStyle = '#5c4030';
    ctx.lineWidth = Math.max(2, s * 0.05);
    ctx.beginPath();
    ctx.arc(x + s * 0.09, y + s * 0.42, s * 0.09, Math.PI, TAU);
    ctx.stroke();
  },
  fish(ctx, x, y, s, color, o) {
    ellipse(ctx, x, y, s * 0.42, s * 0.24, color);
    triangle(ctx, x - s * 0.36, y, x - s * 0.62, y - s * 0.26, x - s * 0.62, y + s * 0.26, color);
    if (o.pattern) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.42, s * 0.24, 0, 0, TAU);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(x - s * 0.08, y - s * 0.26, s * 0.11, s * 0.52);
      ctx.fillRect(x + s * 0.14, y - s * 0.26, s * 0.11, s * 0.52);
      ctx.restore();
    }
    circle(ctx, x + s * 0.26, y - s * 0.05, s * 0.045, '#14304a');
    triangle(ctx, x - s * 0.05, y - s * 0.2, x + s * 0.12, y - s * 0.38, x + s * 0.16, y - s * 0.16, color);
  },
  shell(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.42, s * 0.36, 0, Math.PI, TAU);
    ctx.fill();
    for (let i = -2; i <= 2; i++) {
      line(ctx, x, y + s * 0.05, x + i * s * 0.17, y - s * 0.32, Math.max(2, s * 0.035), 'rgba(120,80,60,0.5)');
    }
    ellipse(ctx, x, y + s * 0.08, s * 0.3, s * 0.1, '#f4ead8');
  },
  tent(ctx, x, y, s, color, o) {
    triangle(ctx, x - s * 0.55, y + s * 0.45, x + s * 0.55, y + s * 0.45, x, y - s * 0.5, color);
    if (o.pattern) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y + s * 0.45);
      ctx.lineTo(x + s * 0.55, y + s * 0.45);
      ctx.lineTo(x, y - s * 0.5);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x - s * 0.55, y + s * 0.12, s * 1.1, s * 0.13);
      ctx.fillRect(x - s * 0.55, y - s * 0.18, s * 1.1, s * 0.11);
      ctx.restore();
    }
    triangle(ctx, x - s * 0.18, y + s * 0.45, x + s * 0.18, y + s * 0.45, x, y - s * 0.08, '#3a2c20');
    line(ctx, x, y - s * 0.5, x, y - s * 0.66, Math.max(2, s * 0.04), '#5c4030');
    triangle(ctx, x, y - s * 0.66, x, y - s * 0.5, x + s * 0.2, y - s * 0.58, '#ffd166');
  },
  cactus(ctx, x, y, s, color) {
    const green = color === '#f4f1de' || color === '#ffd166' ? '#2a9d6e' : color;
    roundBox(ctx, x, y, s * 0.3, s * 0.95, s * 0.15, green);
    roundBox(ctx, x - s * 0.3, y - s * 0.08, s * 0.18, s * 0.44, s * 0.09, green);
    roundBox(ctx, x + s * 0.3, y + s * 0.02, s * 0.18, s * 0.36, s * 0.09, green);
    circle(ctx, x, y - s * 0.52, s * 0.09, '#ef476f');
  },
  snowman(ctx, x, y, s, color) {
    circle(ctx, x, y + s * 0.28, s * 0.32, '#ffffff');
    circle(ctx, x, y - s * 0.14, s * 0.23, '#ffffff');
    circle(ctx, x, y - s * 0.44, s * 0.16, '#ffffff');
    triangle(ctx, x, y - s * 0.44, x + s * 0.26, y - s * 0.4, x, y - s * 0.36, '#f28c28');
    circle(ctx, x - s * 0.05, y - s * 0.5, s * 0.025, '#223');
    circle(ctx, x + s * 0.06, y - s * 0.5, s * 0.025, '#223');
    box(ctx, x, y - s * 0.3, s * 0.3, s * 0.09, color);
    line(ctx, x - s * 0.2, y - s * 0.16, x - s * 0.48, y - s * 0.34, Math.max(2, s * 0.04), '#6b4a2a');
    line(ctx, x + s * 0.2, y - s * 0.16, x + s * 0.48, y - s * 0.3, Math.max(2, s * 0.04), '#6b4a2a');
    circle(ctx, x, y - s * 0.12, s * 0.03, '#223');
    circle(ctx, x, y + s * 0.02, s * 0.03, '#223');
  },
  gift(ctx, x, y, s, color, o) {
    box(ctx, x, y + s * 0.08, s * 0.68, s * 0.62, color);
    if (o.pattern) {
      box(ctx, x, y + s * 0.08, s * 0.14, s * 0.62, 'rgba(255,255,255,0.75)');
      box(ctx, x, y + s * 0.08, s * 0.68, s * 0.12, 'rgba(255,255,255,0.75)');
    }
    box(ctx, x, y - s * 0.28, s * 0.76, s * 0.16, color);
    ellipse(ctx, x - s * 0.13, y - s * 0.44, s * 0.14, s * 0.08, '#ffd166', -0.5);
    ellipse(ctx, x + s * 0.13, y - s * 0.44, s * 0.14, s * 0.08, '#ffd166', 0.5);
  },
  cloud(ctx, x, y, s, color) {
    const puff = color === '#ffd166' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.82)';
    ellipse(ctx, x, y, s * 0.5, s * 0.26, puff);
    circle(ctx, x - s * 0.26, y + s * 0.02, s * 0.22, puff);
    circle(ctx, x + s * 0.24, y, s * 0.26, puff);
    circle(ctx, x, y - s * 0.16, s * 0.28, puff);
  },
  bird(ctx, x, y, s, color) {
    ctx.strokeStyle = color === '#f4f1de' ? '#33415c' : color;
    ctx.lineWidth = Math.max(2, s * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x - s * 0.24, y, s * 0.26, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.24, y, s * 0.26, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  },
  grass(ctx, x, y, s, color) {
    const green = color === '#f4f1de' ? '#3d9963' : color;
    for (let i = -2; i <= 2; i++) {
      line(ctx, x + i * s * 0.12, y + s * 0.3, x + i * s * 0.2, y - s * (0.28 + Math.abs(i) * -0.04),
        Math.max(2, s * 0.07), green);
    }
  },
  stone(ctx, x, y, s, color) {
    ellipse(ctx, x, y, s * 0.42, s * 0.28, '#8d99ae');
    ellipse(ctx, x - s * 0.1, y - s * 0.1, s * 0.2, s * 0.11, 'rgba(255,255,255,0.35)');
    void color;
  },
  bubble(ctx, x, y, s) {
    ctx.strokeStyle = 'rgba(200,240,255,0.85)';
    ctx.lineWidth = Math.max(1.5, s * 0.07);
    ctx.beginPath();
    ctx.arc(x, y, s * 0.42, 0, TAU);
    ctx.stroke();
    circle(ctx, x - s * 0.15, y - s * 0.16, s * 0.09, 'rgba(255,255,255,0.8)');
  },
  jar(ctx, x, y, s, color, o) {
    ellipse(ctx, x, y + s * 0.08, s * 0.34, s * 0.42, color);
    box(ctx, x, y - s * 0.36, s * 0.34, s * 0.16, '#5c4030');
    if (o.pattern) box(ctx, x, y + s * 0.08, s * 0.68, s * 0.12, 'rgba(255,255,255,0.55)');
    ellipse(ctx, x - s * 0.13, y - s * 0.08, s * 0.08, s * 0.18, 'rgba(255,255,255,0.4)', 0.3);
  },
  teapot(ctx, x, y, s, color) {
    ellipse(ctx, x, y + s * 0.08, s * 0.4, s * 0.32, color);
    triangle(ctx, x + s * 0.34, y, x + s * 0.62, y - s * 0.26, x + s * 0.44, y + s * 0.16, color);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, s * 0.08);
    ctx.beginPath();
    ctx.arc(x - s * 0.44, y, s * 0.18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    circle(ctx, x, y - s * 0.3, s * 0.09, '#ffd166');
    box(ctx, x, y - s * 0.22, s * 0.36, s * 0.09, 'rgba(0,0,0,0.18)');
  },
  key(ctx, x, y, s, color) {
    ctx.strokeStyle = color === '#f4f1de' ? '#e8b64c' : color;
    ctx.lineWidth = Math.max(3, s * 0.1);
    ctx.beginPath();
    ctx.arc(x - s * 0.26, y, s * 0.2, 0, TAU);
    ctx.stroke();
    line(ctx, x - s * 0.08, y, x + s * 0.46, y, Math.max(3, s * 0.1), ctx.strokeStyle);
    line(ctx, x + s * 0.3, y, x + s * 0.3, y + s * 0.2, Math.max(3, s * 0.09), ctx.strokeStyle);
    line(ctx, x + s * 0.46, y, x + s * 0.46, y + s * 0.26, Math.max(3, s * 0.09), ctx.strokeStyle);
  },
  balloon(ctx, x, y, s, color, o) {
    ellipse(ctx, x, y - s * 0.14, s * 0.34, s * 0.42, color);
    patternOverlay(ctx, x, y - s * 0.14, s * 0.8, o.pattern);
    triangle(ctx, x - s * 0.07, y + s * 0.28, x + s * 0.07, y + s * 0.28, x, y + s * 0.4, color);
    ctx.strokeStyle = 'rgba(40,40,60,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.4);
    ctx.quadraticCurveTo(x + s * 0.12, y + s * 0.62, x - s * 0.04, y + s * 0.85);
    ctx.stroke();
    ellipse(ctx, x - s * 0.13, y - s * 0.3, s * 0.08, s * 0.15, 'rgba(255,255,255,0.5)', 0.4);
  },
  anchor(ctx, x, y, s, color) {
    const iron = color === '#f4f1de' ? '#54607a' : color;
    ctx.strokeStyle = iron;
    ctx.lineWidth = Math.max(3, s * 0.09);
    ctx.beginPath();
    ctx.arc(x, y - s * 0.38, s * 0.13, 0, TAU);
    ctx.stroke();
    line(ctx, x, y - s * 0.25, x, y + s * 0.42, Math.max(3, s * 0.09), iron);
    line(ctx, x - s * 0.28, y - s * 0.08, x + s * 0.28, y - s * 0.08, Math.max(3, s * 0.08), iron);
    ctx.beginPath();
    ctx.arc(x, y + s * 0.05, s * 0.38, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    triangle(ctx, x - s * 0.44, y + s * 0.22, x - s * 0.24, y + s * 0.3, x - s * 0.4, y + s * 0.44, iron);
    triangle(ctx, x + s * 0.44, y + s * 0.22, x + s * 0.24, y + s * 0.3, x + s * 0.4, y + s * 0.44, iron);
  },
  wheel(ctx, x, y, s, color, o) {
    ctx.strokeStyle = o.lit ? color : '#6b6472';
    ctx.lineWidth = Math.max(3, s * 0.035);
    ctx.beginPath();
    ctx.arc(x, y, s * 0.46, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TAU;
      const gx = x + Math.cos(angle) * s * 0.46;
      const gy = y + Math.sin(angle) * s * 0.46;
      line(ctx, x, y, gx, gy, Math.max(2, s * 0.025), ctx.strokeStyle);
      roundBox(ctx, gx, gy + s * 0.05, s * 0.13, s * 0.11, s * 0.03,
        ['#ef476f', '#ffd166', '#2ec4b6', '#f4f1de'][i % 4]);
    }
    circle(ctx, x, y, s * 0.07, '#ffd166');
    line(ctx, x, y, x - s * 0.3, y + s * 0.62, Math.max(3, s * 0.04), '#54607a');
    line(ctx, x, y, x + s * 0.3, y + s * 0.62, Math.max(3, s * 0.04), '#54607a');
  },
  sign(ctx, x, y, s, color, o) {
    line(ctx, x - s * 0.32, y + s * 0.1, x - s * 0.32, y + s * 0.62, Math.max(3, s * 0.07), '#5c4030');
    line(ctx, x + s * 0.32, y + s * 0.1, x + s * 0.32, y + s * 0.62, Math.max(3, s * 0.07), '#5c4030');
    roundBox(ctx, x, y - s * 0.08, s * 1.25, s * 0.52, s * 0.09, '#7a5636');
    roundBox(ctx, x, y - s * 0.08, s * 1.13, s * 0.42, s * 0.07, '#f4ead8');
    ctx.fillStyle = '#3a2c20';
    ctx.font = `900 ${Math.round(s * 0.3)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.text || '???', x, y - s * 0.07);
    void color;
  },
  snowflake(ctx, x, y, s) {
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = Math.max(1.5, s * 0.09);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI;
      line(ctx, x - Math.cos(angle) * s * 0.42, y - Math.sin(angle) * s * 0.42,
        x + Math.cos(angle) * s * 0.42, y + Math.sin(angle) * s * 0.42,
        Math.max(1.5, s * 0.09), 'rgba(255,255,255,0.92)');
    }
    circle(ctx, x, y, s * 0.08, '#ffffff');
  },
  leaf(ctx, x, y, s, color, o) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.flip ? 0.7 : -0.7);
    ctx.fillStyle = color === '#f4f1de' ? '#3d9963' : color;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.2, s * 0.46, 0, 0, TAU);
    ctx.fill();
    line(ctx, 0, -s * 0.46, 0, s * 0.52, Math.max(2, s * 0.05), 'rgba(20,60,35,0.6)');
    ctx.restore();
  },
  butterfly(ctx, x, y, s, color, o) {
    ellipse(ctx, x - s * 0.26, y - s * 0.14, s * 0.27, s * 0.18, color, -0.6);
    ellipse(ctx, x + s * 0.26, y - s * 0.14, s * 0.27, s * 0.18, color, 0.6);
    ellipse(ctx, x - s * 0.22, y + s * 0.16, s * 0.2, s * 0.13, color, 0.5);
    ellipse(ctx, x + s * 0.22, y + s * 0.16, s * 0.2, s * 0.13, color, -0.5);
    if (o.pattern) {
      circle(ctx, x - s * 0.28, y - s * 0.16, s * 0.06, '#fff');
      circle(ctx, x + s * 0.28, y - s * 0.16, s * 0.06, '#fff');
    }
    ellipse(ctx, x, y, s * 0.07, s * 0.3, '#3a2c20');
    line(ctx, x, y - s * 0.28, x - s * 0.18, y - s * 0.48, 2, '#3a2c20');
    line(ctx, x, y - s * 0.28, x + s * 0.18, y - s * 0.48, 2, '#3a2c20');
  },
  jellyfish(ctx, x, y, s, color, o) {
    if (o.lit) glowHalo(ctx, x, y, s * 1.0, 'rgba(255,160,200,0.35)');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.08, s * 0.4, s * 0.34, 0, Math.PI, TAU);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, s * 0.05);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * s * 0.15, y - s * 0.06);
      ctx.quadraticCurveTo(x + i * s * 0.2, y + s * 0.24, x + i * s * 0.12, y + s * 0.5);
      ctx.stroke();
    }
    circle(ctx, x - s * 0.12, y - s * 0.2, s * 0.05, 'rgba(255,255,255,0.7)');
  },
  crab(ctx, x, y, s, color) {
    const shell = color === '#f4f1de' ? '#e4572e' : color;
    ellipse(ctx, x, y, s * 0.36, s * 0.24, shell);
    circle(ctx, x - s * 0.48, y - s * 0.2, s * 0.16, shell);
    circle(ctx, x + s * 0.48, y - s * 0.2, s * 0.16, shell);
    circle(ctx, x - s * 0.12, y - s * 0.26, s * 0.055, '#fff');
    circle(ctx, x + s * 0.12, y - s * 0.26, s * 0.055, '#fff');
    circle(ctx, x - s * 0.12, y - s * 0.26, s * 0.028, '#223');
    circle(ctx, x + s * 0.12, y - s * 0.26, s * 0.028, '#223');
    for (const sideSign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        line(ctx, x + sideSign * s * 0.3, y + s * 0.12,
          x + sideSign * s * (0.5 + i * 0.06), y + s * (0.3 + i * 0.08),
          Math.max(2, s * 0.05), shell);
      }
    }
  },
  owl(ctx, x, y, s, color) {
    ellipse(ctx, x, y, s * 0.32, s * 0.42, color === '#f4f1de' ? '#8a5a3b' : color);
    ellipse(ctx, x, y + s * 0.16, s * 0.2, s * 0.24, '#f4ead8');
    triangle(ctx, x - s * 0.3, y - s * 0.3, x - s * 0.12, y - s * 0.3, x - s * 0.28, y - s * 0.52, color === '#f4f1de' ? '#8a5a3b' : color);
    triangle(ctx, x + s * 0.3, y - s * 0.3, x + s * 0.12, y - s * 0.3, x + s * 0.28, y - s * 0.52, color === '#f4f1de' ? '#8a5a3b' : color);
    circle(ctx, x - s * 0.13, y - s * 0.16, s * 0.11, '#fff');
    circle(ctx, x + s * 0.13, y - s * 0.16, s * 0.11, '#fff');
    circle(ctx, x - s * 0.13, y - s * 0.16, s * 0.05, '#223');
    circle(ctx, x + s * 0.13, y - s * 0.16, s * 0.05, '#223');
    triangle(ctx, x - s * 0.05, y - s * 0.04, x + s * 0.05, y - s * 0.04, x, y + s * 0.05, '#f28c28');
  },
  cat(ctx, x, y, s, color) {
    const fur = '#e8a04c'; // ginger, whatever the scene accent is
    void color;
    ellipse(ctx, x, y + s * 0.16, s * 0.34, s * 0.26, fur);
    circle(ctx, x - s * 0.24, y - s * 0.18, s * 0.21, fur);
    triangle(ctx, x - s * 0.42, y - s * 0.3, x - s * 0.3, y - s * 0.3, x - s * 0.4, y - s * 0.52, fur);
    triangle(ctx, x - s * 0.2, y - s * 0.34, x - s * 0.08, y - s * 0.3, x - s * 0.12, y - s * 0.54, fur);
    circle(ctx, x - s * 0.3, y - s * 0.2, s * 0.03, '#223');
    circle(ctx, x - s * 0.16, y - s * 0.2, s * 0.03, '#223');
    ctx.strokeStyle = fur;
    ctx.lineWidth = Math.max(3, s * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + s * 0.3, y + s * 0.24);
    ctx.quadraticCurveTo(x + s * 0.56, y + s * 0.1, x + s * 0.5, y - s * 0.3);
    ctx.stroke();
    box(ctx, x - s * 0.2, y + s * 0.42, s * 0.1, s * 0.18, fur);
    box(ctx, x + s * 0.16, y + s * 0.42, s * 0.1, s * 0.18, fur);
  },
  wave(ctx, x, y, s, color) {
    ctx.strokeStyle = 'rgba(220,245,255,0.55)';
    ctx.lineWidth = Math.max(2, s * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x - s * 0.22, y, s * 0.22, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.22, y, s * 0.22, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    void color;
  },
};

export const PROP_TYPES = Object.keys(PAINTERS);

// Draw one prop; `options` carries flip/lit/pattern/text for hero variants.
export function drawProp(ctx, type, x, y, size, color, options = {}) {
  const painter = PAINTERS[type] || PAINTERS.star;
  const merged = { flip: false, lit: true, pattern: true, text: '', ...options };
  ctx.save();
  if (merged.flip) {
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    ctx.translate(-x, -y);
  }
  painter(ctx, x, y, size, color, merged);
  ctx.restore();
}
