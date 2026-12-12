// Cena (por dentro): a sala de embarque do portão 7. Pelo janelão se vê o avião parado
// na ponte de embarque. Cadeiras para esperar, lanchonete de pão de queijo, a tela do
// voo (toque e ouça o aviso do embarque) e o balcão do portão: o computador imprime o
// cartão de embarque e o leitor "bipa" o cartão. A porta do portão leva para dentro do
// avião, na pista, onde todo mundo já entra sentado para decolar.
import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { speak } from '../profissoes.js';
import { SKINS, HAIR_COLORS } from '../rig.js';
import { PORTA } from './aeroporto-portas.js';

const WALK = { top: 800, bottom: 985, left: 60, right: 3140 };
const DESK = { x: 2450, y: 860 };                       // ag_balcao (520x260)
const READER = { x: DESK.x - 260 + 425, y: DESK.y - 260 + 45 };
const TELA = { x: 1650, y: 170 };
const AVISO = 'Atenção, passageiros do voo Candango dois mil e vinte e seis, para o Rio de Janeiro: embarque imediato pelo portão sete!';

export default {
  id: 'aeroporto-embarque',
  title: 'Sala de Embarque',
  emoji: '🛫',
  hidden: true,                // entra-se pelo raio-x
  art: ['ag'],
  worldW: 3200,
  walk: WALK,
  camX: 0,
  items: ['passagem', 'mala', 'paodequeijo', 'livro', 'camera'],
  tip: 'Toque na tela do voo para ouvir o aviso · solte o cartão de embarque no leitor do portão 7 · pão de queijo na lanchonete · toque em Embarcar para entrar no avião',

  async build(ctx) {
    const { sprite, place, backdrop, actors, addGlow, burst, sfx, rand } = ctx;
    backdrop.addChild(sprite('ag_fundo'));
    for (let x = 100; x < 3200; x += 400) addGlow(x, 70, 360, 0.5);

    // Corredor que volta para o raio-x
    const corr = new Graphics()
      .rect(60, 470, 190, 320).fill(0xcfd5dc).stroke({ width: 6, color: 0x8d939b })
      .poly([60, 470, 130, 520, 130, 740, 60, 790]).fill(0xb8c0ca)
      .rect(40, 430, 230, 40).fill(0x5b6370);
    corr.zIndex = 600;
    corr.eventMode = 'none';
    actors.addChild(corr);
    ctx.addDoor({ x: PORTA.embarqueEntrada, y: 790, w: 200, h: 320, to: 'aeroporto-raiox', arriveX: PORTA.raioxSaida - 180, label: 'Voltar', icon: '🛂' });

    // Cadeiras de espera
    for (const cx of [560, 1000, 1950]) {
      place('ag_cadeiras', cx, 830, 829);
      for (const dx of [-140, 0, 140]) ctx.seats.push({ kind: 'bench', x: cx + dx, hipY: 752, z: 830, standY: 870, who: null });
    }
    place('ag_planta', 2180, 985, 990);
    place('ag_planta', 3130, 985, 990);

    // Lanchonete: toque no balcão e sai um pão de queijo quentinho
    const lanche = place('ag_lanchonete', 1480, 820, 800);
    void lanche;
    const lancheHit = new Container();
    lancheHit.position.set(1480, 820);
    lancheHit.hitArea = new Rectangle(-240, -370, 480, 370);
    lancheHit.zIndex = 801;
    actors.addChild(lancheHit);
    ctx.onTap(lancheHit, () => {
      sfx.caixa();
      if (ctx.items.filter((i) => i.type === 'paodequeijo').length >= 8) return;
      ctx.spawnItem('paodequeijo', 1480 + rand(-120, 120), 600, rand(880, 950));
      burst(1480, 590, { n: 8, colors: [0xf0c15a, 0xffe3a0], spread: [40, 10], vy: [-160, -60], gravity: 300, life: [0.4, 0.7] });
    });

    // Tela do voo (toque: aviso do embarque)
    const tela = place('ag_tela', TELA.x, TELA.y, 100, 0.5, 0);
    const font = { fontFamily: 'ui-monospace, Menlo, monospace', fontWeight: '800' };
    const l1 = new Text({ text: 'VOO 2026  ✈  RIO DE JANEIRO', style: { ...font, fontSize: 30, fill: 0xffffff } });
    const l2 = new Text({ text: 'PORTÃO 7', style: { ...font, fontSize: 40, fill: 0xffd166 } });
    const l3 = new Text({ text: 'EMBARQUE', style: { ...font, fontSize: 40, fill: 0x7dff9a } });
    l1.anchor.set(0.5); l2.anchor.set(0, 0.5); l3.anchor.set(1, 0.5);
    l1.position.set(TELA.x, TELA.y + 66);
    l2.position.set(TELA.x - 280, TELA.y + 150);
    l3.position.set(TELA.x + 280, TELA.y + 150);
    const telaBox = new Container();
    telaBox.zIndex = 101;
    telaBox.eventMode = 'none';
    telaBox.addChild(l1, l2, l3);
    actors.addChild(telaBox);
    let falando = 0;
    ctx.onTap(tela, () => {
      if (falando > 0) return;
      falando = 6;
      sfx.aviso();
      setTimeout(() => speak(AVISO), 900);
    });

    // Balcão do portão: computador imprime o cartão; leitor bipa o cartão de embarque
    place('ag_balcao', DESK.x, DESK.y, DESK.y);
    const pc = new Container();
    pc.position.set(DESK.x, DESK.y);
    pc.hitArea = new Rectangle(-260 + 60, -260, 140, 90);
    pc.zIndex = DESK.y + 1;
    actors.addChild(pc);
    ctx.onTap(pc, () => {
      for (let i = 0; i < 4; i++) setTimeout(() => sfx.pop(), i * 110);
      setTimeout(() => {
        sfx.caixa();
        if (ctx.items.filter((i) => i.type === 'passagem' && !i.holder).length < 5) ctx.spawnItem('passagem', DESK.x - 130, DESK.y - 200, rand(900, 960));
      }, 550);
    });
    const led = new Graphics().roundRect(-41, -13, 82, 26, 4).fill(0xffffff);
    led.position.set(READER.x, READER.y);
    led.zIndex = DESK.y + 2;
    led.eventMode = 'none';
    led.tint = 0x1b2236;
    actors.addChild(led);
    let ok = 0;
    ctx.dropZones.push({
      x1: READER.x - 110, x2: READER.x + 110, y1: READER.y - 160, y2: READER.y + 80,
      onDrop: (it) => {
        if (it.type !== 'passagem') { ctx.dropItemAt(it, READER.x - 60, READER.y - 20, DESK.y + 20); sfx.drop(); return; }
        ctx.removeItem(it);
        ok = 1.5;
        sfx.caixa();
        burst(READER.x, READER.y - 30, { n: 16, colors: [0x7dff9a, 0xffffff, 0xffd23f], spread: [30, 10], vy: [-220, -80], gravity: 300, life: [0.5, 0.9] });
        const perto = ctx.chars.filter((c) => !c.figurante).sort((a, b) => Math.abs(a.root.x - READER.x) - Math.abs(b.root.x - READER.x))[0];
        if (perto) { ctx.say(perto, 'Embarque liberado! Boa viagem!'); perto.cheer(); } else speak('Embarque liberado! Boa viagem!');
        porta.badge.scale.set(1.3);
      },
    });

    // Porta do portão 7: entra no avião (já na pista)
    place('ag_porta', PORTA.embarquePortao, 790, 600);
    const porta = ctx.addDoor({ x: PORTA.embarquePortao, y: 790, w: 280, h: 360, to: 'aeroporto-pista', arriveX: PORTA.pista, label: 'Embarcar', icon: '✈️' });

    ctx.updaters.push((dt, time) => {
      falando = Math.max(0, falando - dt);
      l3.alpha = (time % 1) < 0.6 ? 1 : 0.25;
      telaBox.alpha = falando > 0 ? 0.7 + Math.abs(Math.sin(time * 6)) * 0.3 : 1;
      ok = Math.max(0, ok - dt);
      led.tint = ok > 0 ? 0x7dff9a : ((time % 1.4) < 0.7 ? 0x2f56c4 : 0x1b2236);
      const s = porta.badge.scale.x;
      if (s > 1) porta.badge.scale.set(Math.max(1, s - dt * 0.4));
    });
    // Crianças (quem vem pela porta traz a turma; as outras ficam no 👫)
    const lia = ctx.addChar('Isabela', { skin: SKINS[2], hairStyle: 'chiquinhas', hairColor: HAIR_COLORS[0], outfit: 'brasil', accessory: 'laco' }, 700, 930);
    const theo = ctx.addChar('Theo', { skin: SKINS[4], hairStyle: 'cachos', hairColor: HAIR_COLORS[0], outfit: 'candango', accessory: 'bone' }, 1100, 955);
    theo.hold(ctx.spawnItem('mala', 0, 0));
    void lia;
  },
};
