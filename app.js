const $ = id => document.getElementById(id);
const INFO = {
  windows: {botao: "BAIXAR EXE", nome: "PC (Windows)", dica: "Abra o arquivo baixado. O launcher instala o jogo e avisa quando houver atualização."},
  android: {botao: "BAIXAR APK", nome: "MOBILE (Android)", dica: "Abra o APK e permita a instalação quando o Android pedir. O app avisa quando houver atualização."}
};
let dados = {platforms: {}}, escolhida = null;

function detectar() {
  const ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.userAgent;
  if (/android/i.test(ua) || /android/i.test(navigator.userAgent)) return "android";
  if (/windows/i.test(ua)) return "windows";
  return null;
}
const tamanho = b => b >= 1e9 ? (b / 1073741824).toFixed(2) + " GB" : (b / 1048576).toFixed(1) + " MB";
const data = s => new Date(s).toLocaleDateString("pt-BR");

function mostrar(p) {
  escolhida = p;
  document.querySelectorAll("[data-p]").forEach(b => b.classList.toggle("ativo", b.dataset.p === p));
  $("painel").hidden = false;
  const plat = dados.platforms[p] || {};
  const atual = plat.latest;
  // No PC o botão entrega o launcher (se publicado); no celular, o app atualizador.
  const arquivo = plat.installer || atual;
  $("versao").textContent = atual ? atual.version : "—";
  $("tamanho").textContent = arquivo ? tamanho(arquivo.size) : "—";
  $("data").textContent = atual ? data(atual.date) : "—";
  const a = $("baixar");
  const ok = arquivo && arquivo.url.startsWith("https://");
  a.textContent = ok ? INFO[p].botao : "Ainda não publicado";
  a.classList.toggle("off", !ok);
  if (ok) a.href = arquivo.url; else a.removeAttribute("href");
  $("dica").textContent = INFO[p].dica;
  $("historico").replaceChildren(...(plat.history || []).map(h => {
    const li = document.createElement("li");
    li.textContent = `v${h.version} · ${data(h.date)}\n${h.notes || "Sem notas."}`;
    return li;
  }));
}

document.querySelectorAll("[data-p]").forEach(b => b.onclick = () => mostrar(b.dataset.p));
const img = $("destaque");
img.onload = () => img.hidden = false;
img.src = "destaque.jpg?" + Date.now();

const auto = detectar();
$("detectado").textContent = auto ? "Detectado: " + INFO[auto].nome + " — você pode trocar abaixo."
  : "Não identifiquei Windows nem Android. Escolha abaixo.";
fetch("manifest.json", {cache: "no-store"})
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(m => { dados = JSON.parse(m.payload); })
  .catch(() => {})
  .finally(() => { const p = escolhida || auto; if (p) mostrar(p); });
