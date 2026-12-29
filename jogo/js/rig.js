// Personagem articulado ("boneco de papel"): partes separadas com pivôs,
// animadas por rotação/escala. Origem do personagem = entre os pés.
import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { spriteAt } from './assets.js';
import { topMinha } from './roupas.js';

export const SKINS = ['#ffe1c8', '#f5c49c', '#e0a070', '#c07f52', '#8d5a36', '#5e3a22'];
export const HAIR_COLORS = ['#3a2a24', '#6b3f1f', '#b06a2e', '#f2cc66', '#e0602f', '#8a96ff', '#d9d9d9', '#f4f1ea'];
// Tipo de corpo: o adulto e o vovô têm pernas, tronco e braços mais compridos (a cabeça é a mesma).
// PALPITE de proporções; dá para ajustar aqui.
export const BODIES = {
  crianca: { label: '🧒 Criança', leg: 1, torso: 1, arm: 1, size: 0.95 },
  adulto: { label: '🧑 Adulto', leg: 1.55, torso: 1.18, arm: 1.28, size: 1 },
  vovo: { label: '👵 Vovô ou vovó', leg: 1.4, torso: 1.14, arm: 1.22, size: 0.98 },
};
export const HAIR_STYLES = {
  curto: { label: 'Curto', front: 'hair_curto_front' },
  cachos: { label: 'Cachinhos', back: 'hair_cachos_back', front: 'hair_cachos_front' },
  chiquinhas: { label: 'Maria-chiquinha', back: 'hair_chiquinhas_back', front: 'hair_chiquinhas_front' },
  longo: { label: 'Longo', back: 'hair_longo_back', front: 'hair_longo_front' },
  rabo: { label: 'Rabo de cavalo', back: 'hair_rabo_back', front: 'hair_rabo_front' },
  cachoslongos: { label: 'Cachos longos', back: 'hair_cachoslongos_back', front: 'hair_cachoslongos_front' },
};
// Rugas no rosto: vovô e vovó já vêm com rugas (dá para tirar no editor).
export const ROSTOS = {
  liso: { label: '🙂 Sem rugas' },
  rugas: { label: '👵 Com rugas', file: 'face_rugas' },
};
export const rostoPadrao = (body) => (body === 'vovo' ? 'rugas' : 'liso');
// Guarda-roupa. Peças com `tint` levam a cor escolhida; `det` é o detalhe por cima (cor própria).
export const CLOTH_COLORS = ['#e63946', '#f28c28', '#ffd23f', '#3fae6a', '#2f8fd6', '#1f3a8a', '#8888c2', '#ff8fb1', '#ffffff', '#3b3b4a'];
export const TOPS = {
  brasil: { label: '🇧🇷 Brasil', torso: 'top_brasil', sleeve: 'outfit_brasil_sleeve', fixed: true },
  camiseta: { label: '👕 Camiseta', torso: 'top_camiseta', sleeve: 'sleeve_curta' },
  basquete: { label: '🏀 Basquete', torso: 'top_basquete', det: 'top_basquete_det' },
  volei: { label: '🏐 Vôlei', torso: 'top_volei', det: 'top_volei_det', sleeve: 'sleeve_curta' },
  vestido: { label: '👗 Vestido', torso: 'top_vestido', det: 'top_vestido_det', skirt: 'saia_vestido' },
  maio: { label: '🩱 Maiô', torso: 'torso_skin', skinTorso: true, over: 'top_maio', det: 'top_maio_det', noBottom: true },
  sunga: { label: '🩲 Sunga', torso: 'torso_skin', skinTorso: true, over: 'top_sunga', det: 'top_sunga_det', noBottom: true },
  macacao: { label: '👷 Macacão', torso: 'outfit_candango_torso', sleeve: 'outfit_candango_sleeve', leg: 'outfit_candango_leg', fixed: true },
  // uniformes das profissões (cor fixa em `tint`)
  professora: { label: '👩‍🏫 Professora', torso: 'top_camiseta', det: 'top_prof_det', sleeve: 'sleeve_curta', fixed: true, tint: '#a9a6e0' },
  piloto: { label: '👨‍✈️ Piloto', torso: 'top_camiseta', det: 'top_piloto_det', sleeve: 'sleeve_curta', fixed: true, tint: '#ffffff' },
  dolma: { label: '👨‍🍳 Pasteleiro', torso: 'top_camiseta', det: 'top_dolma_det', sleeve: 'sleeve_longa', fixed: true, tint: '#ffffff' },
  guarda: { label: '👮 Guarda', torso: 'top_camiseta', det: 'top_guarda_det', sleeve: 'sleeve_curta', fixed: true, tint: '#2f56c4' },
};
/** Peça de cima do visual: do guarda-roupa ou criada no ateliê ('minha:<id>'). */
export const topDe = (top) => TOPS[top] || topMinha(top) || TOPS.camiseta;
export const JACKETS = {
  nenhum: { label: 'Sem casaco' },
  jaqueta: { label: '🧥 Jaqueta', torso: 'casaco_jaqueta', det: 'casaco_jaqueta_det', sleeve: 'sleeve_longa' },
  moletom: { label: '🧶 Moletom', torso: 'casaco_moletom', det: 'casaco_moletom_det', sleeve: 'sleeve_longa' },
};
export const BOTTOMS = {
  short: { label: '🩳 Short', leg: 'bottom_short_leg', waist: 'bottom_waist' },
  calca: { label: '👖 Calça', leg: 'bottom_calca_leg', waist: 'bottom_waist' },
  saia: { label: '🩰 Saia', skirt: 'saia_curta', waist: 'bottom_waist' },
};
export const SHOES = {
  tenis: { label: '👟 Tênis', file: 'shoe_tenis2', det: 'shoe_tenis2_det' },
  bota: { label: '🥾 Bota', file: 'shoe_bota2', det: 'shoe_bota2_det' },
  sandalia: { label: '🩴 Sandália', file: 'shoe_sandalia', det: 'shoe_sandalia_det' },
  galocha: { label: '☔ Galocha', file: 'shoe_galocha' },
};
export const EYES = {
  redondo: { label: '👀 Redondos', file: 'face_eyes_open' },
  grandes: { label: '🥺 Grandes', file: 'face_eyes_grandes' },
  feliz: { label: '😊 Feliz', file: 'face_eyes_feliz' },
  estrela: { label: '🤩 Estrela', file: 'face_eyes_estrela' },
};
export const MOUTHS = {
  sorriso: { label: '🙂 Sorriso', file: 'face_mouth_smile' },
  dentes: { label: '😁 Dentes', file: 'face_mouth_dentes' },
  lingua: { label: '😛 Língua', file: 'face_mouth_lingua' },
  o: { label: '😮 Surpresa', file: 'face_mouth_o' },
};
export const ACCESSORIES = {
  nenhum: { label: 'Nada' },
  laco: { label: '🎀 Laço', file: 'acc_laco' },
  bone: { label: '🧢 Boné', file: 'acc_bone' },
  tiara: { label: '💐 Tiara', file: 'acc_tiara' },
  chapeu: { label: '👒 Chapéu', file: 'acc_chapeu' },
  coroa: { label: '👑 Coroa', file: 'acc_coroa' },
  quepe_piloto: { label: '✈️ Quepe de piloto', file: 'acc_quepe_piloto' },
  touca_chef: { label: '👨‍🍳 Touca de cozinheiro', file: 'acc_touca_chef' },
  quepe_guarda: { label: '👮 Quepe de guarda', file: 'acc_quepe_guarda' },
};
export const GLASSES = {
  nenhum: { label: 'Sem óculos' },
  redondo: { label: '👓 Redondo', file: 'acc_oculos_redondo' },
  sol: { label: '🕶️ De sol', file: 'acc_oculos_sol' },
  coracao: { label: '💖 Coração', file: 'acc_oculos_coracao' },
};
export const BAGS = {
  nenhum: { label: 'Sem bolsa' },
  pochete: { label: '👝 Pochete', front: 'bag_pochete' },
  bolsa: { label: '👜 Bolsa', front: 'bag_bolsa' },
  mochila: { label: '🎒 Mochila', back: 'bag_mochila', front: 'bag_mochila_alca' },
};
// Profissões: escolher uma veste o uniforme (dá para mudar as peças depois) e
// o personagem ganha uma ação ao ser tocado (mais forte no lugar certo).
// PALPITE: as quatro primeiras; dá para acrescentar outras aqui.
export const JOBS = {
  nenhuma: { label: 'Nenhuma' },
  professora: { label: '👩‍🏫 Professora', place: 'Escola Arvense', look: { top: 'professora', bottom: 'saia', bottomColor: '#1f3a8a', glasses: 'redondo', accessory: 'nenhum', bag: 'bolsa', shoes: 'sandalia', shoeColor: '#7a4a26' } },
  piloto: { label: '👨‍✈️ Piloto', place: 'Aeroporto', look: { top: 'piloto', bottom: 'calca', bottomColor: '#1b2236', accessory: 'quepe_piloto', glasses: 'sol', jacket: 'nenhum', shoes: 'bota', shoeColor: '#3b3b4a' } },
  pasteleiro: { label: '👨‍🍳 Pasteleiro', place: 'Pastelaria', look: { top: 'dolma', bottom: 'calca', bottomColor: '#3b3b4a', accessory: 'touca_chef', jacket: 'nenhum', glasses: 'nenhum', shoes: 'galocha', shoeColor: '#ffffff' } },
  guarda: { label: '👮 Guarda', place: 'Esplanada', look: { top: 'guarda', bottom: 'calca', bottomColor: '#1f3a8a', accessory: 'quepe_guarda', jacket: 'nenhum', glasses: 'nenhum', shoes: 'bota', shoeColor: '#3b3b4a' } },
};
// Papel na família (aparece junto do nome). PALPITE da lista.
export const PAPEIS = {
  nenhum: { label: '—' },
  mamae: { label: '👩 Mamãe' }, papai: { label: '👨 Papai' },
  filha: { label: '👧 Filha' }, filho: { label: '👦 Filho' },
  vovo_f: { label: '👵 Vovó' }, vovo_m: { label: '👴 Vovô' },
  tia: { label: '👩 Titia' }, tio: { label: '👨 Titio' },
  prima: { label: '👧 Prima' }, primo: { label: '👦 Primo' },
  bebe: { label: '👶 Bebê' }, amigo: { label: '🤝 Amigo' },
};
// compatibilidade com o visual antigo ({ outfit: 'brasil' | 'candango' })
export const OUTFITS = { brasil: { label: 'Camisa do Brasil' }, candango: { label: 'Macacão de obra' } };
export const DEFAULT_LOOK = {
  body: 'crianca', hairStyle: 'curto', eyes: 'redondo', mouth: 'sorriso', top: 'camiseta', topColor: '#2f8fd6',
  jacket: 'nenhum', jacketColor: '#e63946', bottom: 'short', bottomColor: '#2457c9', shoes: 'tenis', shoeColor: '#ffffff',
  accessory: 'nenhum', glasses: 'nenhum', bag: 'nenhum', job: 'nenhuma', papel: 'nenhum',
};
export function normalizeLook(look) {
  const L = { ...DEFAULT_LOOK, ...look };
  if (look.outfit && !look.top) {
    L.top = look.outfit === 'candango' ? 'macacao' : 'brasil';
    if (look.outfit === 'candango') L.shoes = 'bota', L.shoeColor = '#7a4a26';
  }
  delete L.outfit;
  if (!ROSTOS[L.rosto]) L.rosto = rostoPadrao(L.body);
  return L;
}

