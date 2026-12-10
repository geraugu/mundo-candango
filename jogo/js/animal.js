// Bichos com animação quadro a quadro (spritesheet), ex.: o tamanduá feito no Figma.
// A arte vem em PNGs separados, olhando para a DIREITA, com o pé no `footY` (fração da altura).
import { AnimatedSprite, Assets, Container, Graphics, Rectangle } from 'pixi.js';

export async function loadFrames(urls) {
  const tex = await Promise.all(urls.map((src) => Assets.load(src)));
  return tex;
}

export class Animal {
  /**
   * @param {object} o
   * @param {import('pixi.js').Texture[]} o.frames  quadros da caminhada
   * @param {number} o.width   largura na cena (unidades do mundo)
   * @param {number} o.footY   onde fica o chão no quadro (0–1)
   * @param {{top:number,bottom:number,left:number,right:number}} o.area  onde pode passear
   */
  constructor({ name, frames, width, footY, area, x, y, speed = 85, fps = 9, swims = false }) {
    this.swims = swims;     // pode entrar na piscina (só a cabeça e o corpo ficam para fora)
    this.width = width;
    this.name = name;
    this.area = area;
    this.speed = speed;
    this.root = new Container();
    this.root.position.set(x, y);
    this.spr = new AnimatedSprite(frames);
    this.spr.anchor.set(0.5, footY);
    this.spr.animationSpeed = fps / 60;
    this.spr.eventMode = 'none';
    this.baseScale = width / frames[0].width;
    // Sombra desenhada pelo jogo (a arte vem sem sombra): some quando ele sai do chão.
    this.shadow = new Graphics().ellipse(0, 0, width * 0.37, width * 0.045).fill({ color: 0x000000, alpha: 0.16 });
    this.shadow.eventMode = 'none';
    this.root.addChild(this.shadow, this.spr);

    // Área de toque só no corpo (o quadro tem muito espaço vazio em cima).
    const w = frames[0].width, h = frames[0].height;
    this.hit = new Container();
    this.hit.eventMode = 'static';
    this.hit.cursor = 'grab';
    this.hit.hitArea = new Rectangle(-w * 0.46 * this.baseScale, -h * 0.58 * this.baseScale, w * 0.92 * this.baseScale, h * 0.62 * this.baseScale);
    this.root.addChild(this.hit);

    this.facing = 1;
    this.target = null;
    this.rest = 1.5;       // segundos parado antes de escolher outro destino
    this.held = false;
    this.vy = 0;
    this.airborne = false;
    this.groundY = y;
    this.hop = 0;          // pulinho quando tocado
    this.t = Math.random() * 10;
  }

  pickUp() { this.held = true; this.target = null; this.spr.play(); this.spr.animationSpeed = 0.35; this.onPickUp?.(); }

  dropAt(groundY) {
    this.held = false;
    this.groundY = groundY;
    this.airborne = this.root.y < groundY;
    this.vy = 0;
    this.spr.animationSpeed = 9 / 60;
    this.rest = 1.2;
  }

  poke() { this.hop = 1; this.target = null; this.rest = 1.2; this.onPoke?.(); }

  walkTo(x, y) { this.target = { x, y }; }

  update(dt, ctx) {
    this.t += dt;
    const a = this.area;
    const inPool = (x, y) => ctx?.pools?.some((p) => x > p.x1 && x < p.x2 && y > p.top && y < p.bottom);
    let walking = false;

    if (this.held) {
      // esperneia pendurado
      this.root.rotation = Math.sin(this.t * 9) * 0.12;
    } else if (this.airborne) {
      this.vy += 2400 * dt;
      this.root.y += this.vy * dt;
      if (this.root.y >= this.groundY) { this.root.y = this.groundY; this.airborne = false; this.hop = 0.6; }
      this.root.rotation *= 0.8;
    } else {
      this.root.rotation *= 0.8;
      if (!this.target) {
        this.rest -= dt;
        if (this.rest <= 0) {
          for (let k = 0; k < 6; k++) {   // bicho que não nada evita a piscina
            const nx = Math.max(a.left, Math.min(a.right, this.root.x + (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 500)));
            const ny = a.top + 40 + Math.random() * (a.bottom - a.top - 40);
            if (this.swims || !inPool(nx, ny)) { this.walkTo(nx, ny); break; }
          }
        }
      } else {
        const dx = this.target.x - this.root.x;
        const dy = this.target.y - this.root.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) {
          this.target = null;
          this.rest = 1.5 + Math.random() * 3;
        } else {
          const step = Math.min(d, this.speed * dt);
          this.root.x += (dx / d) * step;
          this.root.y += (dy / d) * step;
          if (Math.abs(dx) > 2) this.facing = dx < 0 ? -1 : 1;
          walking = true;
        }
      }
    }

    if (walking || this.held) { if (!this.spr.playing) this.spr.play(); }
    else if (this.spr.playing) { this.spr.gotoAndStop(0); }

    // pulinho + respiração
    this.hop = Math.max(0, this.hop - dt * 2.2);
    const jump = Math.sin(this.hop * Math.PI) * 38;
    const breathe = walking ? 0 : Math.sin(this.t * 2.4) * 0.015;
    this.spr.y = -jump;
    // nadando: esconde as pernas embaixo d'água
    const swimming = this.swims && !this.held && inPool(this.root.x, this.root.y);
    if (swimming && !this.spr.mask) {
      this.waterMask ??= new Graphics().rect(-600, -900, 1200, 900 - this.width * 0.13).fill(0xffffff);
      this.root.addChild(this.waterMask);
      this.spr.mask = this.waterMask;
    } else if (!swimming && this.spr.mask) {
      this.spr.mask = null;
      this.waterMask.removeFromParent();
    }
    this.shadow.visible = !this.held && !this.airborne && !swimming;
    this.shadow.scale.set(1 - jump / 120);
    this.spr.scale.set(this.baseScale * this.facing, this.baseScale * (1 + breathe));
    this.root.zIndex = this.held ? 100000 : this.root.y;
  }
}
