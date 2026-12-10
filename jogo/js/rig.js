// Personagem articulado ("boneco de papel"): partes separadas com pivôs,
// animadas por rotação/escala. Origem do personagem = entre os pés.
import { Container, Graphics, Rectangle } from 'pixi.js';
import { spriteAt } from './assets.js';

export const SKINS = ['#ffe1c8', '#f5c49c', '#e0a070', '#c07f52', '#8d5a36', '#5e3a22'];
export const HAIR_COLORS = ['#3a2a24', '#6b3f1f', '#b06a2e', '#f2cc66', '#e0602f', '#8a96ff'];
export const HAIR_STYLES = {
  curto: { label: 'Curto', front: 'hair_curto_front' },
  cachos: { label: 'Cachinhos', back: 'hair_cachos_back', front: 'hair_cachos_front' },
  chiquinhas: { label: 'Maria-chiquinha', back: 'hair_chiquinhas_back', front: 'hair_chiquinhas_front' },
  longo: { label: 'Longo', back: 'hair_longo_back', front: 'hair_longo_front' },
};
export const OUTFITS = {
  brasil: { label: 'Camisa do Brasil', torso: 'outfit_brasil_torso', sleeve: 'outfit_brasil_sleeve', leg: 'outfit_brasil_leg', shoe: 'shoe_tenis' },
  candango: { label: 'Macacão de obra', torso: 'outfit_candango_torso', sleeve: 'outfit_candango_sleeve', leg: 'outfit_candango_leg', shoe: 'shoe_bota' },
};
export const ACCESSORIES = {
  nenhum: { label: 'Nenhum' },
  laco: { label: 'Laço', file: 'acc_laco' },
  bone: { label: 'Boné', file: 'acc_bone' },
};

// Pivôs (em pixels de cada arquivo de arte)
const HEAD = [80, 146];
const TORSO = [45, 74];
const ARM = [20, 10];
const LEG = [20, 6];
// Encaixes no corpo (unidades do personagem)
const NECK_Y = -110;
const SHOULDER = [39, -110];
const HIP = [14, -66];
export const HIP_Y = HIP[1];

const hex = (c) => parseInt(c.slice(1), 16);

export class Character {
  constructor(name, look, x, y) {
    this.name = name;
    this.look = { hairStyle: 'curto', outfit: 'brasil', accessory: 'nenhum', ...look };
    this.size = 0.95;
    this.facing = 1;
    this.root = new Container();
    this.root.position.set(x, y);
    this.ring = new Graphics().ellipse(0, 6, 62, 17).stroke({ width: 6, color: 0xffd23f });
    this.ring.visible = false;
    this.shadow = new Graphics().ellipse(0, 6, 46, 12).fill({ color: 0x000000, alpha: 0.22 });
    this.body = new Container();
    // Área de toque numa camada própria: se ficasse na raiz, o Pixi descartaria
    // o teste de toque do item na mão quando ele sai dessa área.
    this.hit = new Container();
    this.hit.hitArea = new Rectangle(-64, -245, 128, 258);
    this.hit.eventMode = 'static';
    this.hit.cursor = 'grab';
    this.ring.eventMode = this.shadow.eventMode = 'none';
    this.root.addChild(this.hit, this.ring, this.shadow, this.body);

    this.pose = 'idle';
    this.t = Math.random() * 10;
    this.phase = 0;
    this.blink = 1 + Math.random() * 3;
    this.blinkHold = 0;
    this.jump = 0;
    this.squash = 0;
    this.vy = 0;
    this.landY = y;
    this.target = null;
    this.seat = null;
    this.item = null;
    this.speed = 250;
    this.build();
    this.update(0);
  }

  setLook(patch) {
    Object.assign(this.look, patch);
    this.build();
  }