// Pivôs (em pixels de cada arquivo de arte)
const HEAD = [80, 146];
const TORSO = [45, 74];
const ARM = [20, 10];
const LEG = [20, 6];
// Encaixes no corpo (unidades do personagem)
const NECK_Y = -110;
const SHOULDER = [39, -110];
const HIP = [14, -66];
const TORSO_Y = -48;
export const HIP_Y = HIP[1];
// Nadando: a linha d'água fica nesta altura do corpo (a partir dos pés) e o corpo deita até este ângulo.
export const LINHA_DAGUA = 98;
const DEITA = 1.38;

const hex = (c) => parseInt(c.slice(1), 16);

export class Character {
  constructor(name, look, x, y) {
    this.name = name;
    this.look = normalizeLook(look);
    this.size = (BODIES[this.look.body] || BODIES.crianca).size;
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
    const oldBody = this.look.body;
    this.look = normalizeLook({ ...this.look, ...patch });
    if (this.look.body !== oldBody) this.size = (BODIES[this.look.body] || BODIES.crianca).size * (this.size / ((BODIES[oldBody] || BODIES.crianca).size));
    this.build();
  }

  build() {
    const held = this.item?.sprite;
    if (held) held.parent?.removeChild(held);
    for (const c of this.body.removeChildren()) c.destroy({ children: true });

    const L = this.look;
    // proporções do corpo: sobe o quadril e o pescoço e estica pernas, tronco e braços
    const B = BODIES[L.body] || BODIES.crianca;
    this.legLen = B.leg;
    const legLift = (B.leg - 1) * -HIP[1];
    const up = legLift + (B.torso - 1) * (TORSO_Y - SHOULDER[1]); // quanto o pescoço sobe
    this.hipY = HIP[1] - legLift;
    this.tall = up;
    this.hit.hitArea = new Rectangle(-64, -245 - up, 128, 258 + up);
    const top = topDe(L.top);
    const minha = top.minha;                      // texturas da roupa criada no ateliê
    this.estampas = [];
    const jacket = JACKETS[L.jacket] || JACKETS.nenhum;
    const bottom = top.skirt || top.leg || top.noBottom ? null : (BOTTOMS[L.bottom] || BOTTOMS.short);
    const shoe = SHOES[L.shoes] || SHOES.tenis;
    const bag = BAGS[L.bag] || BAGS.nenhum;
    const h = HAIR_STYLES[L.hairStyle] || HAIR_STYLES.curto;
    const skin = hex(L.skin);
    const hair = hex(L.hairColor);
    const topTint = top.fixed ? (top.tint ? hex(top.tint) : undefined) : hex(L.topColor);
    const jacketTint = hex(L.jacketColor);
    const bottomTint = hex(L.bottomColor);
    const part = (name, [px, py], tint) => {
      const s = spriteAt(name, px, py);
      s.eventMode = 'none'; // o toque é tratado pela camada `hit`; partes passivas "engoliriam" o toque no item
      if (tint !== undefined) s.tint = tint;
      return s;
    };

    // Peça do ateliê. `lado` diz qual textura usar em cada direção: quando a pessoa vira,
    // o corpo é espelhado, e a estampa precisa "desvirar" para letras e números ficarem certos.
    const pecaMinha = ([px, py], w, h, direita, esquerda = direita) => {
      const s = new Sprite(direita);
      s.anchor.set(px / w, py / h);
      s.width = w;
      s.height = h;
      s.eventMode = 'none';
      this.estampas.push({ s, k: s.scale.x, direita, esquerda });
      return s;
    };

    this.headBack = new Container();
    this.headBack.y = NECK_Y - up;
    if (h.back) this.headBack.addChild(part(h.back, HEAD, hair));

    const backpack = new Container();
    if (bag.back) { const b = part(bag.back, [55, 80]); b.y = TORSO_Y - legLift; b.scale.y = B.torso; backpack.addChild(b); }

    this.legs = [-1, 1].map((side) => {
      const c = new Container();
      c.position.set(side * HIP[0], this.hipY);
      c.addChild(part('leg_skin', LEG, skin));
      if (top.leg) c.addChild(part(top.leg, LEG));
      else if (bottom?.leg) c.addChild(part(bottom.leg, LEG, bottomTint));
      c.addChild(part(shoe.file, LEG, hex(L.shoeColor)));
      if (shoe.det) c.addChild(part(shoe.det, LEG));
      return c;
    });

    // cintura (short/calça/saia) atrás da camisa; saia/vestido na frente das pernas
    const lower = new Container();
    lower.y = -legLift;
    if (bottom?.waist) { const w = part(bottom.waist, TORSO, bottomTint); w.y = -48; lower.addChild(w); }
    const skirtFile = top.skirt || bottom?.skirt;
    if (minha?.saia) { const sk = pecaMinha([60, 4], 120, 64, minha.saia); sk.y = -54; lower.addChild(sk); }
    else if (skirtFile) { const sk = part(skirtFile, [60, 4], top.skirt ? topTint : bottomTint); sk.y = -54; lower.addChild(sk); }

    this.torso = new Container();
    this.torso.y = TORSO_Y - legLift;
    this.torso.scale.y = B.torso;
    const tronco = part(top.torso, TORSO, top.skinTorso ? skin : topTint);
    // a pele aparece só no decote: encolhe para não sobrar embaixo da barra da roupa
    if (minha) { tronco.scale.y *= 0.8; tronco.y = -TORSO[1] * 0.2; }
    this.torso.addChild(tronco);
    if (minha) this.torso.addChild(pecaMinha(TORSO, 90, 84, minha.torso));
    if (top.over) this.torso.addChild(part(top.over, TORSO, topTint));
    if (top.det) this.torso.addChild(part(top.det, TORSO));
    if (jacket.torso) this.torso.addChild(part(jacket.torso, TORSO, jacketTint));
    if (jacket.det) this.torso.addChild(part(jacket.det, TORSO));
    if (bag.front) this.torso.addChild(part(bag.front, TORSO));

    this.arms = [-1, 1].map((side) => {
      const c = new Container();
      c.position.set(side * SHOULDER[0], SHOULDER[1] - up);
      c.scale.y = B.arm;
      c.addChild(part('arm_skin', ARM, skin));
      if (top.sleeve) c.addChild(part(top.sleeve, ARM, topTint));
      if (minha?.mangaE) c.addChild(side < 0 ? pecaMinha(ARM, 40, 80, minha.mangaE, minha.mangaD) : pecaMinha(ARM, 40, 80, minha.mangaD, minha.mangaE));
      if (jacket.sleeve) c.addChild(part(jacket.sleeve, ARM, jacketTint));
      c.hand = new Container();
      c.hand.y = 51;
      c.addChild(c.hand);
      return c;
    });

    this.head = new Container();
    this.head.y = NECK_Y - up;
    this.eyesOpen = part((EYES[L.eyes] || EYES.redondo).file, HEAD);
    this.eyesClosed = part('face_eyes_closed', HEAD);
    this.mouthSmile = part((MOUTHS[L.mouth] || MOUTHS.sorriso).file, HEAD);
    this.mouthOpen = part('face_mouth_open', HEAD);
    this.head.addChild(part('head_skin', HEAD, skin));
    const rosto = ROSTOS[L.rosto || rostoPadrao(L.body)];
    if (rosto?.file) this.head.addChild(part(rosto.file, HEAD));
    this.head.addChild(this.eyesOpen, this.eyesClosed, this.mouthSmile, this.mouthOpen, part(h.front, HEAD, hair));
    const gl = GLASSES[L.glasses];
    if (gl?.file) this.head.addChild(part(gl.file, HEAD));
    const acc = ACCESSORIES[L.accessory];
    if (acc?.file) this.head.addChild(part(acc.file, HEAD));

    this.body.addChild(backpack, this.headBack, this.legs[0], this.legs[1], lower, this.torso, this.arms[0], this.arms[1], this.head);
    if (held) this.arms[1].hand.addChild(held);
    this.viraEstampas();
  }

