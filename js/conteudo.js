/* =========================================================
   conteudo.js — o que você vai editar no dia a dia fica AQUI.
   Não precisa mexer no index.html nem no main.js pra
   adicionar projeto ou trocar link.
   ========================================================= */


/* ---------- MEUS LINKS (botão "my links") ---------- */
const LINKS = {
  nexus:   "https://www.nexusmods.com/profile/imAurorangel",
  gunslol: "https://guns.lol/aurorangel",   // ← troque pelo seu link quando criar a página
  discord: "@aurorangel_",                  // aparece só como texto, não é link
  sources: "",                              // ← link do seu GitHub (botão "sources" do topo). Vazio = botão não leva a lugar nenhum
};


/* ---------- PROJETOS ----------
   Máximo de projetos no carrossel. Se você marcar mais que isso
   como destaque, o carrossel mostra os MAIS RECENTES (os últimos da lista). */
const MAX_NO_CARROSSEL = 5;

/* Como adicionar um projeto novo:
   1. copie um bloco { ... }, do "{" até o "},"
   2. cole no FIM da lista (antes do "];")
   3. troque os textos entre aspas

   titulo   → nome que aparece no card
   link     → página do mod (Nexus, etc). Se deixar "", leva pro seu perfil do Nexus
   imagem   → opcional. Ex.: "img/projetos/meu-mod.webp" (aparece escurecida no fundo do card)
   destaque → true  = aparece no carrossel
              false = fica guardado aqui, mas não aparece no site

   O número (01, 02, 03...) é automático: segue a ordem da lista. */
const PROJETOS = [
  {
    titulo: "auto perk unlocking",
    link: "",
    imagem: "",
    destaque: true,
  },
  {
    titulo: "enchantment unlocker",
    link: "",
    imagem: "",
    destaque: true,
  },
  {
    titulo: "project 03",        // ← troque pelo nome do 3º projeto
    link: "",
    imagem: "",
    destaque: true,
  },
  {
    titulo: "infinite poisons",
    link: "",
    imagem: "",
    destaque: true,
  },
];