  build() {
    const held = this.item?.sprite;
    if (held) held.parent?.removeChild(held);
    for (const c of this.body.removeChildren()) c.destroy({ children: true });

    const L = this.look;
    const o = OUTFITS[L.outfit] || OUTFITS.brasil;
    const h = HAIR_STYLES[L.hairStyle] || HAIR_STYLES.curto;
    const skin = hex(L.skin);
    const hair = hex(L.hairColor);
    const part = (name, [px, py], tint) => {
      const s = spriteAt(name, px, py);
      s.eventMode = 'none'; // o toque é tratado pela camada `hit`; partes passivas "engoliriam" o toque no item
      if (tint !== undefined) s.tint = tint;
      return s;
    };

    this.headBack = new Container();
    this.headBack.y = NECK_Y;
    if (h.back) this.headBack.addChild(part(h.back, HEAD, hair));

    this.legs = [-1, 1].map((side) => {
      const c = new Container();
      c.position.set(side * HIP[0], HIP[1]);
      c.addChild(part('leg_skin', LEG, skin), part(o.leg, LEG), part(o.shoe, LEG));
      return c;
    });

    this.torso = part(o.torso, TORSO);
    this.torso.y = -48;

    this.arms = [-1, 1].map((side) => {
      const c = new Container();
      c.position.set(side * SHOULDER[0], SHOULDER[1]);
      c.addChild(part('arm_skin', ARM, skin), part(o.sleeve, ARM));
      c.hand = new Container();
      c.hand.y = 51;
      c.addChild(c.hand);
      return c;
    });

    this.head = new Container();
    this.head.y = NECK_Y;
    this.eyesOpen = part('face_eyes_open', HEAD);
    this.eyesClosed = part('face_eyes_closed', HEAD);
    this.mouthSmile = part('face_mouth_smile', HEAD);
    this.mouthOpen = part('face_mouth_open', HEAD);
    this.head.addChild(part('head_skin', HEAD, skin), this.eyesOpen, this.eyesClosed, this.mouthSmile, this.mouthOpen, part(h.front, HEAD, hair));
    const acc = ACCESSORIES[L.accessory];
    if (acc?.file) this.head.addChild(part(acc.file, HEAD));

    this.body.addChild(this.headBack, this.legs[0], this.legs[1], this.torso, this.arms[0], this.arms[1], this.head);
    if (held) this.arms[1].hand.addChild(held);
  }

  /** Ponto do quadril no mundo (usado para sentar). */
  hipPoint() {
    return { x: this.root.x, y: this.root.y + HIP_Y * this.size };
  }

  cheer() { this.jump = 0.75; }

  pickUp() {
    this.leaveSeat();
    this.target = null;
    this.pose = 'held';
  }

  dropAt(groundY) {
    if (this.root.y < groundY - 4) {
      this.pose = 'fall';
      this.vy = 0;
      this.landY = groundY;
    } else {
      this.root.y = groundY;
      this.pose = 'idle';
      this.squash = 1;
    }
  }

  walkTo(x, y) {
    if (this.seat) this.leaveSeat(true);
    this.target = { x, y };
    this.pose = 'walk';
  }

  sitOn(seat) {
    this.leaveSeat();
    this.seat = seat;
    seat.who = this;
    this.pose = 'sit';
    this.target = null;
    this.squash = 0.6;
  }

  leaveSeat(stepDown = false) {
    if (!this.seat) return;
    const s = this.seat;
    s.who = null;
    this.seat = null;
    this.root.rotation = 0;
    if (stepDown) this.root.y = s.standY;
    if (this.pose === 'sit') this.pose = 'idle';
  }

  hold(item) {
    item.holder = this;
    this.item = item;
    item.sprite.anchor.set(item.def.grip[0], item.def.grip[1]);
    item.sprite.position.set(0, 0);
    item.sprite.rotation = 0;
    this.arms[1].hand.addChild(item.sprite);
  }

  releaseItem() {
    const it = this.item;
    if (!it) return null;
    this.item = null;
    it.holder = null;
    return it;
  }