  /** Mantém as estampas do ateliê legíveis para o lado em que a pessoa está virada. */
  viraEstampas() {
    this.ladoEstampa = this.facing;
    for (const e of this.estampas) {
      e.s.texture = this.facing < 0 ? e.esquerda : e.direita;
      e.s.scale.x = e.k * this.facing;
    }
  }

  /** Ponto do quadril no mundo (usado para sentar). */
  hipPoint() {
    return { x: this.root.x, y: this.root.y + this.hipY * this.size };
  }

  cheer() { this.pulo = this.lua ? 1.7 : 0.75; this.jump = this.pulo; }   // `this.lua`: pouca gravidade (Vale da Lua à noite)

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
    let lean = 0;

    // No gelo (pista de patinação do Natal): desliza com embalo em vez de andar.
    // `this.gelo` = { x1, x2, y1, y2 } é posto pela cena enquanto a pessoa está na pista.
    if (this.pose === 'desliza' && !this.gelo) this.pose = 'idle';
    const patinando = this.gelo && (this.pose === 'walk' || this.pose === 'desliza');
    if (!patinando) { this.vx = 0; this.vy = 0; }
    if (patinando) {
      const g = this.gelo;
      this.vx ||= 0; this.vy ||= 0;
      if (this.pose === 'walk') {
        const dx = this.target.x - this.root.x;
        const dy = this.target.y - this.root.y;
        const d = Math.hypot(dx, dy);
        if (d < 22) {
          if (Math.hypot(this.vx, this.vy) > 230) this.giro = 0.7;   // chegou embalado: piruêta!
          this.target = null;
          this.pose = 'desliza';
        } else {
          this.vx += (dx / d) * 560 * dt;
          this.vy += (dy / d) * 420 * dt;
        }
      }
      const comAlvo = this.pose === 'walk';
      this.vx *= Math.exp(-dt * (comAlvo ? 0.8 : 0.6));
      this.vy *= Math.exp(-dt * (comAlvo ? 1.6 : 1.4));
      const v = Math.hypot(this.vx, this.vy);
      if (v > 390) { this.vx *= 390 / v; this.vy *= 390 / v; }
      this.root.x += this.vx * dt;
      this.root.y += this.vy * dt;
      // bate na borda da pista e volta devagar (a não ser que esteja saindo da pista)
      const saindo = comAlvo && (this.target.x < g.x1 || this.target.x > g.x2 || this.target.y < g.y1 || this.target.y > g.y2);
      if (!saindo) {
        if (this.root.x < g.x1) { this.root.x = g.x1; this.vx = Math.abs(this.vx) * 0.4; }
        if (this.root.x > g.x2) { this.root.x = g.x2; this.vx = -Math.abs(this.vx) * 0.4; }
        if (this.root.y < g.y1) { this.root.y = g.y1; this.vy = Math.abs(this.vy) * 0.4; }
        if (this.root.y > g.y2) { this.root.y = g.y2; this.vy = -Math.abs(this.vy) * 0.4; }
      }
      if (Math.abs(this.vx) > 25) this.facing = this.vx < 0 ? -1 : 1;
      if (!comAlvo && v < 14) { this.pose = 'idle'; this.vx = this.vy = 0; }
      // passadas compridas para os lados, braços abertos para equilibrar
      const forca = Math.min(1, v / 160);
      this.phase += dt * (comAlvo ? 5 : 1.5);
      legA = Math.sin(this.phase) * 0.38 * (comAlvo ? 1 : 0.3);
      armL = 1.15 + Math.sin(this.phase) * 0.12;
      armR = -1.15 + Math.sin(this.phase) * 0.12;
      bob = -Math.abs(Math.sin(this.phase)) * 3 * forca;
      lean = 0.1 * forca;
    } else switch (this.pose) {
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
        this.phase += dt * (this.lua ? 5 : 10);
        legA = Math.sin(this.phase) * 0.42;
        armL = 0.1 - Math.sin(this.phase) * 0.45;
        armR = -0.1 - Math.sin(this.phase) * 0.45;
        bob = -Math.abs(Math.sin(this.phase)) * (this.lua ? 48 : 6);   // na Lua, anda aos saltinhos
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
        else if (this.seat?.kind === 'asa') { armL = 2.75; armR = -2.75; }   // asa-delta: as duas mãos na barra, lá em cima
        else if (this.seat?.kind === 'boat') {                          // remando
          const ph = this.seat.pedal || 0;
          armL = -1.3 + Math.sin(ph) * 0.35; armR = -1.2 - Math.sin(ph) * 0.35;
        }
        else if (this.seat?.lie) { armL = 0.12; armR = -0.12; }         // deitado: braços ao lado do corpo
        else { armL = -0.25; armR = 0.25; }
        break;
      case 'swim':
        // nado crawl: os braços giram por cima da água, um de cada vez, e as pernas batem
        this.phase += dt * (this.nadaRapido ? 8 : 5);
        armL = this.phase;
        armR = this.phase + Math.PI;
        legA = Math.sin(t * 13) * 0.24;
        this.nado = Math.min(1, (this.nado || 0) + dt * 2.2);
        break;
      default:
        break;
    }

