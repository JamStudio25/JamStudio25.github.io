import { api, DEMO, PRECOS, reais, digitos, cpfValido, idade, mascarar } from "./api.js";

const $ = (s) => document.querySelector(s);
const form = $("#form");
let etapas = ["aluno", "turmas", "finalizar"];
let atual = 0;
let turmas = [];

if (DEMO) $("#faixa-demo").classList.remove("oculto");
["#a-cpf", "#r-cpf"].forEach((s) => mascarar($(s), "cpf"));
["#a-tel", "#r-tel", "#e-tel"].forEach((s) => mascarar($(s), "telefone"));

const ehMenor = () => { const i = idade($("#a-nasc").value); return i !== null && i < 18; };

$("#a-nasc").addEventListener("change", () => {
  const menor = ehMenor();
  etapas = menor ? ["aluno", "responsavel", "turmas", "finalizar"] : ["aluno", "turmas", "finalizar"];
  $("#emergencia").classList.toggle("oculto", menor || !$("#a-nasc").value);
  $("#a-cpf-dica").textContent = menor ? "Opcional para menores de idade." : "Obrigatório: quem é maior de idade assina o contrato.";
  desenharEtapas();
});

function desenharEtapas() {
  const barras = document.querySelectorAll(".etapas span");
  barras.forEach((b, i) => {
    b.classList.toggle("oculto", i >= etapas.length);
    b.className = i < atual ? "feita" : i === atual ? "atual" : "";
    if (i >= etapas.length) b.classList.add("oculto");
  });
  $("#etapa-texto").textContent = `Etapa ${atual + 1} de ${etapas.length}`;
  document.querySelectorAll(".etapa").forEach((s) => s.classList.toggle("oculto", s.dataset.etapa !== etapas[atual]));
  $("#voltar").classList.toggle("oculto", atual === 0);
  $("#avancar").textContent = atual === etapas.length - 1 ? "Ir para o contrato" : "Continuar";
}

function marcar(sel, ok) { $(sel).closest(".campo").classList.toggle("invalido", !ok); return ok; }
const preenchido = (sel, min = 2) => $(sel).value.trim().length >= min;
const emailOk = (sel) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($(sel).value.trim());
const telOk = (sel) => digitos($(sel).value).length >= 10;

function validar(etapa) {
  let ok = true;
  const v = (sel, cond) => { ok = marcar(sel, cond) && ok; };
  if (etapa === "aluno") {
    v("#a-nome", preenchido("#a-nome", 5) && $("#a-nome").value.trim().includes(" "));
    const i = idade($("#a-nasc").value);
    v("#a-nasc", i !== null && i >= 3 && i <= 100);
    const cpf = $("#a-cpf").value;
    v("#a-cpf", ehMenor() ? (!digitos(cpf) || cpfValido(cpf)) : cpfValido(cpf));
    v("#a-tel", telOk("#a-tel"));
    v("#a-email", emailOk("#a-email"));
    v("#a-end", preenchido("#a-end", 10));
  }
  if (etapa === "responsavel") {
    v("#r-nome", preenchido("#r-nome", 5) && $("#r-nome").value.trim().includes(" "));
    v("#r-cpf", cpfValido($("#r-cpf").value));
    v("#r-tel", telOk("#r-tel"));
    v("#r-email", emailOk("#r-email"));
  }
  if (etapa === "turmas") {
    ok = escolhidas().length > 0;
    $("#turmas-erro").classList.toggle("oculto", ok);
  }
  if (etapa === "finalizar") {
    ok = $("#lgpd").checked;
    $("#lgpd-erro").classList.toggle("oculto", ok);
  }
  if (!ok) document.querySelector(".invalido input, .invalido")?.scrollIntoView({ behavior: "smooth", block: "center" });
  return ok;
}

const escolhidas = () => [...document.querySelectorAll("#turmas input:checked")].map((i) => i.value);

