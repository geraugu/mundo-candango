// Onde ficam as portas da sequência do aeroporto (x no mundo de cada cena).
// Lá fora → saguão (check-in) → elevador → raio-x → sala de embarque → avião na pista.
export const PORTA = {
  fachadaEmbarque: 1100,    // aeroporto: porta EMBARQUE da fachada
  fachadaDesembarque: 2100, // aeroporto: porta DESEMBARQUE
  saguaoEntrada: 260,       // saguão: porta de vidro (volta para fora)
  saguaoMalas: 2480,        // saguão: esteira de malas (quem chega pelo desembarque)
  saguaoElevador: 3060,     // saguão: elevador
  elevadorTerreo: 300,      // elevador: porta do térreo (esquerda)
  elevadorEmbarque: 1500,   // elevador: porta do 1º andar (direita)
  raioxElevador: 230,       // raio-x: elevador
  raioxSaida: 2880,         // raio-x: corredor para os portões
  embarqueEntrada: 150,     // embarque: corredor que vem do raio-x
  embarquePortao: 2950,     // embarque: porta do portão 7 (vai para o avião)
  pista: 2050,              // pista: avião parado no portão
};