    if (this.pose !== 'swim') this.nado = 0;
    const deita = DEITA * this.nado * (2 - this.nado);   // entra na água de pé e vai deitando
    if (this.jump > 0) {
      this.jump = Math.max(0, this.jump - dt);
      const p = 1 - this.jump / this.pulo;
      const alto = this.pulo > 1 && (this.pose === 'idle' || this.pose === 'walk');
      bob += -Math.sin(p * Math.PI) * (alto ? 230 : 50);
      open = true;
      armR = -2.6 + Math.sin(t * 18) * 0.35;
      if (this.nado) armR = Math.PI - deita + Math.sin(t * 18) * 0.3;            // acena para fora da água
      else if (this.pose !== 'sit') armL = 0.5;
    } else if (this.item && this.pose !== 'held' && this.pose !== 'fall') {
      armR = (this.nado ? Math.PI - deita : -0.55) + Math.sin(t * 2) * 0.05;     // nadando, o item vai no alto, sequinho
    }
    // comendo/bebendo: leva a mão à boca e mastiga
    if (this.bite > 0 && this.pose !== 'held' && this.pose !== 'fall') {
      this.bite = Math.max(0, this.bite - dt);
      armR = -2.2 + Math.sin(this.bite * 9) * 0.08;
      open = Math.sin(this.bite * 28) > 0;
    }

