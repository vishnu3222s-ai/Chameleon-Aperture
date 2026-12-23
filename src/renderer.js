import { PALETTE } from "./levels.js";

const W = 1200;
const H = 700;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.time = 0;
    this.vines = Array.from({ length: 17 }, (_, index) => ({
      x: (index * 83 + 17) % W,
      phase: index * 1.7,
      length: 90 + (index * 59) % 190,
      hue: index % 3
    }));
  }

  render(game, dt) {
    this.time += Math.min(dt, 0.05);
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    this.drawJungle(ctx, game);
    if (game.levelDefinition && game.state !== "menu" && game.state !== "levels" && game.state !== "tutorial") {
      this.drawRails(ctx, game);
      this.drawSilhouettes(ctx, game);
      this.drawPredators(ctx, game);
      this.drawApertures(ctx, game);
      this.drawParticles(ctx, game);
      this.drawLightFalloff(ctx, game);
    } else {
      this.drawJungleMotif(ctx);
    }
    if (game.state === "menu") this.drawMenuParticles(ctx);
  }

  drawJungle(ctx, game) {
    const level = game.levelDefinition;
    const urgency = level && (game.state === "playing" || game.state === "pause") ? 1 - game.lighting.intensity : 0;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#102e2a");
    bg.addColorStop(0.52, urgency > 0.7 ? "#132b27" : "#153b31");
    bg.addColorStop(1, "#071d20");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(590, 315, 20, 590, 315, 510);
    glow.addColorStop(0, `rgba(93, 179, 108, ${0.19 - urgency * 0.09})`);
    glow.addColorStop(1, "rgba(12, 31, 31, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    for (let layer = 0; layer < 3; layer += 1) {
      ctx.fillStyle = ["rgba(5, 23, 24, .26)", "rgba(6, 26, 24, .28)", "rgba(6, 23, 25, .48)"][layer];
      ctx.beginPath();
      const base = 570 + layer * 50;
      ctx.moveTo(0, H);
      ctx.lineTo(0, base);
      for (let x = 0; x <= W; x += 35) {
        const sway = Math.sin(x * 0.018 + this.time * (0.25 + layer * 0.08) + layer) * (18 + layer * 7);
        ctx.lineTo(x, base + sway + Math.sin(x * 0.052 + layer) * 9);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    this.drawVines(ctx);
    this.drawLeaves(ctx);
    this.drawFireflies(ctx, game);
    ctx.fillStyle = "rgba(5, 19, 20, .14)";
    ctx.fillRect(0, 0, W, H);
    const vignette = ctx.createRadialGradient(W / 2, H / 2, 170, W / 2, H / 2, 700);
    vignette.addColorStop(0, "rgba(1, 13, 14, 0)");
    vignette.addColorStop(1, `rgba(1, 11, 13, ${0.32 + urgency * 0.15})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  drawVines(ctx) {
    for (const vine of this.vines) {
      const sway = Math.sin(this.time * 0.45 + vine.phase) * 14;
      const hue = ["#387d54", "#5a8b43", "#267966"][vine.hue];
      ctx.strokeStyle = hue;
      ctx.globalAlpha = 0.48;
      ctx.lineWidth = 2 + vine.hue;
      ctx.beginPath();
      ctx.moveTo(vine.x, -15);
      ctx.bezierCurveTo(vine.x + sway, vine.length * 0.34, vine.x - sway, vine.length * 0.62, vine.x + Math.sin(this.time * 0.33 + vine.phase) * 8, vine.length);
      ctx.stroke();
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i += 1) {
        const y = vine.length * (0.2 + i * 0.18);
        const x = vine.x + Math.sin(this.time * 0.45 + vine.phase) * (y / vine.length) * 14;
        this.leaf(ctx, x, y, (i % 2 ? 1 : -1) * (0.4 + vine.hue * 0.08), 0.62, hue, 0.68);
      }
    }
  }

  drawLeaves(ctx) {
    for (let i = 0; i < 38; i += 1) {
      const x = (i * 197 + 31) % W;
      const y = 35 + (i * 83) % 285;
      const sway = Math.sin(this.time * 0.22 + i) * 8;
      const color = i % 4 === 0 ? "#9ab952" : i % 3 === 0 ? "#3d8c62" : "#28684e";
      this.leaf(ctx, x + sway, y, Math.sin(i * 19) * 1.2, 0.48 + (i % 4) * 0.1, color, 0.42);
    }
  }

  leaf(ctx, x, y, angle, scale, color, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22 * scale, -15 * scale, 37 * scale, 0);
    ctx.quadraticCurveTo(19 * scale, 18 * scale, 0, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(198, 239, 141, .25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2 * scale, 0);
    ctx.lineTo(32 * scale, 0);
    ctx.stroke();
    ctx.restore();
  }

  drawFireflies(ctx, game) {
    const count = game.levelDefinition?.predators ? 17 : 25;
    for (let i = 0; i < count; i += 1) {
      const x = (i * 173 + Math.sin(this.time * 0.22 + i) * 31 + W) % W;
      const y = 80 + (i * 107) % 450 + Math.cos(this.time * 0.3 + i * 4) * 12;
      const alpha = 0.16 + (Math.sin(this.time * 1.4 + i * 2) + 1) * 0.17;
      ctx.fillStyle = i % 4 === 0 ? `rgba(255, 192, 106, ${alpha})` : `rgba(170, 255, 150, ${alpha})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.fillStyle;
      ctx.beginPath();
      ctx.arc(x, y, i % 4 === 0 ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  drawJungleMotif(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "rgba(164, 242, 125, .32)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(848, 347, 215 + Math.sin(this.time) * 7, 0, Math.PI * 2);
    ctx.arc(848, 347, 165, 0, Math.PI * 2);
    ctx.stroke();
    ctx.translate(848, 347);
    ctx.rotate(this.time * 0.1);
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(70, -44, 142, 0);
      ctx.quadraticCurveTo(70, 44, 0, 0);
      ctx.fillStyle = "rgba(102, 192, 94, .08)";
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRails(ctx, game) {
    for (const rail of game.rails) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(130, 224, 142, .12)";
      ctx.lineWidth = 16;
      ctx.beginPath();
      rail.points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.stroke();
      ctx.strokeStyle = "rgba(182, 232, 153, .52)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      rail.points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.stroke();
      ctx.setLineDash([]);
      for (const point of rail.points) {
        ctx.fillStyle = "rgba(201, 239, 162, .46)";
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawSilhouettes(ctx, game) {
    for (const target of game.targets) {
      if (target.captured) continue;
      const matchingNode = game.nodes.find((node) => this.inBeam(node, target) && node.charge === target.color);
      const color = PALETTE[target.color];
      const sharpness = matchingNode ? Math.max(0.2, 1 - Math.abs(Math.hypot(target.x - matchingNode.position.x, target.y - matchingNode.position.y) - matchingNode.focus) / 75) : 0;
      const alpha = matchingNode ? 0.42 + sharpness * 0.53 : 0.12;
      ctx.save();
      ctx.translate(target.x, target.y);
      ctx.globalAlpha = alpha;
      if (matchingNode) {
        ctx.shadowBlur = 12 + sharpness * 14;
        ctx.shadowColor = color.glow;
        ctx.fillStyle = color.color;
      } else {
        ctx.fillStyle = "#b8d2ba";
      }
      ctx.beginPath();
      ctx.ellipse(0, 3, 13, 23, 0, 0, Math.PI * 2);
      ctx.moveTo(-10, -5);
      ctx.quadraticCurveTo(-16, -24, -10, -23);
      ctx.quadraticCurveTo(-2, -19, 0, -13);
      ctx.quadraticCurveTo(5, -26, 11, -22);
      ctx.quadraticCurveTo(17, -16, 10, -4);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 5, 7, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(5, 25, 24, .56)";
      ctx.fill();
      ctx.restore();
      if (matchingNode && sharpness > 0.25) {
        ctx.strokeStyle = color.color;
        ctx.globalAlpha = 0.3 + sharpness * 0.55;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(target.x, target.y, 28 + Math.sin(this.time * 6 + target.id) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  inBeam(node, target) {
    const dx = target.x - node.position.x;
    const dy = target.y - node.position.y;
    const distance = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const delta = Math.atan2(Math.sin(angle - node.angle), Math.cos(angle - node.angle));
    return distance >= 50 && distance <= 300 && Math.abs(delta) < 0.3;
  }

  drawApertures(ctx, game) {
    for (const node of game.nodes) {
      const { x, y } = node.position;
      const color = PALETTE[node.charge];
      const selected = node === game.selectedNode;
      const radius = selected ? 25 : 21;
      const beamX = x + Math.cos(node.angle) * node.focus;
      const beamY = y + Math.sin(node.angle) * node.focus;
      const gradient = ctx.createLinearGradient(x, y, beamX, beamY);
      gradient.addColorStop(0, `${color.color}33`);
      gradient.addColorStop(1, `${color.color}00`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 30 + node.focus * 0.05;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(node.angle) * Math.min(300, node.focus + 85), y + Math.sin(node.angle) * Math.min(300, node.focus + 85));
      ctx.stroke();

      ctx.save();
      ctx.translate(x, y);
      ctx.shadowBlur = selected ? 25 : 14;
      ctx.shadowColor = color.glow;
      ctx.strokeStyle = color.color;
      ctx.lineWidth = selected ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.arc(0, 0, radius + Math.sin(this.time * 4 + game.nodes.indexOf(node)) * 1.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(213, 246, 191, .58)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(5, 20, 21, .94)";
      ctx.beginPath();
      ctx.arc(0, 0, radius - 8, 0, Math.PI * 2);
      ctx.fill();
      for (let petal = 0; petal < 6; petal += 1) {
        const angle = this.time * 0.15 + node.angle + petal * Math.PI / 3;
        ctx.save();
        ctx.rotate(angle);
        ctx.fillStyle = petal % 2 ? color.color : "rgba(228, 245, 207, .8)";
        ctx.globalAlpha = petal % 2 ? 0.72 : 0.46;
        ctx.beginPath();
        ctx.moveTo(0, -radius + 4);
        ctx.lineTo(-4, -radius + 10);
        ctx.lineTo(4, -radius + 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = color.color;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (selected) {
        ctx.strokeStyle = "rgba(218, 249, 183, .44)";
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, radius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(229, 244, 216, .85)";
        ctx.font = "10px 'DM Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(node.id, 0, radius + 23);
      }
      ctx.restore();
    }
  }

  drawPredators(ctx, game) {
    for (const eye of game.predators.eyes) {
      const glow = 0.12 + eye.threat * 0.55 + Math.sin(this.time * 2 + eye.phase) * 0.07;
      const eyeColor = eye.deflected ? "#b7f47b" : "#f76c54";
      ctx.save();
      ctx.translate(eye.x, eye.y);
      ctx.globalAlpha = 0.22 + glow * 0.8;
      ctx.shadowBlur = 18 + eye.threat * 30;
      ctx.shadowColor = eyeColor;
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18 + eye.threat * 7, 8 + Math.sin(this.time * 2 + eye.phase) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#101717";
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawParticles(ctx, game) {
    for (const particle of game.particles.items) {
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.shadowBlur = 9;
      ctx.shadowColor = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  drawLightFalloff(ctx, game) {
    const intensity = game.lighting.intensity;
    const darkness = Math.max(0, 0.48 - intensity * 0.48);
    const radial = ctx.createRadialGradient(600, 350, 70, 600, 350, 690);
    radial.addColorStop(0, "rgba(2, 9, 15, 0)");
    radial.addColorStop(1, `rgba(2, 8, 13, ${darkness})`);
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, W, H);
    if (intensity < 0.22 && game.state === "playing") {
      ctx.fillStyle = `rgba(255, 57, 48, ${(0.22 - intensity) * 0.2 + Math.sin(this.time * 7) * 0.015})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  drawMenuParticles(ctx) {
    for (let i = 0; i < 32; i += 1) {
      const x = (i * 139 + Math.sin(this.time * 0.25 + i) * 22 + W) % W;
      const y = (i * 97 + this.time * (3 + i % 4) + H) % H;
      ctx.fillStyle = i % 5 === 0 ? "rgba(250, 159, 121, .46)" : "rgba(172, 245, 131, .4)";
      ctx.beginPath();
      ctx.arc(x, y, i % 5 === 0 ? 1.7 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

