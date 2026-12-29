// Parâmetros visuais, não contagens taxonômicas. Zero desliga as facetas.
const acabamentos={
  'siri-mirim':[0,0,.38,.235],
  'lambari-do-rabo-amarelo':[36,.92,.58,.14],
  'lambari-do-rabo-vermelho':[38,.86,.62,.14],
  'cara':[32,.56,.54,.17],
  'jundia':[0,.25,.75,.12],
  'robalo-peva':[56,.93,.65,.11],
  'robalo-flecha':[64,1,.67,.105],
  'corvina':[71,.72,.61,.13],
  'tainha':[43,.86,.62,.13],
  'bagre':[0,.32,.76,.12],
  'linguado':[0,.08,.45,.19],
  'pescada':[82,.89,.65,.12],
  'carapeba':[42,1,.64,.12],
  'bagre-dourado':[0,.28,.73,.13],
  'bagre-branco':[0,.41,.75,.12],
  'oveva':[65,.86,.61,.13],
  'parati':[45,.79,.6,.13],
  'palombeta':[83,1.04,.72,.115],
  'peixe-rei':[58,.96,.65,.115],
  'manjuba':[49,1.06,.64,.12],
  'carapicu':[44,.98,.65,.125],
  'guaivira':[84,.93,.71,.12]
};
export function acabamento(e){
  const [linhas,nacar,filme,rugosidade]=acabamentos[e.id]??[0,0,.34,.145];
  const relevo=e.tipo==='siri'?.63:!linhas?.38:linhas<50?.59:.51;
  return {linhas,nacar,filme,rugosidade,relevo};
}