    const lying = this.pose === 'sit' && !!this.seat?.lie;
    const sitting = this.pose === 'sit' && !lying;
    const biking = sitting && this.seat?.kind === 'bike';
    if (biking) {
      const ph = this.seat.pedal || 0;           // pedalando: pernas em oposição
      this.legs[0].rotation = -0.75 + Math.sin(ph) * 0.45;
      this.legs[1].rotation = -0.75 + Math.sin(ph + Math.PI) * 0.45;
      this.legs[0].scale.y = (0.78 + Math.cos(ph) * 0.12) * this.legLen;
      this.legs[1].scale.y = (0.78 + Math.cos(ph + Math.PI) * 0.12) * this.legLen;
    } else {
      this.legs[0].rotation = sitting ? 0.22 : legA;
      this.legs[1].rotation = sitting ? -0.22 : -legA;
      this.legs[0].scale.y = this.legs[1].scale.y = (sitting ? 0.5 : 1) * this.legLen;
    }
    this.arms[0].rotation = armL;
    this.arms[1].rotation = armR;
    // deitado na água: junta os ombros e leva os braços para a frente, para a braçada passar da cabeça
    const braco = (BODIES[this.look.body] || BODIES.crianca).arm;
    this.arms.forEach((a, i) => {
      a.position.set((i ? 1 : -1) * SHOULDER[0] * (1 - 0.6 * this.nado), SHOULDER[1] - this.tall - 34 * this.nado);
      a.scale.y = braco * (1 + 0.4 * this.nado);
    });
    this.head.rotation = this.headBack.rotation = headR - deita * 0.94;   // cabeça sempre em pé, com o rosto fora d'água

