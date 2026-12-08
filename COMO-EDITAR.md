# aurorangel's haven — como editar

## O que tem em cada pasta

| arquivo | pra que serve |
|---|---|
| `index.html` | os textos fixos do site (welcome, about me, thank u) |
| `js/conteudo.js` | **projetos e links** — é o que você mais vai mexer |
| `css/style.css` | cores, tamanhos, fontes |
| `js/main.js` | animações e carrossel (normalmente não precisa mexer) |
| `img/` | as imagens (já convertidas pra `.webp`, mais leves) |

## Colocar no GitHub (primeira vez)

1. Abra https://github.com/Aurorangel/aurorangel.github.io
2. **Add file → Upload files**
3. Arraste **o conteúdo** da pasta (`index.html`, `css`, `js`, `img`, este arquivo), não a pasta em si
4. Lá embaixo, **Commit changes**
5. Espere 1–2 minutos e abra https://aurorangel.github.io

Para atualizar depois: faça o mesmo com só o arquivo que mudou (o GitHub substitui).
Ou edite direto no site do GitHub: abra o arquivo → ícone de lápis → **Commit changes**.

## Adicionar um projeto

Abra `js/conteudo.js`, copie um bloco `{ ... },` da lista `PROJETOS` e cole no fim:

```js
  {
    titulo: "nome do mod",
    link: "https://www.nexusmods.com/skyrimspecialedition/mods/12345",
    codigo: "https://github.com/Aurorangel/nome-do-repo",
    imagem: "",
    destaque: true,
  },
```

- `destaque: true` → entra no carrossel **e** em sources
- `destaque: false` → só aparece em sources
- O carrossel mostra no máximo `MAX_NO_CARROSSEL` projetos (hoje: 5). Se passar disso, ficam os mais recentes.
- O número (01, 02…) é automático, pela ordem da lista.
- Imagem no card (opcional): coloque o arquivo em `img/projetos/` e escreva o caminho, ex. `"img/projetos/meu-mod.webp"`.
- Licença diferente de GPL-3 num projeto: adicione `licenca: "mit",` no bloco dele.

## Trocar os links do "my links"

No topo de `js/conteudo.js`, em `LINKS`. O do guns.lol está provisório (`guns.lol/aurorangel`).

## Ajustar o efeito dos botões

No fim de `js/main.js`, linha `const MAG = { forca: 0.3, zoom: 1.08, soltar: 30 };`

- `forca` → quanto o botão segue o mouse
- `zoom` → quanto ele cresce
- `soltar` → quantos px fora do botão o mouse precisa ir pra ele voltar ao normal

## Testar no seu PC antes de subir

Dê dois cliques no `index.html`. Funciona direto no navegador, sem instalar nada.
