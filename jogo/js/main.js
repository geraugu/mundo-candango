// Escolhe a cena pelo endereço (?cena=agua-mineral) e liga o motor.
import { startScene } from './engine.js';
import './music.js';
import superquadra from './scenes/superquadra.js';
import aguaMineral from './scenes/agua-mineral.js';
import esplanada from './scenes/esplanada.js';
import lago from './scenes/lago.js';
import catedral from './scenes/catedral.js';
import parque from './scenes/parque.js';
import torre from './scenes/torre.js';
import pastelaria from './scenes/pastelaria.js';
import arvense from './scenes/arvense.js';
import arvenseSala from './scenes/arvense-sala.js';
import arvenseAula from './scenes/arvense-aula.js';
import arvenseLab from './scenes/arvense-lab.js';
import arvenseHorta from './scenes/arvense-horta.js';
import planetario from './scenes/planetario.js';
import planetarioCupula from './scenes/planetario-cupula.js';
import apartamento from './scenes/apartamento.js';
import gramado from './scenes/gramado.js';
import trilha from './scenes/trilha.js';
import aeroporto from './scenes/aeroporto.js';
import aeroportoSaguao from './scenes/aeroporto-saguao.js';
import aeroportoElevador from './scenes/aeroporto-elevador.js';
import aeroportoRaiox from './scenes/aeroporto-raiox.js';
import aeroportoEmbarque from './scenes/aeroporto-embarque.js';
import aeroportoPista from './scenes/aeroporto-pista.js';
import torreDigital from './scenes/torre-digital.js';
import asadelta from './scenes/asadelta.js';
import atelie from './scenes/atelie.js';
import estrada from './scenes/estrada.js';
import cachoeira from './scenes/cachoeira.js';
import naves from './scenes/naves.js';
import saoJorge from './scenes/sao-jorge.js';
import parqueNacional from './scenes/parque-nacional.js';
import valeDaLua from './scenes/vale-da-lua.js';

const SCENES = [superquadra, esplanada, catedral, lago, parque, aguaMineral, torre, pastelaria, arvense, arvenseSala, arvenseAula, arvenseLab, arvenseHorta, planetario, planetarioCupula, apartamento, gramado, trilha, aeroporto, aeroportoSaguao, aeroportoElevador, aeroportoRaiox, aeroportoEmbarque, aeroportoPista, torreDigital, asadelta, atelie, estrada, cachoeira, naves, saoJorge, parqueNacional, valeDaLua];
const id = new URLSearchParams(location.search).get('cena') || SCENES[0].id;
const scene = SCENES.find((s) => s.id === id) || SCENES[0];

document.title = `${scene.title} · Mundo Candango`;
document.querySelector('.hud h1').innerHTML = `${scene.emoji} ${scene.title} <small>Mundo Candango</small>`;
document.querySelector('#loading strong').textContent = `Indo para ${scene.title}…`;
// lugares de Alto Paraíso: o botão Mapa volta para o mapa de lá
if (scene.mapa) document.querySelector('.hud a.btn').href = `../?mapa=${scene.mapa}`;
if (scene.tip) document.querySelector('.tip').textContent = scene.tip;

// Minijogos (ex.: descer o gramado) têm o próprio motor.
if (scene.play) scene.play();
else startScene(scene);