    this.squash = Math.max(0, this.squash - dt * 4);
    const sq = Math.sin(this.squash * Math.PI) * 0.16;
    this.body.scale.set(1 + sq, 1 - sq + breathe);
    this.body.y = lying ? bob * 0.2 : bob; // deitado, o pulinho de alegria fica pequeno
    this.body.rotation = lean + deita;
    this.body.x = 0;
    if (this.nado) {                       // o peito fica na linha d'água e o corpo estica para trás
      const peito = 92 + this.tall;
      this.body.x = -peito * Math.sin(deita);
      this.body.y = bob * 0.5 - LINHA_DAGUA - 8 + peito * Math.cos(deita);
    }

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

    if (this.item) this.item.sprite.rotation = -armR - deita;

    const airborne = this.pose === 'held' || this.pose === 'fall';
    const swimming = this.pose === 'swim';
    this.shadow.visible = !airborne && !sitting && !lying && !swimming;
    this.ring.visible = this.selected && !airborne && !sitting && !lying && !swimming;
    this.shadow.scale.set(Math.max(0.35, 1 + bob / 160));
    if (this.facing !== this.ladoEstampa) this.viraEstampas();
    let giro = 1;
    if (this.giro > 0) { this.giro = Math.max(0, this.giro - dt); giro = Math.cos((0.7 - this.giro) / 0.7 * Math.PI * 4); }
    this.root.scale.set(this.facing * this.size * giro, this.size);
    this.root.zIndex = this.pose === 'held' ? 100000 : this.seat ? this.seat.z : this.root.y;
  }
}