async function carregarTurmas() {
  try {
    ({ turmas } = await api.turmas());
    $("#turmas").innerHTML = "";
    for (const t of turmas) {
      const lotada = t.vagas === 0;
      const el = document.createElement("label");
      el.className = "turma" + (lotada ? " lotada" : "");
      el.innerHTML = `<input type="checkbox" value="${t.id}" ${lotada ? "disabled" : ""}>
        <div><div class="nome"></div><div class="info"></div></div>`;
      el.querySelector(".nome").textContent = t.nome;
      if (lotada) el.querySelector(".nome").insertAdjacentHTML("beforeend", '<span class="selo">Turma lotada</span>');
      else if (t.vagas !== null && t.vagas <= 5) el.querySelector(".nome").insertAdjacentHTML("beforeend", `<span class="selo">Últimas ${t.vagas} vagas</span>`);
      el.querySelector(".info").textContent = `${t.nivel ?? ""} · ${t.horarios.join(" e ")}`;
      el.querySelector("input").addEventListener("change", (e) => {
        el.classList.toggle("marcada", e.target.checked);
        atualizarPlano();
      });
      $("#turmas").append(el);
    }
  } catch (e) {
    $("#turmas").innerHTML = `<div class="aviso erro">Não foi possível carregar as turmas. Atualize a página.</div>`;
  }
}

function atualizarPlano() {
  const n = escolhidas().length;
  $("#plano").hidden = n === 0;
  if (!n) return;
  $("#turmas-erro").classList.add("oculto");
  const q = Math.min(n, 3);
  $("#plano-nome").textContent = `Plano de ${q} ${q === 1 ? "modalidade" : "modalidades"}`;
  $("#plano-valor").textContent = reais(PRECOS[q]);
}

$("#voltar").addEventListener("click", () => { atual--; desenharEtapas(); window.scrollTo({ top: 0, behavior: "smooth" }); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#erro-geral").classList.add("oculto");
  if (!validar(etapas[atual])) return;
  if (atual < etapas.length - 1) {
    atual++; desenharEtapas(); window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const menor = ehMenor();
  const dados = {
    aluno: {
      nome: $("#a-nome").value.trim(),
      data_nascimento: $("#a-nasc").value,
      cpf: digitos($("#a-cpf").value) || undefined,
      telefone: $("#a-tel").value,
      email: $("#a-email").value.trim(),
      endereco: $("#a-end").value.trim(),
      ...(!menor && $("#e-nome").value.trim() ? {
        contato_emergencia_nome: $("#e-nome").value.trim(),
        contato_emergencia_telefone: $("#e-tel").value,
      } : {}),
    },
    responsavel: menor ? {
      nome: $("#r-nome").value.trim(),
      cpf: digitos($("#r-cpf").value),
      telefone: $("#r-tel").value,
      email: $("#r-email").value.trim(),
      parentesco: $("#r-par").value.trim() || undefined,
    } : null,
    turma_ids: escolhidas(),
    dia_vencimento: Number(form.querySelector("input[name=venc]:checked").value),
    taxa_junto: form.querySelector("input[name=taxa]:checked")?.value === "junto",
    ...(RETORNO ? { codigo_retorno: RETORNO } : {}),
    termos: ["lgpd"],
    origem: new URLSearchParams(location.search).get("origem") ?? "formulário online",
  };

  const botao = $("#avancar");
  botao.disabled = true; botao.textContent = "Enviando...";
  try {
    const r = await api.inscrever(dados);
    if (r.contrato_token) {
      location.href = `/contrato.html?token=${r.contrato_token}`;
    } else {
      form.innerHTML = `<div class="cartao sucesso"><div class="icone">✓</div><h1>Inscrição recebida!</h1>
        <p class="sub"></p></div>`;
      form.querySelector(".sub").textContent = r.mensagem ?? "O JAM vai entrar em contato pelo WhatsApp.";
    }
  } catch (err) {
    $("#erro-geral").textContent = err.message;
    $("#erro-geral").classList.remove("oculto");
    botao.disabled = false; botao.textContent = "Ir para o contrato";
  }
});

// Link de retorno (quem já foi aluno): não paga taxa de matrícula
const RETORNO = new URLSearchParams(location.search).get("retorno");
if (RETORNO) {
  document.querySelector(".taxa-op")?.remove();
  const av = document.querySelector(".aviso.info");
  if (av) av.innerHTML = "<strong>Que bom ter você de volta!</strong> Como você já foi aluno(a) do JAM, não precisa pagar a taxa de matrícula de novo. A matrícula é confirmada assim que você assinar o contrato.";
}

desenharEtapas();
carregarTurmas();
