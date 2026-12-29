# Peixes de Garuva · Garuva Fish 3D

21 peixes e um siri-mirim inspirados nos rios de Garuva e no estuário da Babitonga, em Santa Catarina. Cada modelo inclui três níveis de detalhe, esqueleto, seis animações e mapas de cor, normal e materiais. As fichas usam nomes populares e indicam o grupo quando a identificação é incerta.

[Modelos GLB](peixes/modelos/) · [Editáveis Blender](peixes/blender/) · [Texturas](peixes/texturas/) · [Créditos](peixes/CREDITOS.md) · [Licenças](peixes/LICENSING.md)

[![Peixes de Garuva — abrir trailer](trailer/capa.jpg)](https://raw.githubusercontent.com/jnferretti/garuva-fish-3d/main/trailer/peixes.mp4)

**[▶ Trailer · 21 s · Full HD](https://raw.githubusercontent.com/jnferretti/garuva-fish-3d/main/trailer/peixes.mp4)** · [Créditos do vídeo](trailer/CREDITOS.md)

![Perfis dos 21 peixes da coleção](peixes/colecao.jpg)

## Explorar

Use Node.js 24 e npm na raiz.

```sh
npm ci
npm test
npm run dev
```

Abra o endereço local indicado pelo Vite. Arraste para girar, use a roda para aproximar e alterne animação e nível de detalhe. Acrescente `#siri-mirim` ou `#robalo-peva` ao endereço para abrir um modelo. Para gerar a galeria estática em `dist/`, execute `npm run build`.

## Reutilizar

Os GLBs usam metros. Exiba apenas uma das três malhas sobrepostas, de `lod0` (maior detalhe) a `lod2`. Os editáveis Blender abrem com os dois níveis mais simples ocultos. A medida do siri corresponde à largura da carapaça, sem as patas. A boca dos peixes aponta para +X, o dorso para +Y. A geometria procedural tem comprimento unitário.

```js
import {criarPeixe} from './peixes/index.js';
const peixe = criarPeixe('robalo-peva', 1);
peixe.scale.setScalar(0.42);
cena.add(peixe);
peixe.animar(tempoEmSegundos, 'nado'); // a cada quadro
// Ao encerrar, chame peixe.descartar().
```

São reconstruções artísticas, com texturas que usam amostras geradas por IA. As dimensões são aproximadas. Não use a coleção como chave de identificação ou prova de ocorrência local.

## Reconstruir

Os arquivos prontos dispensam geração. Para substituir os mapas e modelos, use uma cópia limpa, ImageMagick 7 e Python com bpy 4.5. Exemplo para macOS e Linux.

```sh
node peixes/gerador/atlas.mjs
node peixes/gerador/gerar.mjs
HOME=/tmp/garuva-export python3 peixes/conferir_blender.py
python3 peixes/verificar_mapas.py
npm test
```

A codificação JPEG pode variar entre versões. Antes de aceitar mapas diferentes, confira [procedência e integridade](peixes/LICENCIAMENTO.md).

## Licença

Código próprio sob [MIT](peixes/LICENSE). Arte e textos próprios sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credite **Garuva 3D · Peixes de Garuva**, inclua a fonte e a licença e indique alterações. Preserve os [avisos aplicáveis](peixes/LICENSING.md).

## Animação e memória

Use `peixe.animarLinha(segundos, comprimentoEmCm)` para simular a tração da linha e `peixe.pontoLinha(vetor)` para obter o contato em coordenadas locais num `THREE.Vector3`. Use apenas um modo de animação por quadro. `descartar()` solta o esqueleto e o material da instância e a remove da cena. A biblioteca mantém geometrias e texturas compartilhadas em cache durante a vida da página.

## Revisão de uma versão

Antes de publicar, prepare apenas os arquivos da coleção no índice Git e rode `python3 tools/revisar.py` com Gitleaks, ExifTool e zstd instalados. Confira o histórico com `gitleaks git --redact=100 .`. A integração contínua repete instalação, testes e build em Node 24. Registre o commit de cada versão aprovada e agrupe alterações de binários por versão para evitar exportações repetidas no histórico.