  update(dt) {
    this.t += dt;
    const t = this.t;
    let legA = 0;
    let armL = 0.1;
    let armR = -0.1;
    let bob = 0;
    let open = false;
    const headR = Math.sin(t * 1.3) * 0.035;
    const breathe = Math.sin(t * 2.2) * 0.012;

    switch (this.pose) {
      case 'walk': {
        const dx = this.target.x - this.root.x;
        const dy = this.target.y - this.root.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) {
          this.pose = 'idle';
          this.target = null;
        } else {
          const step = Math.min(d, this.speed * dt);
          this.root.x += (dx / d) * step;
          this.root.y += (dy / d) * step;
          if (Math.abs(dx) > 2) this.facing = dx < 0 ? -1 : 1;
        }
        this.phase += dt * 10;
        legA = Math.sin(this.phase) * 0.42;
        armL = 0.1 - Math.sin(this.phase) * 0.45;
        armR = -0.1 - Math.sin(this.phase) * 0.45;
        bob = -Math.abs(Math.sin(this.phase)) * 6;
        break;
      }
      case 'held':
        legA = Math.sin(t * 11) * 0.35;
        armL = 2.5 + Math.sin(t * 9) * 0.2;
        armR = -2.5 - Math.sin(t * 9) * 0.2;
        open = true;
        break;
      case 'fall':
        this.vy += 2600 * dt;
        this.root.y += this.vy * dt;
        legA = Math.sin(t * 14) * 0.3;
        armL = 2.2;
        armR = -2.2;
        open = true;
        if (this.root.y >= this.landY) {
          this.root.y = this.landY;
          this.pose = 'idle';
          this.squash = 1;
        }
        break;
      case 'sit':
        if (this.seat?.kind === 'bike') { armL = -1.15; armR = -1.05; } // mãos no guidão
        else if (this.seat?.kind === 'boat') {                          // remando
          const ph = this.seat.pedal || 0;
          armL = -1.3 + Math.sin(ph) * 0.35; armR = -1.2 - Math.sin(ph) * 0.35;
        }
        else { armL = -0.25; armR = 0.25; }
        break;
      case 'swim':
        armL = -1.4 + Math.sin(t * 6) * 1.1;   // braçadas alternadas
        armR = -1.4 + Math.sin(t * 6 + Math.PI) * 1.1;
        open = Math.sin(t * 1.7) > 0.6;
        break;
      default:
        break;
    }

    if (this.jump > 0) {
      this.jump = Math.max(0, this.jump - dt);
      const p = 1 - this.jump / 0.75;
      bob += -Math.sin(p * Math.PI) * 50;
      open = true;
      armR = -2.6 + Math.sin(t * 18) * 0.35;
      if (this.pose !== 'sit') armL = 0.5;
    } else if (this.item && this.pose !== 'held' && this.pose !== 'fall') {
      armR = -0.55 + Math.sin(t * 2) * 0.05;
    }
    // comendo/bebendo: leva a mão à boca e mastiga
    if (this.bite > 0 && this.pose !== 'held' && this.pose !== 'fall') {
      this.bite = Math.max(0, this.bite - dt);
      armR = -2.2 + Math.sin(this.bite * 9) * 0.08;
      open = Math.sin(this.bite * 28) > 0;
    }

    const sitting = this.pose === 'sit';
    const biking = sitting && this.seat?.kind === 'bike';
    if (biking) {
      const ph = this.seat.pedal || 0;           // pedalando: pernas em oposição
      this.legs[0].rotation = -0.75 + Math.sin(ph) * 0.45;
      this.legs[1].rotation = -0.75 + Math.sin(ph + Math.PI) * 0.45;
      this.legs[0].scale.y = 0.78 + Math.cos(ph) * 0.12;
      this.legs[1].scale.y = 0.78 + Math.cos(ph + Math.PI) * 0.12;
    } else {
      this.legs[0].rotation = sitting ? 0.22 : legA;
      this.legs[1].rotation = sitting ? -0.22 : -legA;
      this.legs[0].scale.y = this.legs[1].scale.y = sitting ? 0.5 : 1;
    }
    this.arms[0].rotation = armL;
    this.arms[1].rotation = armR;
    this.head.rotation = this.headBack.rotation = headR;

    this.squash = Math.max(0, this.squash - dt * 4);
    const sq = Math.sin(this.squash * Math.PI) * 0.16;
    this.body.scale.set(1 + sq, 1 - sq + breathe);
    this.body.y = bob;

    this.blink -= dt;
    if (this.blink <= 0) {
      this.blinkHold = 0.13;
      this.blink = 2.2 + Math.random() * 3.5;
    }
    this.blinkHold = Math.max(0, this.blinkHold - dt);
    this.eyesClosed.visible = this.blinkHold > 0;
    this.eyesOpen.visible = !this.eyesClosed.visible;
    this.mouthOpen.visible = open;
    this.mouthSmile.visible = !open;

    if (this.item) this.item.sprite.rotation = -armR;

    const airborne = this.pose === 'held' || this.pose === 'fall';
    const swimming = this.pose === 'swim';
    this.shadow.visible = !airborne && !sitting && !swimming;
    this.ring.visible = this.selected && !airborne && !sitting && !swimming;
    this.shadow.scale.set(1 + bob / 160);
    this.root.scale.set(this.facing * this.size, this.size);
    this.root.zIndex = this.pose === 'held' ? 100000 : this.seat ? this.seat.z : this.root.y;
  }
}
