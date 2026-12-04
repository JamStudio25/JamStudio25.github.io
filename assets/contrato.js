import { api, DEMO, digitos, cpfValido, mascarar, reais } from "./api.js";

const $ = (s) => document.querySelector(s);
if (DEMO) $("#faixa-demo").classList.remove("oculto");
mascarar($("#cpf"), "cpf");

const token = location.pathname.split("/contrato/")[1]?.replace(/\/$/, "")
  || new URLSearchParams(location.search).get("token") || "";

let leuAteOFim = false;
let temAssinatura = false;

async function carregar() {
  try {
    const c = await api.contrato(token);
    $("#carregando").classList.add("oculto");
    if (c.situacao === "assinado") {
      mostrarPronto(null, `Este contrato já foi assinado${c.assinado_em ? " em " + new Date(c.assinado_em).toLocaleString("pt-BR") : ""}.`);
      $("#pagar").classList.add("oculto");
      return;
    }
    $("#texto").textContent = c.texto;
    $("#resumo").textContent = `${c.aluno_nome} · Plano de ${c.plano} (${c.valor_plano}/mês)`;
    $("#quem-assina").textContent = `Quem assina é ${c.contratante_nome}${c.menor ? ", responsável legal" : ""}.`;
    $("#de-quem").textContent = c.menor ? `do aluno(a) ${c.aluno_nome}` : "minha";
    $("#tela-assinar").classList.remove("oculto");
    prepararCanvas();
    verificarLeitura();
  } catch (e) {
    $("#carregando").classList.add("oculto");
    $("#erro").textContent = e.message || "Contrato não encontrado. Confira o link.";
    $("#erro").classList.remove("oculto");
  }
}

function verificarLeitura() {
  const t = $("#texto");
  const checar = () => {
    if (t.scrollTop + t.clientHeight >= t.scrollHeight - 24) {
      leuAteOFim = true;
      $("#leitura").textContent = "Contrato lido. Agora é só assinar.";
      $("#assinar").disabled = false;
    }
  };
  t.addEventListener("scroll", checar);
  checar();
}

function prepararCanvas() {
  const cv = $("#canvas"), ctx = cv.getContext("2d");
  let larguraAtual = 0;
  const estilo = () => { ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0B2540"; };
  const ajustar = () => {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (Math.round(r.width) === larguraAtual) return;
    let copia = null;
    if (temAssinatura) { copia = document.createElement("canvas"); copia.width = cv.width; copia.height = cv.height; copia.getContext("2d").drawImage(cv, 0, 0); }
    larguraAtual = Math.round(r.width);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (copia) ctx.drawImage(copia, 0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    estilo();
  };
  ajustar();
  window.addEventListener("resize", ajustar);

  let desenhando = false;
  const ponto = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", (e) => {
    desenhando = true; cv.setPointerCapture(e.pointerId);
    ctx.beginPath(); ctx.moveTo(...ponto(e));
  });
  cv.addEventListener("pointermove", (e) => {
    if (!desenhando) return;
    ctx.lineTo(...ponto(e)); ctx.stroke();
    temAssinatura = true; $("#ass-erro").classList.add("oculto");
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => cv.addEventListener(ev, () => { desenhando = false; }));
  $("#limpar").addEventListener("click", () => { ctx.clearRect(0, 0, cv.width, cv.height); temAssinatura = false; });
}

function assinaturaPNG() {
  const cv = $("#canvas"), out = document.createElement("canvas");
  out.width = 600; out.height = Math.round(600 * cv.height / cv.width);
  const c = out.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, out.width, out.height);
  c.drawImage(cv, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}

$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#erro-assinar").classList.add("oculto");
  let ok = true;
  const nomeOk = $("#nome").value.trim().split(/\s+/).length >= 2;
  $("#nome").closest(".campo").classList.toggle("invalido", !nomeOk); ok = ok && nomeOk;
  const cpfOk = cpfValido($("#cpf").value);
  $("#cpf").closest(".campo").classList.toggle("invalido", !cpfOk); ok = ok && cpfOk;
  $("#ass-erro").classList.toggle("oculto", temAssinatura); ok = ok && temAssinatura;
  $("#aceite-erro").classList.toggle("oculto", $("#aceite").checked); ok = ok && $("#aceite").checked;
  if (!ok || !leuAteOFim) return;

  const b = $("#assinar"); b.disabled = true; b.textContent = "Assinando...";
  try {
    const r = await api.assinar({
      token,
      nome: $("#nome").value.trim(),
      cpf: digitos($("#cpf").value),
      aceite: true,
      autoriza_imagem: $("#imagem").checked,
      assinatura: assinaturaPNG(),
    });
    mostrarPronto(r);
  } catch (err) {
    $("#erro-assinar").textContent = err.message;
    $("#erro-assinar").classList.remove("oculto");
    b.disabled = false; b.textContent = "Assinar contrato";
  }
});

function mostrarPronto(r, texto) {
  $("#tela-assinar").classList.add("oculto");
  $("#tela-pronto").classList.remove("oculto");
  window.scrollTo({ top: 0 });
  if (texto) { $("#pronto-texto").textContent = texto; return; }
  if (r?.link_pagamento) {
    $("#pagar").href = r.link_pagamento;
    if (r.valor_centavos) $("#pagar").textContent = `Pagar taxa de matrícula · ${reais(r.valor_centavos)}`;
  } else {
    $("#pagar").classList.add("oculto");
    $("#pronto-texto").textContent = r?.mensagem ?? "Sua matrícula está confirmada. Até a aula!";
  }
}

carregar();
