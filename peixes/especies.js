// Comprimento de apresentação (cm), altura e largura relativas, cauda,
// profundidade da forquilha, dorso, flanco, nadadeiras, desenho e dorsais.
// Cada dorsal tem início, fim, altura anterior e posterior, número de raios.
const tipos=[
 ['Lambari-do-rabo-amarelo',10,.29,.12,.27,.082,0x40594e,0xc6daca,0xffbd16,'lambari',[[.39,.54,.105,.02,10],[.71,.76,.03,.008,3]]],
 ['Lambari-do-rabo-vermelho',8,.263,.105,.25,.074,0x384546,0xd2dadd,0xf04629,'lambari',[[.42,.55,.091,.025,9],[.72,.76,.025,.008,3]]],
 ['Cará',16,.418,.165,.23,-.02,0x374735,0xc59245,0xa54a26,'cara',[[.25,.75,.085,.128,24]]],
 ['Jundiá',33,.186,.193,.205,.05,0x3a352f,0x927e61,0x594834,'jundia',[[.31,.45,.094,.02,7],[.48,.8,.045,.022,12]]],
 ['Robalo-peva',42,.247,.119,.224,.032,0x354c43,0xb8c5b3,0xc49e39,'robalo',[[.33,.485,.099,.018,8],[.53,.704,.095,.033,11]]],
 ['Robalo-flecha',68,.188,.105,.204,.04,0x344f50,0xb2c9ce,0xb8af5a,'robalo',[[.31,.46,.087,.012,8],[.52,.69,.082,.033,11]]],
 ['Corvina',46,.277,.14,.208,-.013,0x645f49,0xd6c29b,0xb69858,'corvina',[[.275,.43,.115,.025,10],[.434,.784,.067,.026,27]]],
 ['Tainha',51,.225,.16,.252,.071,0x304349,0xabc0c4,0x596e75,'tainha',[[.368,.46,.09,.009,4],[.62,.73,.085,.01,9]]],
 ['Bagre',44,.209,.195,.266,.086,0x38414a,0x9c9b91,0x595956,'bagre',[[.29,.426,.145,.018,8],[.675,.748,.044,.015,4]]],
 ['Linguado',48,.365,.058,.155,-.025,0x594733,0x94794e,0x77603a,'linguado',[[.087,.847,.048,.024,58]]],
 ['Pescada',55,.211,.11,.17,-.04,0x354c5e,0xb8cbd2,0x847e64,'pescada',[[.276,.412,.092,.014,9],[.414,.786,.061,.016,25]]],
 ['Carapeba',34,.388,.125,.306,.09,0x546768,0xccdad6,0xd6aa3b,'carapeba',[[.27,.483,.14,.025,9],[.483,.71,.05,.02,10]]],
 ['Bagre-dourado',23,.205,.174,.265,.086,0x534838,0xb19763,0xc39138,'bagre',[[.285,.428,.133,.016,8],[.66,.755,.038,.012,5]]],
 ['Bagre-branco',57,.226,.211,.253,.074,0x37464f,0xabb7ba,0x656c71,'bagre',[[.303,.436,.154,.023,8],[.65,.751,.049,.018,5]]],
 ['Oveva',21,.338,.148,.193,-.058,0x394c5b,0xbecad1,0x858575,'oveva',[[.281,.446,.126,.019,10],[.449,.774,.073,.025,28]]],
 ['Parati',31,.208,.136,.242,.083,0x3a5652,0xc9d0bc,0x747766,'parati',[[.39,.48,.092,.01,4],[.61,.73,.09,.014,9]]],
 ['Palombeta',19,.333,.086,.32,.112,0x385974,0xd2dde0,0xb9ad70,'palombeta',[[.27,.41,.056,.019,8],[.42,.77,.09,.011,25]]],
 ['Peixe-rei',14,.151,.093,.183,.062,0x617b61,0xc2d4c7,0xbfb788,'rei',[[.48,.54,.037,.008,5],[.59,.735,.065,.013,9]]],
 ['Manjuba',17,.164,.091,.196,.068,0x234d58,0xbbced3,0x8a9483,'manjuba',[[.405,.542,.069,.012,13]]],
 ['Carapicu',15,.302,.112,.254,.079,0x566b60,0xc7d3d6,0xc8ba88,'carapicu',[[.29,.47,.099,.015,9],[.47,.73,.052,.008,10]]],
 ['Guaivira',33,.225,.077,.284,.108,0x324850,0xb8c2b5,0xc7a149,'guaivira',[[.27,.41,.032,.011,5],[.44,.798,.079,.011,20]]],
 ['Siri-mirim',11,.48,.21,0,0,0x314238,0x526d48,0x387daa,'siri',[]]
];
export const especies=tipos.map(([nome,cm,h,w,cauda,corte,dorso,flanco,fin,tipo,dorsais])=>({
 nome,cm,h,w,cauda,corte,dorso,flanco,fin,tipo,dorsais,
 id:nome.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
}));
export function textura(e){
  if(e.id==='robalo-flecha')return 'flecha';
  if(['robalo','lambari'].includes(e.tipo))return e.tipo;
  if(e.tipo==='siri')return 'quitina';
  if(e.tipo==='bagre'||e.tipo==='jundia')return 'couro';
  if(e.tipo==='linguado')return 'areia';
  if(['cara','tainha','parati'].includes(e.tipo))return 'grande';
  if(['pescada','corvina','guaivira','oveva'].includes(e.tipo))return 'miuda';
  return 'prata';
}
