import { DEMO, reais, digitos } from "./api.js";
import { entrar, sair, usuario, ler, rpc, funcao, alterar, inserir, lerLinkDoEmail, definirSenha, esqueciSenha } from "./sessao.js";

const $ = (s) => document.querySelector(s);
const area = $("#area");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dataBR = (iso) => iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";
const primeiroNome = (n) => (n ?? "").split(" ")[0];
const fone = (t) => { const d = digitos(t); return d.length === 11 ? d.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3") : d.length === 10 ? d.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3") : (t ?? ""); };

const ETAPAS = {
  interessado: ["Interessado", ""], inscricao_iniciada: ["Inscrição iniciada", ""], inscricao_recebida: ["Inscrição recebida", "amarelo"],
  aguardando_pagamento: ["Aguardando pagamento", "amarelo"], matricula_confirmada: ["Matrícula confirmada", "verde"], ativo: ["Ativo", "verde"],
  pendencia_financeira: ["Pendência financeira", "vermelho"], risco_evasao: ["Risco de evasão", "vermelho"], inativo: ["Inativo", ""],
};
const chipEtapa = (e) => `<span class="chip ${ETAPAS[e]?.[1] ?? ""}">${esc(ETAPAS[e]?.[0] ?? e)}</span>`;

const ICONES = {
  inicio: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  cobrancas: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
  alunos: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .7 3.2 2.6 3.5 5.4"/></svg>',
  turmas: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7 13h4M7 17h7"/></svg>',
  agenda: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="8" cy="15" r="1"/><circle cx="12" cy="15" r="1"/><circle cx="16" cy="15" r="1"/></svg>',
  professores: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3.5"/><path d="M5 21c.8-4 3.6-6.5 7-6.5s6.2 2.5 7 6.5"/></svg>',
  horaaula: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  chamada: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3M9 12l2 2 4-4"/></svg>',
};

function linkZap(telefone, texto) {
  let d = digitos(telefone);
  if (d.length <= 11) d = "55" + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(texto)}`;
}
function mensagemCobranca(c) {
  const valor = reais(c.total_atualizado_centavos ?? c.saldo_centavos);
  const link = c.link_pagamento ? `\n\nPara pagar por PIX ou cartão de crédito: ${c.link_pagamento}` : "";
  if (c.situacao === "vencida") {
    return `Olá, ${primeiroNome(c.contato_nome)}! Tudo bem? Aqui é do JAM Studio.\n\nIdentificamos que a ${c.descricao.replace(" — JAM Studio", "").toLowerCase()} de ${c.aluno} venceu em ${dataBR(c.vencimento)}. O valor atualizado é ${valor}.${link}\n\nSe você já pagou, desconsidere esta mensagem e nos avise, por favor. Obrigado! 💛💙`;
  }
  return `Olá, ${primeiroNome(c.contato_nome)}! Tudo bem? Aqui é do JAM Studio.\n\nA ${c.descricao.replace(" — JAM Studio", "").toLowerCase()} de ${c.aluno} (${valor}) vence em ${dataBR(c.vencimento)}.${link}\n\nQualquer dúvida, é só chamar! 💛💙`;
}

function dialogo(html, aoConfirmar) {
  const d = $("#dialogo"), f = $("#dialogo-form");
  f.innerHTML = html + `<div class="aviso erro oculto" id="d-erro"></div>
    <div class="acoes"><button value="cancelar" class="botao secundario" formnovalidate>Cancelar</button>
    <button value="ok" class="botao principal" id="d-ok">Confirmar</button></div>`;
  f.onsubmit = async (e) => {
    if (e.submitter?.value !== "ok") return;
    e.preventDefault();
    const b = $("#d-ok"); b.disabled = true;
    try { await aoConfirmar(f); d.close(); }
    catch (err) { $("#d-erro").textContent = err.message; $("#d-erro").classList.remove("oculto"); b.disabled = false; }
  };
  d.showModal();
}
const aviso = (texto, tipo = "ok") => {
  const a = document.createElement("div"); a.className = `aviso ${tipo}`; a.textContent = texto;
  area.prepend(a); setTimeout(() => a.remove(), 5000);
};

async function telaInicio() {
  const [[d], funil, vencidas, risco, semPagar] = await Promise.all([
    ler("vw_dashboard"), ler("vw_funil"),
    ler("vw_cobrancas", "situacao=eq.vencida&order=vencimento"),
    ler("alunos", "etapa=eq.risco_evasao&order=nome"),
    ler("vw_cobrancas", "tipo=eq.taxa_matricula&situacao=in.(aberta,vencida)"),
  ]);
  const ordem = Object.keys(ETAPAS);
  const max = Math.max(1, ...funil.map((f) => f.total));
  funil.sort((a, b) => ordem.indexOf(a.etapa) - ordem.indexOf(b.etapa));
  area.innerHTML = `
    <div class="cabeca"><div><div class="etapa-texto">Resumo do mês</div><h1>Olá, ${esc(primeiroNome(usuario().nome))}!</h1></div></div>
    <div class="numeros">
      <div class="numero destaque"><div class="rot">Alunos ativos</div><div class="val">${d.alunos_ativos}</div></div>
      <div class="numero"><div class="rot">Recebido no mês</div><div class="val">${reais(d.recebido_mes_centavos)}</div></div>
      <div class="numero"><div class="rot">Previsto no mês</div><div class="val">${reais(d.previsto_mes_centavos)}</div></div>
      <div class="numero ${d.vencido_centavos ? "alerta" : ""}"><div class="rot">Em atraso</div><div class="val">${reais(d.vencido_centavos)}</div></div>
    </div>
    <div class="cartao"><h2>Precisam de atenção</h2><p class="sub">Toque no WhatsApp para falar com a família.</p>
      <div class="lista" id="atencao"></div></div>
    <div class="cartao"><h2>Funil de alunos</h2><p class="sub">Da primeira conversa até o aluno ativo.</p>
      <div class="funil">${funil.map((f) => `<div class="linha-f"><span>${esc(ETAPAS[f.etapa]?.[0] ?? f.etapa)}</span>
        <div><div class="barra ${["pendencia_financeira", "risco_evasao"].includes(f.etapa) ? "alerta" : ["aguardando_pagamento", "inscricao_recebida"].includes(f.etapa) ? "amarela" : ""}" style="width:${Math.max(3, f.total / max * 100)}%"></div></div>
        <strong>${f.total}</strong></div>`).join("")}</div></div>`;

  const itens = [
    ...vencidas.map((c) => ({ t: c.aluno, s: `Mensalidade vencida há ${c.dias_atraso} dias · ${reais(c.total_atualizado_centavos)}`, chip: "vermelho", rot: "Atraso", tel: c.contato_telefone, msg: mensagemCobranca(c) })),
    ...semPagar.map((c) => ({ t: c.aluno, s: `Inscreveu-se e ainda não pagou a taxa de matrícula`, chip: "amarelo", rot: "Inscrição", tel: c.contato_telefone, msg: mensagemCobranca(c) })),
    ...risco.map((a) => ({ t: a.nome, s: "Faltou 3 vezes ou mais nas últimas 4 semanas", chip: "vermelho", rot: "Faltas", tel: a.telefone,
      msg: `Olá! Aqui é do JAM Studio. Sentimos falta de ${primeiroNome(a.nome)} nas últimas aulas. Está tudo bem? Se precisar de algo, estamos por aqui!` })),
  ];
  $("#atencao").innerHTML = itens.length ? itens.map((i) => `<div class="item"><div><div class="prin">${esc(i.t)} <span class="chip ${i.chip}">${i.rot}</span></div>
    <div class="sec">${esc(i.s)}</div></div>${i.tel ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(i.tel, i.msg))}">WhatsApp</a>` : ""}</div>`).join("")
    : `<div class="vazio">Tudo em dia por aqui.</div>`;
}

let filtroCob = "abertas";
async function telaCobrancas() {
  const filtros = { abertas: "situacao=eq.aberta", vencidas: "situacao=eq.vencida", pagas: "situacao=eq.paga", todas: "" };
  const lista = await ler("vw_cobrancas", `${filtros[filtroCob]}${filtros[filtroCob] ? "&" : ""}order=vencimento`);
  const semLink = lista.filter((c) => ["aberta", "vencida"].includes(c.situacao) && (!c.link_pagamento || c.link_valor_centavos !== c.total_atualizado_centavos));
  area.innerHTML = `
    <div class="cabeca"><div><div class="etapa-texto">Financeiro</div><h1>Cobranças</h1></div>
      <button class="mini amarelo" id="b-gerar">Gerar mensalidades do mês</button></div>
    <div class="filtros">${Object.keys(filtros).map((f) => `<button data-f="${f}" class="${f === filtroCob ? "ativo" : ""}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}</div>
    ${semLink.length ? `<div class="aviso info">${semLink.length} cobrança(s) sem link ou com valor mudado (multa e juros). Gere os links antes de mandar no WhatsApp. <button class="mini" id="b-links">Gerar links</button></div>` : ""}
    <div class="lista">${lista.map((c) => `
      <div class="item"><div>
        <div class="prin">${esc(c.aluno)} ${c.situacao === "vencida" ? `<span class="chip vermelho">Vencida há ${c.dias_atraso} dias</span>` : c.situacao === "paga" ? '<span class="chip verde">Paga</span>' : ""}</div>
        <div class="sec">${esc(c.descricao.replace(" — JAM Studio", ""))} · vence ${dataBR(c.vencimento)} · ${esc(c.contato_nome)}</div></div>
        <div class="val">${reais(c.situacao === "paga" ? c.valor_liquido_centavos : c.total_atualizado_centavos)}${c.encargos_centavos ? `<div class="sec">inclui ${reais(c.encargos_centavos)} de multa e juros</div>` : ""}</div>
        ${c.situacao === "paga" ? "" : `<div class="acoes-item">
          ${c.link_pagamento && c.link_valor_centavos === c.total_atualizado_centavos ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(c.contato_telefone, mensagemCobranca(c)))}">WhatsApp</a>` : ""}
          <button class="mini" data-pagar="${esc(c.id)}">Recebi</button></div>`}
      </div>`).join("") || '<div class="vazio">Nenhuma cobrança aqui.</div>'}</div>`;

  area.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { filtroCob = b.dataset.f; telaCobrancas(); });
  $("#b-links")?.addEventListener("click", async (e) => {
    e.target.disabled = true; e.target.textContent = "Gerando...";
    try { await funcao("gerar-link-pagamento", { cobranca_ids: semLink.map((c) => c.id) }); await telaCobrancas(); aviso("Links gerados. Agora é só mandar pelo WhatsApp."); }
    catch (err) { aviso(err.message, "erro"); e.target.disabled = false; }
  });
  $("#b-gerar").onclick = () => dialogo(`<h2>Gerar mensalidades</h2><p class="sub">Cria as cobranças do mês passado (aula primeiro, pagamento depois) para todos os alunos ativos, com pacote e desconto familiar. Quem já tem cobrança do mês não recebe outra.</p>`,
    async () => { const n = await rpc("gerar_mensalidades", {}); await telaCobrancas(); aviso(n ? `${n} mensalidade(s) criada(s).` : "Nenhuma mensalidade nova: todas já estavam criadas."); });
  area.querySelectorAll("[data-pagar]").forEach((b) => b.onclick = () => {
    const c = lista.find((x) => x.id === b.dataset.pagar);
    dialogo(`<h2>Registrar pagamento</h2><p class="sub">${esc(c.aluno)} · ${esc(c.descricao.replace(" — JAM Studio", ""))}</p>
      <div class="campo"><label for="d-valor">Valor recebido (R$)</label><input id="d-valor" type="text" inputmode="decimal" value="${(c.total_atualizado_centavos / 100).toFixed(2).replace(".", ",")}"></div>
      <div class="campo"><label for="d-forma">Forma</label><select id="d-forma" class="busca"><option value="pix">PIX direto na conta</option><option value="dinheiro">Dinheiro</option><option value="cartao">Cartão</option><option value="transferencia">Transferência</option><option value="outro">Outro</option></select></div>`,
      async (f) => {
        const centavos = Math.round(Number(f.querySelector("#d-valor").value.replace(/\./g, "").replace(",", ".")) * 100);
        if (!(centavos > 0)) throw new Error("Informe um valor válido.");
        await rpc("registrar_pagamento_manual", { p_cobranca: c.id, p_valor: centavos, p_forma: f.querySelector("#d-forma").value });
        await telaCobrancas(); aviso("Pagamento registrado.");
      });
  });
}

let filtroAluno = "todos", buscaAluno = "";
async function telaAlunos() {
  const filtros = { todos: "", ativos: "etapa=in.(ativo,matricula_confirmada,pendencia_financeira,risco_evasao)", interessados: "etapa=in.(interessado,inscricao_iniciada,inscricao_recebida,aguardando_pagamento)", inativos: "etapa=eq.inativo" };
  const lista = await ler("alunos", `${filtros[filtroAluno]}${filtros[filtroAluno] ? "&" : ""}${buscaAluno ? `nome=ilike.*${encodeURIComponent(buscaAluno)}*&` : ""}order=nome`);
  area.innerHTML = `
    <div class="cabeca"><div><div class="etapa-texto">CRM</div><h1>Alunos</h1></div>
      <a class="mini amarelo" href="/inscricao.html?origem=cadastro%20pelo%20JAM" target="_blank" rel="noopener">Nova inscrição</a></div>
    <input class="busca" id="busca" type="search" placeholder="Buscar pelo nome" value="${esc(buscaAluno)}">
    <div class="filtros">${Object.keys(filtros).map((f) => `<button data-f="${f}" class="${f === filtroAluno ? "ativo" : ""}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}</div>
    <div class="lista">${lista.map((a) => `<div class="item"><div><div class="prin"><a href="#" data-ficha="${esc(a.id)}" style="color:inherit">${esc(a.nome)}</a> ${chipEtapa(a.etapa)}</div>
      <div class="sec">${esc([a.turma, a.email].filter(Boolean).join(" · "))}</div></div>
      ${a.telefone ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(a.telefone, `Olá, ${primeiroNome(a.nome)}! Aqui é do JAM Studio.`))}">WhatsApp</a>` : ""}</div>`).join("")
      || '<div class="vazio">Nenhum aluno encontrado.</div>'}</div>`;
  area.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { filtroAluno = b.dataset.f; telaAlunos(); });
  area.querySelectorAll("[data-ficha]").forEach((l) => l.onclick = (e) => { e.preventDefault(); fichaAluno(l.dataset.ficha); });
  let t; $("#busca").oninput = (e) => { clearTimeout(t); t = setTimeout(() => { buscaAluno = e.target.value.trim(); telaAlunos().then(() => { const i = $("#busca"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }); }, 350); };
}

async function telaChamada() {
  const admin = usuario().papel === "admin";
  const hoje = hojeISO();
  const d14 = new Date(); d14.setDate(d14.getDate() - 14);
  const desde = `${d14.getFullYear()}-${String(d14.getMonth() + 1).padStart(2, "0")}-${String(d14.getDate()).padStart(2, "0")}`;
  const todas = await ler("aulas", `select=id,data,hora_inicio,hora_fim,situacao,tipo,motivo_cancelamento,turma_id,turmas(nome),professores(nome),frequencias(situacao)&data=gte.${desde}&data=lte.${hoje}&order=data.desc,hora_inicio`);
  const deHoje = todas.filter((a) => a.data === hoje).sort((x, y) => x.hora_inicio.localeCompare(y.hora_inicio));
  const passadas = todas.filter((a) => a.data < hoje);
  const semChamada = passadas.filter((a) => a.situacao === "prevista");
  const cont = (a, s) => (a.frequencias ?? []).filter((f) => f.situacao === s).length;
  const status = (a) => a.situacao === "realizada" ? `<span class="chip verde">Chamada feita · ${cont(a, "presente")} presentes</span>`
    : a.situacao === "cancelada" ? `<span class="chip vermelho">Cancelada</span>`
    : a.data < hoje ? `<span class="chip vermelho">Chamada não feita</span>` : `<span class="chip">Prevista</span>`;
  const linha = (a, comBotoes) => `<div class="item"><div>
      <div class="prin">${esc(a.turmas?.nome)}${a.tipo === "reposicao" ? ' <span class="chip amarelo">Reposição</span>' : ""}</div>
      <div class="sec">${a.data !== hoje ? dataBR(a.data) + " · " : ""}${a.hora_inicio.slice(0, 5)} às ${a.hora_fim.slice(0, 5)}${admin && a.professores?.nome ? " · " + esc(primeiroNome(a.professores.nome)) : ""}
        ${a.situacao === "realizada" && (cont(a, "falta") + cont(a, "falta_justificada")) ? ` · ${cont(a, "falta")} faltas${cont(a, "falta_justificada") ? `, ${cont(a, "falta_justificada")} justificadas` : ""}` : ""}
        ${a.situacao === "cancelada" && a.motivo_cancelamento ? " · " + esc(a.motivo_cancelamento) : ""}</div></div>
      ${comBotoes && a.situacao === "prevista"
        ? `<div class="acoes-item"><button class="mini amarelo" data-aula="${esc(a.id)}">Fazer chamada</button><button class="mini" data-cancelar="${esc(a.id)}">${a.data === hoje ? "Cancelar aula" : "Aula não dada"}</button></div>`
        : a.situacao === "realizada" ? `<div class="acoes-item">${status(a)}<button class="mini" data-aula="${esc(a.id)}">Editar chamada</button></div>` : status(a)}</div>`;

  area.innerHTML = `<div class="cabeca"><div><div class="etapa-texto">${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</div>
      <h1>${admin ? "Aulas e chamadas" : "Aulas de hoje"}</h1></div></div>
    ${admin ? `<div class="numeros">
      <div class="numero destaque"><div class="rot">Aulas hoje</div><div class="val">${deHoje.length}</div></div>
      <div class="numero"><div class="rot">Chamadas feitas (14 dias)</div><div class="val">${passadas.filter((a) => a.situacao === "realizada").length}</div></div>
      <div class="numero ${semChamada.length ? "alerta" : ""}"><div class="rot">Sem chamada (14 dias)</div><div class="val">${semChamada.length}</div></div>
      <div class="numero"><div class="rot">Canceladas (14 dias)</div><div class="val">${passadas.filter((a) => a.situacao === "cancelada").length}</div></div></div>` : ""}
    <div class="lista">${deHoje.map((a) => linha(a, true)).join("") || `<div class="vazio">Nenhuma aula ${admin ? "" : "sua "}hoje.</div>`}</div>
    ${semChamada.length ? `<div class="cartao" style="margin-top:16px"><h2>Chamadas pendentes</h2><p class="sub">Aulas que já passaram e ainda não têm chamada. Se a aula aconteceu, faça a chamada agora. Se não aconteceu, toque em "Aula não dada".</p>
      <div class="lista">${semChamada.map((a) => linha(a, true)).join("")}</div></div>` : ""}
    <div class="cartao" style="margin-top:16px"><h2>Últimos 14 dias</h2>
      <div class="lista">${passadas.filter((a) => a.situacao !== "prevista").map((a) => linha(a, false)).join("") || '<div class="vazio">Sem aulas no período.</div>'}</div></div>`;

  area.querySelectorAll("[data-aula]").forEach((b) => b.onclick = () => fazerChamada(todas.find((a) => a.id === b.dataset.aula)));
  area.querySelectorAll("[data-cancelar]").forEach((b) => b.onclick = () => dialogo(
    `<h2>Cancelar aula</h2><p class="sub">${admin ? "A aula aparece em Turmas para marcar a reposição." : "Os administradores veem o cancelamento e podem marcar uma reposição."}</p>
     <div class="campo"><label for="d-motivo">Motivo</label><input id="d-motivo" type="text" placeholder="Ex.: professor doente"></div>`,
    async (f) => {
      const motivo = f.querySelector("#d-motivo").value.trim();
      if (!motivo) throw new Error("Informe o motivo.");
      await rpc("cancelar_aula", { p_aula: b.dataset.cancelar, p_motivo: motivo }); await telaChamada(); aviso("Aula cancelada.");
    }));
}

async function fazerChamada(aula) {
  const alunos = await rpc("alunos_da_turma", { p_turma: aula.turma_id, p_data: aula.data });
  const estado = Object.fromEntries(alunos.map((a) => [a.aluno_id, "presente"]));
  if (aula.situacao === "realizada") {
    const ja = await ler("frequencias", `select=aluno_id,situacao&aula_id=eq.${aula.id}`);
    ja.forEach((f) => { if (f.aluno_id in estado) estado[f.aluno_id] = f.situacao === "falta" ? "falta" : f.situacao === "falta_justificada" ? "justificada" : "presente"; });
  }
  const ciclo = { presente: "falta", falta: "justificada", justificada: "presente" };
  const rotulo = { presente: "Presente", falta: "Faltou", justificada: "Justificada" };
  area.innerHTML = `<div class="cabeca"><div><div class="etapa-texto">${aula.hora_inicio.slice(0, 5)} · chamada</div><h1>${esc(aula.turmas?.nome)}</h1></div></div>
    <p class="sub">Todos começam como presentes. Toque em quem faltou (toque de novo para falta justificada).</p>
    <div class="lista">${alunos.map((a) => `<div class="chamada-aluno" data-id="${esc(a.aluno_id)}"><div><div class="prin">${esc(a.nome)}</div>
      <div class="sec">${a.idade ?? ""} anos${a.contato_emergencia_telefone ? ` · emergência: ${esc(a.contato_emergencia_nome ?? "")} ${esc(fone(a.contato_emergencia_telefone))}` : ""}</div></div>
      <button class="estado" type="button">Presente</button></div>`).join("") || '<div class="vazio">Nenhum aluno matriculado nesta turma.</div>'}</div>
    <div class="acoes"><button class="botao secundario" id="b-voltar">Voltar</button><button class="botao principal" id="b-salvar">Salvar chamada</button></div>`;
  area.querySelectorAll(".chamada-aluno").forEach((el) => {
    const s = estado[el.dataset.id];
    el.className = "chamada-aluno " + (s === "presente" ? "" : s === "falta" ? "falta" : "justificada");
    el.querySelector(".estado").textContent = rotulo[s];
  });
  if (aula.situacao === "realizada") area.querySelector(".sub").textContent = "Editando a chamada já enviada. Toque no aluno para mudar: presente → faltou → justificada.";
  area.querySelectorAll(".chamada-aluno").forEach((el) => el.querySelector(".estado").onclick = () => {
    const id = el.dataset.id; estado[id] = ciclo[estado[id]];
    el.className = "chamada-aluno " + (estado[id] === "presente" ? "" : estado[id] === "falta" ? "falta" : "justificada");
    el.querySelector(".estado").textContent = rotulo[estado[id]];
  });
  $("#b-voltar").onclick = telaChamada;
  $("#b-salvar").onclick = async (e) => {
    e.target.disabled = true; e.target.textContent = "Salvando...";
    try {
      await rpc("registrar_chamada", { p_aula: aula.id,
        p_faltas: Object.keys(estado).filter((k) => estado[k] === "falta"),
        p_justificadas: Object.keys(estado).filter((k) => estado[k] === "justificada") });
      await telaChamada(); aviso(`Chamada salva: ${Object.values(estado).filter((v) => v === "presente").length} presentes.`);
    } catch (err) { aviso(err.message, "erro"); e.target.disabled = false; e.target.textContent = "Salvar chamada"; }
  };
}

const SIT_MAT = { pendente: ["Aguardando taxa", "amarelo"], ativa: ["Ativa", "verde"], trancada: ["Pausada", "amarelo"], cancelada: ["Encerrada", ""] };
const TIPO_INT = { whatsapp: "WhatsApp", ligacao: "Ligação", visita: "Visita", email: "E-mail", nota: "Anotação" };
async function fichaAluno(id) {
  const [[a], mats, cobs, hist, ints, resps] = await Promise.all([
    ler("alunos", `id=eq.${id}`),
    ler("matriculas", `select=id,situacao,data_inicio,data_fim,turma_id,turmas(nome)&aluno_id=eq.${id}&order=data_inicio.desc`),
    ler("vw_cobrancas", `aluno_id=eq.${id}&order=vencimento.desc`),
    ler("historico_etapas", `aluno_id=eq.${id}&order=criado_em.desc`),
    ler("interacoes", `aluno_id=eq.${id}&order=criado_em.desc`),
    ler("aluno_responsaveis", `select=parentesco,responsaveis(id,nome,telefone,email)&aluno_id=eq.${id}`),
  ]);
  const r = resps[0]?.responsaveis;
  const contratos = await ler("contratos", `select=id,token,situacao,criado_em,assinado_em,assinante_nome,assinante_cpf,ip,user_agent,hash_sha256,texto,dados,assinatura_imagem,autoriza_imagem&aluno_id=eq.${id}&order=criado_em.desc`);
  area.innerHTML = `
    <button class="limpar" id="b-volta">← Voltar para alunos</button>
    <div class="cabeca"><div><div class="etapa-texto">Ficha do aluno</div><h1>${esc(a.nome)}</h1><div style="margin-top:6px">${chipEtapa(a.etapa)}</div></div>
      ${(r?.telefone || a.telefone) ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(r?.telefone || a.telefone, `Olá, ${primeiroNome(r?.nome || a.nome)}! Aqui é do JAM Studio.`))}">WhatsApp</a>` : ""}</div>
    <div class="cartao"><div class="cabeca"><h2>Dados</h2><button class="mini amarelo" id="b-editar">Editar dados</button></div>
      <p class="sec">${esc([a.data_nascimento ? `Nascimento ${dataBR(a.data_nascimento)}` : "", fone(a.telefone), a.email, a.endereco].filter(Boolean).join(" · "))}</p>
      ${r ? `<p class="sec"><strong>Responsável:</strong> ${esc(r.nome)}${resps[0].parentesco ? ` (${esc(resps[0].parentesco)})` : ""} · ${esc(fone(r.telefone))} · ${esc(r.email ?? "")}</p>` : ""}
      <p class="sec"><strong>Vencimento:</strong> todo dia ${a.dia_vencimento ?? 10} <button class="limpar" id="b-venc">alterar</button></p></div>
    <div class="cartao"><div class="cabeca"><h2>Turmas</h2><button class="mini amarelo" id="b-mat">Matricular em turma</button></div>
      <div class="lista">${mats.map((m) => `<div class="item"><div><div class="prin">${esc(m.turmas?.nome)} <span class="chip ${SIT_MAT[m.situacao][1]}">${SIT_MAT[m.situacao][0]}</span></div>
        <div class="sec">desde ${dataBR(m.data_inicio)}${m.data_fim ? ` até ${dataBR(m.data_fim)}` : ""}</div></div>
        <div class="acoes-item">${m.situacao === "ativa" ? `<button class="mini" data-pausar="${m.id}">Pausar</button>` : ""}
          ${m.situacao === "trancada" ? `<button class="mini" data-retomar="${m.id}">Retomar</button>` : ""}
          ${["ativa", "trancada", "pendente"].includes(m.situacao) ? `<button class="mini" data-encerrar="${m.id}">Encerrar</button>` : ""}</div></div>`).join("") || '<div class="vazio">Sem turmas.</div>'}</div></div>
    <div class="cartao"><h2>Contrato</h2><div class="lista">${contratos.map((c) => `<div class="item"><div>
      <div class="prin">Contrato ${c.situacao === "assinado" ? '<span class="chip verde">Assinado</span>' : c.situacao === "cancelado" ? '<span class="chip">Cancelado</span>' : '<span class="chip amarelo">Aguardando assinatura</span>'}</div>
      <div class="sec">${c.assinado_em ? `assinado em ${new Date(c.assinado_em).toLocaleString("pt-BR")} por ${esc(c.assinante_nome)}` : `gerado em ${dataBR(c.criado_em)}`}</div></div>
      <div class="acoes-item">${c.situacao === "pendente" && (r?.telefone || a.telefone) ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(r?.telefone || a.telefone, `Olá, ${primeiroNome(r?.nome || a.nome)}! Aqui é do JAM Studio. Segue o link para ler e assinar o contrato: ${location.origin}/contrato.html?token=${c.token}`))}">Enviar link</a>` : ""}
      <button class="mini" data-contrato="${esc(c.id)}">Ver contrato</button></div></div>`).join("") || '<div class="vazio">Nenhum contrato.</div>'}</div></div>
    <div class="cartao"><h2>Cobranças</h2><div class="lista">${cobs.map((c) => `<div class="item"><div><div class="prin">${esc(c.descricao.replace(" — JAM Studio", ""))}</div>
      <div class="sec">vence ${dataBR(c.vencimento)}</div></div><div class="val">${reais(c.situacao === "paga" ? c.valor_liquido_centavos : c.total_atualizado_centavos)}
      <span class="chip ${c.situacao === "paga" ? "verde" : c.situacao === "vencida" ? "vermelho" : ""}">${c.situacao}</span></div></div>`).join("") || '<div class="vazio">Nenhuma cobrança.</div>'}</div></div>
    <div class="cartao"><div class="cabeca"><h2>Histórico e anotações</h2><button class="mini" id="b-nota">Nova anotação</button></div>
      <div class="lista">${[...ints.map((i) => ({ q: i.criado_em, t: `<strong>${TIPO_INT[i.tipo] ?? i.tipo}:</strong> ${esc(i.descricao)}` })),
        ...hist.map((h) => ({ q: h.criado_em, t: `Etapa: ${esc(ETAPAS[h.etapa_nova]?.[0] ?? h.etapa_nova)}` }))]
        .sort((x, y) => y.q.localeCompare(x.q)).map((x) => `<div class="item"><div class="sec">${dataBR(x.q)}</div><div style="flex:1">${x.t}</div></div>`).join("") || '<div class="vazio">Sem registros.</div>'}</div></div>`;

  $("#b-volta").onclick = telaAlunos;
  area.querySelectorAll("[data-contrato]").forEach((b) => b.onclick = () => abrirContrato(contratos.find((c) => c.id === b.dataset.contrato)));
  const recarregar = () => fichaAluno(id);
  $("#b-editar").onclick = () => dialogo(`<h2>Editar dados</h2>
    <div class="campo"><label for="x-nome">Nome completo</label><input id="x-nome" type="text" value="${esc(a.nome)}"></div>
    <div class="dupla"><div class="campo"><label for="x-nasc">Nascimento</label><input id="x-nasc" type="date" value="${a.data_nascimento ?? ""}"></div>
      <div class="campo"><label for="x-cpf">CPF</label><input id="x-cpf" type="text" inputmode="numeric" value="${esc(a.cpf ?? "")}"></div></div>
    <div class="dupla"><div class="campo"><label for="x-tel">Telefone (WhatsApp)</label><input id="x-tel" type="tel" inputmode="numeric" value="${esc(fone(a.telefone))}" placeholder="(47) 99999-9999"></div>
      <div class="campo"><label for="x-email">E-mail</label><input id="x-email" type="email" value="${esc(a.email ?? "")}"></div></div>
    <div class="campo"><label for="x-end">Endereço</label><input id="x-end" type="text" value="${esc(a.endereco ?? "")}"></div>
    <div class="dupla"><div class="campo"><label for="x-en">Contato de emergência</label><input id="x-en" type="text" value="${esc(a.contato_emergencia_nome ?? "")}"></div>
      <div class="campo"><label for="x-et">Telefone de emergência</label><input id="x-et" type="tel" inputmode="numeric" value="${esc(fone(a.contato_emergencia_telefone))}"></div></div>
    ${r ? `<h3 style="margin:14px 0 6px">Responsável financeiro</h3>
    <div class="campo"><label for="x-rnome">Nome</label><input id="x-rnome" type="text" value="${esc(r.nome)}"></div>
    <div class="dupla"><div class="campo"><label for="x-rtel">Telefone (recebe as cobranças)</label><input id="x-rtel" type="tel" inputmode="numeric" value="${esc(fone(r.telefone))}"></div>
      <div class="campo"><label for="x-remail">E-mail</label><input id="x-remail" type="email" value="${esc(r.email ?? "")}"></div></div>` : ""}
    <div class="campo"><label for="x-obs">Observações (só a administração vê)</label><input id="x-obs" type="text" value="${esc(a.observacoes ?? "")}"></div>`,
    async (f) => {
      const v = (s) => f.querySelector(s).value.trim();
      const tel = digitos(v("#x-tel")), cpf = digitos(v("#x-cpf"));
      if (!v("#x-nome")) throw new Error("O nome não pode ficar vazio.");
      if (tel && tel.length < 10) throw new Error("Coloque o telefone com DDD.");
      if (cpf && cpf.length !== 11) throw new Error("O CPF precisa ter 11 números.");
      try {
        await alterar("alunos", `id=eq.${id}`, { nome: v("#x-nome"), data_nascimento: v("#x-nasc") || null, cpf: cpf || null, telefone: tel || null,
          email: v("#x-email") || null, endereco: v("#x-end") || null, contato_emergencia_nome: v("#x-en") || null,
          contato_emergencia_telefone: digitos(v("#x-et")) || null, observacoes: v("#x-obs") || null });
        if (r) await alterar("responsaveis", `id=eq.${r.id}`, { nome: v("#x-rnome") || r.nome, telefone: digitos(v("#x-rtel")) || null, email: v("#x-remail") || null });
      } catch (e) { throw new Error(/duplicate|unique/i.test(e.message) ? "Já existe outro cadastro com esse CPF." : e.message); }
      await recarregar(); aviso("Dados atualizados.");
    });
  $("#b-venc").onclick = () => dialogo(`<h2>Dia de vencimento</h2><p class="sub">Vale para as próximas mensalidades deste aluno.</p>
    <div class="campo"><label for="d-dia">Dia do mês (1 a 28)</label><input id="d-dia" type="text" inputmode="numeric" value="${a.dia_vencimento ?? 10}"></div>`,
    async (f) => { const d = Number(f.querySelector("#d-dia").value); if (!(d >= 1 && d <= 28)) throw new Error("Escolha um dia de 1 a 28.");
      await alterar("alunos", `id=eq.${id}`, { dia_vencimento: d }); await recarregar(); aviso("Vencimento alterado."); });
  $("#b-mat").onclick = async () => {
    const turmas = await ler("turmas", "ativa=eq.true&order=nome");
    dialogo(`<h2>Matricular em turma</h2><div class="campo"><label for="d-turma">Turma</label><select id="d-turma" class="busca">${turmas.map((t) => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join("")}</select></div>
      <label class="aceite"><input type="checkbox" id="d-taxa"><span>Cobrar taxa de matrícula (só para quem nunca pagou)</span></label>`,
      async (f) => { await rpc("matricular_aluno", { p_aluno: id, p_turma: f.querySelector("#d-turma").value, p_cobrar_taxa: f.querySelector("#d-taxa").checked });
        await recarregar(); aviso("Matrícula feita. A mensalidade passa a contar esta turma."); });
  };
  area.querySelectorAll("[data-pausar]").forEach((b) => b.onclick = () => dialogo(`<h2>Pausar matrícula</h2><p class="sub">O aluno mantém a vaga e não paga os meses inteiros de pausa. O mês de hoje é cobrado normalmente.</p>
    <div class="campo"><label for="d-mot">Motivo</label><input id="d-mot" type="text" placeholder="Ex.: viagem, lesão"></div>`,
    async (f) => { await rpc("pausar_matricula", { p_matricula: b.dataset.pausar, p_motivo: f.querySelector("#d-mot").value.trim() || null }); await recarregar(); aviso("Matrícula pausada."); }));
  area.querySelectorAll("[data-retomar]").forEach((b) => b.onclick = () => dialogo(`<h2>Retomar matrícula</h2><p class="sub">O aluno volta para a lista de chamada hoje. O mês da volta é cobrado inteiro.</p>`,
    async () => { await rpc("retomar_matricula", { p_matricula: b.dataset.retomar }); await recarregar(); aviso("Matrícula retomada."); }));
  area.querySelectorAll("[data-encerrar]").forEach((b) => b.onclick = () => dialogo(`<h2>Encerrar matrícula</h2><p class="sub">O mês atual ainda é cobrado (aula primeiro, pagamento depois). A turma libera a vaga.</p>
    <div class="campo"><label for="d-mot">Motivo da saída</label><input id="d-mot" type="text" placeholder="Ex.: mudou de cidade"></div>`,
    async (f) => { const m = f.querySelector("#d-mot").value.trim(); if (!m) throw new Error("Informe o motivo: ele ajuda no recontato.");
      await rpc("cancelar_matricula", { p_matricula: b.dataset.encerrar, p_motivo: m }); await recarregar(); aviso("Matrícula encerrada."); }));
  $("#b-nota").onclick = () => dialogo(`<h2>Nova anotação</h2>
    <div class="campo"><label for="d-tipo">Tipo</label><select id="d-tipo" class="busca">${Object.entries(TIPO_INT).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
    <div class="campo"><label for="d-txt">O que aconteceu</label><input id="d-txt" type="text" placeholder="Ex.: mãe avisou que paga sexta"></div>`,
    async (f) => { const t = f.querySelector("#d-txt").value.trim(); if (!t) throw new Error("Escreva a anotação.");
      await inserir("interacoes", { aluno_id: id, tipo: f.querySelector("#d-tipo").value, descricao: t, autor_id: usuario().id }); await recarregar(); });
}

let mesAgenda = null;
const TIPOS_EV = { evento: "Evento", apresentacao: "Apresentação", ensaio: "Ensaio", workshop: "Workshop", feriado: "Feriado / sem aula", outro: "Outro" };
async function telaAgenda() {
  if (!document.getElementById("css-agenda")) document.head.insertAdjacentHTML("beforeend", `<style id="css-agenda">
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:8px}
.cal .dsem{font-size:12px;font-weight:700;color:var(--texto-suave);text-align:center;padding:4px 0}
.cal .dia{background:var(--branco);border:1px solid var(--borda);border-radius:10px;min-height:52px;padding:4px 6px;cursor:pointer;font:inherit;font-size:13px;font-weight:700;text-align:left;color:var(--texto)}
.cal .dia.fora{visibility:hidden}.cal .dia.hoje{border:2px solid var(--azul)}.cal .dia.sel{background:var(--azul-claro)}
.cal .pts{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cal .pt{width:7px;height:7px;border-radius:50%;background:var(--azul)}
.cal .pt.evento{background:var(--amarelo-escuro)}.cal .pt.cancelada{background:var(--erro)}.cal .pt.reposicao{background:var(--ok)}
.legenda{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--texto-suave);margin-bottom:8px}.legenda i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px}
.ag-dia h3{font-size:15px;margin:18px 0 8px;text-transform:capitalize}
.item.ag{border-left:5px solid var(--azul)}.item.ag.evento{border-left-color:var(--amarelo)}.item.ag.cancelada{border-left-color:var(--erro);opacity:.75}
.item.ag.cancelada .prin{text-decoration:line-through}.item.ag.reposicao{border-left-color:var(--ok)}
.campo input[type=time]{width:100%;font:inherit;padding:12px 14px;border-radius:10px;border:1.5px solid var(--borda);min-height:48px}
</style>`);
  const hoje = new Date();
  if (!mesAgenda) mesAgenda = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const ano = mesAgenda.getFullYear(), mes = mesAgenda.getMonth();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const ultimo = new Date(ano, mes + 1, 0);
  const itens = await rpc("agenda", { p_inicio: iso(mesAgenda), p_fim: iso(ultimo) });
  const admin = usuario().papel === "admin";
  const porDia = {};
  itens.forEach((i) => (porDia[i.data] ??= []).push(i));
  const hj = hojeISO();
  const classe = (i) => i.tipo === "aula" ? "" : ["cancelada", "reposicao"].includes(i.tipo) ? i.tipo : "evento";
  const hora = (h) => h ? h.slice(0, 5) : "";
  let grade = ["D", "S", "T", "Q", "Q", "S", "S"].map((d) => `<div class="dsem">${d}</div>`).join("");
  for (let i = 0; i < mesAgenda.getDay(); i++) grade += '<div class="dia fora"></div>';
  for (let d = 1; d <= ultimo.getDate(); d++) {
    const k = iso(new Date(ano, mes, d)), l = porDia[k] ?? [];
    grade += `<button class="dia ${k === hj ? "hoje" : ""}" data-ir="${k}">${d}<div class="pts">${l.slice(0, 8).map((i) => `<span class="pt ${classe(i)}"></span>`).join("")}</div></button>`;
  }
  const dias = Object.keys(porDia).sort();
  const lista = dias.map((k) => `<div class="ag-dia" id="dia-${k}"><h3>${k === hj ? "Hoje · " : ""}${new Date(k + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</h3><div class="lista">${porDia[k].map((i) => {
    const selo = i.tipo === "aula" ? "" : i.tipo === "cancelada" ? '<span class="chip vermelho">Cancelada</span>' : i.tipo === "reposicao" ? '<span class="chip verde">Reposição</span>' : `<span class="chip amarelo">${esc(TIPOS_EV[i.tipo] ?? i.tipo)}</span>`;
    return `<div class="item ag ${classe(i)}"><div><div class="prin">${esc(i.titulo)} ${selo} ${i.recorrente ? '<span class="chip">Toda semana</span>' : ""} ${!admin && i.minha && !i.evento_id ? '<span class="chip">Sua turma</span>' : ""}</div>
      <div class="sec">${i.hora_inicio ? `${hora(i.hora_inicio)}${i.hora_fim ? " às " + hora(i.hora_fim) : ""}` : "Dia todo"}${i.detalhe ? " · " + esc(i.detalhe) : ""}</div></div>
      ${i.pode_editar ? `<div class="acoes-item"><button class="mini" data-editar="${esc(i.evento_id)}">Editar</button><button class="mini" data-apagar="${esc(i.evento_id)}">Apagar</button></div>` : ""}</div>`;
  }).join("")}</div></div>`).join("") || '<div class="vazio">Nada marcado neste mês.</div>';

  area.innerHTML = `<div class="cabeca"><div><div class="etapa-texto">Agenda do JAM</div><h1 style="text-transform:capitalize">${mesAgenda.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h1></div>
    <div class="acoes-item"><button class="mini" id="m-ant" aria-label="Mês anterior">◀</button><button class="mini" id="m-hoje">Hoje</button><button class="mini" id="m-prox" aria-label="Próximo mês">▶</button><button class="mini amarelo" id="b-evento">+ Adicionar</button></div></div>
    <div class="legenda"><span><i style="background:var(--azul)"></i>Aula</span><span><i style="background:var(--amarelo-escuro)"></i>Evento</span><span><i style="background:var(--ok)"></i>Reposição</span><span><i style="background:var(--erro)"></i>Cancelada</span></div>
    <div class="cal">${grade}</div>${lista}`;

  $("#m-ant").onclick = () => { mesAgenda = new Date(ano, mes - 1, 1); telaAgenda(); };
  $("#m-prox").onclick = () => { mesAgenda = new Date(ano, mes + 1, 1); telaAgenda(); };
  $("#m-hoje").onclick = () => { mesAgenda = null; telaAgenda().then(() => document.getElementById("dia-" + hojeISO())?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  area.querySelectorAll("[data-ir]").forEach((b) => b.onclick = () => {
    area.querySelectorAll(".dia.sel").forEach((x) => x.classList.remove("sel")); b.classList.add("sel");
    const alvo = document.getElementById("dia-" + b.dataset.ir);
    if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" }); else aviso("Nada marcado neste dia.", "info");
  });
  const formEvento = (e = {}) => `<h2>${e.id ? "Editar item da agenda" : "Adicionar na agenda"}</h2>
    <div class="campo"><label for="e-tit">O que é</label><input id="e-tit" type="text" value="${esc(e.titulo ?? "")}" placeholder="Ex.: Ensaio da CIA JAM"></div>
    <div class="campo"><label for="e-tipo">Tipo</label><select id="e-tipo" class="busca">${Object.entries(TIPOS_EV).map(([k, v]) => `<option value="${k}" ${e.tipo === k ? "selected" : ""}>${v}</option>`).join("")}</select>
      <div class="dica">"Feriado / sem aula" tira as aulas daquele dia da agenda.</div></div>
    <div class="campo"><label for="e-data">Data</label><input id="e-data" type="date" value="${e.data ?? ""}"></div>
    <label class="aceite"><input type="checkbox" id="e-rep" ${e.repete ? "checked" : ""}><span><strong>Repetir toda semana</strong> (ex.: uma turma nova)</span></label>
    <div id="e-rep-box" class="${e.repete ? "" : "oculto"}">
      <div class="campo"><label>Em quais dias</label><div class="opcoes">${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((n, i) => `<div class="opcao"><input type="checkbox" class="e-dia" id="e-dia${i}" value="${i}" ${(e.dias_semana ?? []).includes(i) ? "checked" : ""}><label for="e-dia${i}" style="font-size:14px;padding:10px 2px">${n}</label></div>`).join("")}</div>
        <div class="dica">Sem marcar nenhum, repete no mesmo dia da semana da data acima.</div></div>
      <div class="campo"><label for="e-ate">Repetir até</label><input id="e-ate" type="date" value="${e.repete_ate ?? ""}"><div class="dica">Deixe em branco para repetir para sempre.</div></div>
      ${e.id && e.repete ? '<div class="aviso info">A mudança vale para todas as repetições.</div>' : ""}
    </div>
    <div class="dupla"><div class="campo"><label for="e-h1">Início</label><input id="e-h1" type="time" value="${hora(e.hora_inicio)}"></div>
      <div class="campo"><label for="e-h2">Fim</label><input id="e-h2" type="time" value="${hora(e.hora_fim)}"></div></div>
    <div class="campo"><label for="e-local">Local</label><input id="e-local" type="text" value="${esc(e.local ?? "")}" placeholder="Opcional"></div>
    <div class="campo"><label for="e-desc">Observação</label><input id="e-desc" type="text" value="${esc(e.descricao ?? "")}" placeholder="Opcional"></div>`;
  const lerForm = (f) => {
    const v = (s) => f.querySelector(s).value.trim();
    if (!v("#e-tit")) throw new Error("Escreva o que é.");
    if (!v("#e-data")) throw new Error("Escolha a data.");
    const rep = f.querySelector("#e-rep").checked;
    const dias = [...f.querySelectorAll(".e-dia:checked")].map((x) => Number(x.value));
    if (rep && v("#e-ate") && v("#e-ate") < v("#e-data")) throw new Error("A data final da repetição precisa ser depois da data inicial.");
    return { titulo: v("#e-tit"), tipo: v("#e-tipo"), data: v("#e-data"), hora_inicio: v("#e-h1") || null, hora_fim: v("#e-h2") || null, local: v("#e-local") || null, descricao: v("#e-desc") || null,
      repete: rep, dias_semana: rep && dias.length ? dias : null, repete_ate: rep ? (v("#e-ate") || null) : null };
  };
  const abrirForm = (e, salvar) => {
    dialogo(formEvento(e), salvar);
    const c = document.querySelector("#e-rep");
    c.onchange = () => document.querySelector("#e-rep-box").classList.toggle("oculto", !c.checked);
  };
  $("#b-evento").onclick = () => abrirForm({}, async (f) => {
    const ev = lerForm(f);
    await inserir("eventos", ev);
    const d = new Date(ev.data + "T12:00:00"); mesAgenda = new Date(d.getFullYear(), d.getMonth(), 1);
    await telaAgenda(); aviso("Adicionado na agenda.");
  });
  area.querySelectorAll("[data-editar]").forEach((b) => b.onclick = async () => {
    const [e] = await ler("eventos", `id=eq.${b.dataset.editar}`);
    abrirForm(e, async (f) => { await alterar("eventos", `id=eq.${e.id}`, lerForm(f)); await telaAgenda(); aviso("Agenda atualizada."); });
  });
  area.querySelectorAll("[data-apagar]").forEach((b) => b.onclick = () => dialogo(`<h2>Apagar da agenda?</h2><p class="sub">O item some da agenda de todo mundo. Se ele se repete, todas as repetições somem juntas.</p>`,
    async () => { await rpc("apagar_evento", { p_evento: b.dataset.apagar }); await telaAgenda(); aviso("Apagado da agenda."); }));
  if (ano === hoje.getFullYear() && mes === hoje.getMonth()) document.getElementById("dia-" + hj)?.scrollIntoView({ block: "start" });
}

function abrirContrato(c) {
  const w = window.open("", "_blank");
  if (!w) { aviso("O navegador bloqueou a janela do contrato. Permita pop-ups para este site.", "erro"); return; }
  const cpf = (d) => String(d ?? "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  const registro = c.situacao === "assinado" ? `<h2>Registro da assinatura eletrônica</h2><table>
    <tr><td>Assinado por</td><td>${esc(c.assinante_nome)} · CPF ${esc(cpf(c.assinante_cpf))}</td></tr>
    <tr><td>Data e hora</td><td>${new Date(c.assinado_em).toLocaleString("pt-BR")}</td></tr>
    <tr><td>Endereço de internet (IP)</td><td>${esc(c.ip ?? "—")}</td></tr>
    <tr><td>Aparelho</td><td>${esc(c.user_agent ?? "—")}</td></tr>
    <tr><td>Uso de imagem</td><td>${c.autoriza_imagem ? "Autorizado" : "Não autorizado"}</td></tr>
    <tr><td>Impressão digital do texto (SHA-256)</td><td style="word-break:break-all">${esc(c.hash_sha256)}</td></tr></table>`
    : "<p><strong>Este contrato ainda não foi assinado.</strong></p>";
  w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Contrato — ${esc(c.dados?.aluno_nome ?? "JAM Studio")}</title>
<style>body{font-family:Georgia,"Times New Roman",serif;max-width:760px;margin:28px auto;padding:0 20px;color:#0B2540;line-height:1.6}
pre{white-space:pre-wrap;font-family:inherit;font-size:15px}h2{font-family:system-ui,sans-serif;font-size:17px;margin-top:32px;border-top:3px solid #FFC702;padding-top:14px}
table{border-collapse:collapse;font-family:system-ui,sans-serif;font-size:13px;width:100%}td{border:1px solid #D9E2EC;padding:6px 8px;vertical-align:top}td:first-child{width:210px;font-weight:600}
.ass{max-width:320px;border-bottom:1px solid #0B2540}.bt{font-family:system-ui,sans-serif;background:#FFC702;color:#0B2540;border:0;border-radius:10px;padding:12px 20px;font-weight:800;font-size:15px;cursor:pointer}
@media print{.bt{display:none}body{margin:0}}</style></head><body>
<button class="bt" onclick="print()">Imprimir ou salvar em PDF</button>
<pre>${esc(c.texto)}</pre>
${c.assinatura_imagem ? `<h2>Assinatura</h2><img class="ass" src="${esc(c.assinatura_imagem)}" alt="Assinatura">` : ""}
${registro}</body></html>`);
  w.document.close();
}

async function turmaAlunos(id) {
  const [[t], mats, hs] = await Promise.all([
    ler("turmas", `select=id,nome,capacidade,turma_professores(professores(nome))&id=eq.${id}`),
    ler("matriculas", `select=id,situacao,data_inicio,alunos(id,nome,data_nascimento,telefone)&turma_id=eq.${id}&situacao=in.(ativa,trancada,pendente)`),
    ler("horarios", `turma_id=eq.${id}&order=dia_semana`),
  ]);
  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const idade = (d) => d ? Math.floor((Date.now() - new Date(d + "T12:00:00")) / 31557600000) : null;
  const ordem = { ativa: 0, pendente: 1, trancada: 2 };
  mats.sort((x, y) => ordem[x.situacao] - ordem[y.situacao] || x.alunos.nome.localeCompare(y.alunos.nome));
  area.innerHTML = `<button class="limpar" id="b-volta-t">← Voltar para turmas</button>
    <div class="cabeca"><div><div class="etapa-texto">Turma</div><h1>${esc(t.nome)}</h1>
      <p class="sub" style="margin:8px 0 0">${hs.map((h) => `${DIAS[h.dia_semana]} ${h.hora_inicio.slice(0, 5)}–${h.hora_fim.slice(0, 5)}`).join(" · ")}${(t.turma_professores ?? []).length ? " · " + esc(t.turma_professores.map((x) => x.professores?.nome).join(", ")) : ""}</p></div></div>
    <div class="numeros"><div class="numero destaque"><div class="rot">Alunos ativos</div><div class="val">${mats.filter((m) => m.situacao === "ativa").length}</div></div>
      <div class="numero"><div class="rot">Pausados</div><div class="val">${mats.filter((m) => m.situacao === "trancada").length}</div></div>
      <div class="numero"><div class="rot">Vagas livres</div><div class="val">${t.capacidade ? Math.max(t.capacidade - mats.length, 0) : "∞"}</div></div></div>
    <div class="lista">${mats.map((m) => `<div class="item"><div><div class="prin"><a href="#" data-ficha="${esc(m.alunos.id)}" style="color:inherit">${esc(m.alunos.nome)}</a> <span class="chip ${SIT_MAT[m.situacao][1]}">${SIT_MAT[m.situacao][0]}</span></div>
      <div class="sec">${[idade(m.alunos.data_nascimento) != null ? idade(m.alunos.data_nascimento) + " anos" : "", "desde " + dataBR(m.data_inicio), fone(m.alunos.telefone)].filter(Boolean).join(" · ")}</div></div>
      ${m.alunos.telefone ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(m.alunos.telefone, `Olá, ${primeiroNome(m.alunos.nome)}! Aqui é do JAM Studio.`))}">WhatsApp</a>` : ""}</div>`).join("") || '<div class="vazio">Nenhum aluno nesta turma ainda.</div>'}</div>`;
  $("#b-volta-t").onclick = telaTurmas;
  area.querySelectorAll("[data-ficha]").forEach((l) => l.onclick = (e) => { e.preventDefault(); fichaAluno(l.dataset.ficha); });
}

async function telaTurmas() {
  const [turmas, canceladas, reposicoes, profs] = await Promise.all([
    ler("turmas", "select=id,nome,capacidade,ativa,publica,turma_professores(professores(nome)),matriculas(situacao)&order=nome"),
    ler("aulas", "select=id,data,hora_inicio,hora_fim,motivo_cancelamento,turmas(nome)&situacao=eq.cancelada&order=data.desc&limit=30"),
    ler("aulas", "select=reposicao_de&tipo=eq.reposicao"),
    ler("professores", "select=id,nome,email,perfil_id&ativo=eq.true&order=nome"),
  ]);
  const jaRepostas = new Set(reposicoes.map((r) => r.reposicao_de));
  const pendentes = canceladas.filter((a) => !jaRepostas.has(a.id));
  area.innerHTML = `
    <div class="cabeca"><div><div class="etapa-texto">Pedagógico</div><h1>Turmas</h1></div><button class="mini amarelo" id="b-nova-turma">+ Nova turma</button></div>
    ${pendentes.length ? `<div class="cartao"><h2>Aulas canceladas sem reposição</h2><div class="lista">${pendentes.map((a) => `<div class="item"><div>
      <div class="prin">${esc(a.turmas?.nome)} · ${dataBR(a.data)}</div><div class="sec">${esc(a.motivo_cancelamento ?? "")}</div></div>
      <button class="mini amarelo" data-repor="${esc(a.id)}" data-h1="${a.hora_inicio.slice(0, 5)}" data-h2="${a.hora_fim.slice(0, 5)}">Marcar reposição</button></div>`).join("")}</div></div>` : ""}
    <div class="lista">${turmas.map((t) => { const n = (t.matriculas ?? []).filter((m) => ["ativa", "pendente", "trancada"].includes(m.situacao)).length;
      return `<div class="item"><div><div class="prin"><a href="#" data-turma="${esc(t.id)}" style="color:inherit">${esc(t.nome)}</a> ${t.publica === false ? '<span class="chip amarelo">Só equipe · seletiva</span>' : ""} ${n >= t.capacidade ? '<span class="chip vermelho">Lotada</span>' : ""}</div>
      <div class="sec">${esc((t.turma_professores ?? []).map((x) => x.professores?.nome).join(", ") || "sem professor")}</div></div>
      <div class="val">${n}/${t.capacidade ?? "∞"} <span class="sec">alunos</span></div></div>`; }).join("")}</div>
    <div class="cartao" style="margin-top:16px"><h2>Equipe e acessos</h2><p class="sub">Quem recebe convite cria a própria senha pelo e-mail.</p>
      <div class="lista">${profs.map((p) => `<div class="item"><div><div class="prin">${esc(p.nome)}</div><div class="sec">${esc(p.email ?? "sem e-mail")}</div></div>
        ${p.perfil_id ? '<span class="chip verde">Com acesso</span>' : `<button class="mini" data-convidar="${esc(p.id)}" data-nome="${esc(p.nome)}">Convidar</button>`}</div>`).join("")}</div></div>`;

  area.querySelectorAll("[data-turma]").forEach((l) => l.onclick = (e) => { e.preventDefault(); turmaAlunos(l.dataset.turma); });
  $("#b-nova-turma").onclick = async () => {
    const mods = await ler("modalidades", "ativa=eq.true&order=nome");
    dialogo(`<h2>Nova turma</h2>
      <div class="campo"><label for="t-nome">Nome da turma</label><input id="t-nome" type="text" placeholder="Ex.: Afro Style Adulto"></div>
      <div class="dupla"><div class="campo"><label for="t-mod">Modalidade</label><input id="t-mod" type="text" list="t-mods" placeholder="Escolha ou escreva">
        <datalist id="t-mods">${mods.map((m) => `<option value="${esc(m.nome)}">`).join("")}</datalist></div>
        <div class="campo"><label for="t-nivel">Nível</label><input id="t-nivel" type="text" placeholder="Ex.: Iniciante"></div></div>
      <div class="campo"><label>Dias da semana</label><div class="opcoes">${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((n, i) => `<div class="opcao"><input type="checkbox" class="t-dia" id="t-dia${i}" value="${i}"><label for="t-dia${i}" style="font-size:14px;padding:10px 2px">${n}</label></div>`).join("")}</div></div>
      <div class="dupla"><div class="campo"><label for="t-h1">Começa</label><input id="t-h1" type="time" class="busca"></div>
        <div class="campo"><label for="t-h2">Termina</label><input id="t-h2" type="time" class="busca"></div></div>
      <div class="dupla"><div class="campo"><label for="t-prof">Professor(a)</label><select id="t-prof" class="busca"><option value="">Definir depois</option>${profs.map((p) => `<option value="${esc(p.id)}">${esc(p.nome)}</option>`).join("")}<option value="novo">Outro (novo professor)</option></select>
          <input id="t-prof-nome" type="text" class="busca oculto" placeholder="Nome completo do professor"></div>
        <div class="campo"><label for="t-cap">Vagas</label><input id="t-cap" type="text" inputmode="numeric" value="35"></div></div>
      <div class="campo"><label for="t-faixa">Faixa etária</label><input id="t-faixa" type="text" placeholder="Opcional. Ex.: 8 a 12 anos"></div>
      <label class="aceite"><input type="checkbox" id="t-publica" checked><span><strong>Aparece no formulário de inscrição.</strong> Desmarque para grupos por seletiva: só a equipe vê, e vocês matriculam pela ficha do aluno.</span></label>
      <label class="aceite"><input type="checkbox" id="t-pacote" checked><span>Conta na mensalidade (entra no pacote de 1, 2 ou 3 modalidades). Desmarque para grupos como a CIA JAM.</span></label>`,
      async (f) => {
        const v = (s) => f.querySelector(s).value.trim();
        const prof = v("#t-prof");
        const id = await rpc("criar_turma", { p: {
          nome: v("#t-nome"), modalidade: v("#t-mod"), nivel: v("#t-nivel"), faixa_etaria: v("#t-faixa"), capacidade: v("#t-cap"),
          conta_no_pacote: f.querySelector("#t-pacote").checked, publica: f.querySelector("#t-publica").checked,
          dias: [...f.querySelectorAll(".t-dia:checked")].map((x) => Number(x.value)),
          hora_inicio: v("#t-h1"), hora_fim: v("#t-h2"),
          professor_id: prof && prof !== "novo" ? prof : null, professor_nome: prof === "novo" ? v("#t-prof-nome") : null,
        } });
        if (!id) throw new Error("Não foi possível criar a turma.");
        await telaTurmas(); aviso("Turma criada! Ela já aparece na inscrição, na agenda e na chamada.");
      });
    const sel = document.querySelector("#t-prof");
    sel.onchange = () => document.querySelector("#t-prof-nome").classList.toggle("oculto", sel.value !== "novo");
  };
  area.querySelectorAll("[data-repor]").forEach((b) => b.onclick = () => dialogo(`<h2>Marcar reposição</h2>
    <div class="campo"><label for="d-data">Data</label><input id="d-data" type="date"></div>
    <div class="dupla"><div class="campo"><label for="d-h1">Início</label><input id="d-h1" type="text" value="${b.dataset.h1}"></div>
    <div class="campo"><label for="d-h2">Fim</label><input id="d-h2" type="text" value="${b.dataset.h2}"></div></div>`,
    async (f) => { const d = f.querySelector("#d-data").value; if (!d) throw new Error("Escolha a data.");
      await rpc("criar_reposicao", { p_aula_cancelada: b.dataset.repor, p_data: d, p_hora_inicio: f.querySelector("#d-h1").value, p_hora_fim: f.querySelector("#d-h2").value });
      await telaTurmas(); aviso("Reposição marcada. Ela aparece na chamada do dia."); }));
  area.querySelectorAll("[data-convidar]").forEach((b) => b.onclick = () => dialogo(`<h2>Convidar ${esc(b.dataset.nome)}</h2>
    <div class="campo"><label for="d-email">E-mail</label><input id="d-email" type="email" placeholder="o e-mail que a pessoa já usa"></div>
    <div class="campo"><label for="d-papel">Acesso</label><select id="d-papel" class="busca"><option value="professor">Professor: só as próprias turmas</option><option value="admin">Administrador: tudo</option></select></div>`,
    async (f) => { const email = f.querySelector("#d-email").value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Informe um e-mail válido.");
      await funcao("convidar-usuario", { email, nome: b.dataset.nome, papel: f.querySelector("#d-papel").value, professor_id: b.dataset.convidar });
      await telaTurmas(); aviso("Convite enviado. A pessoa recebe um e-mail para criar a senha."); }));
}

let mesHA = null;
async function telaHoraAula(profSel = null) {
  const hoje = new Date();
  if (!mesHA) mesHA = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
  const linhas = await rpc("hora_aula", { p_mes: iso(mesHA) });
  const nomeMes = mesHA.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const profs = {};
  linhas.forEach((l) => { (profs[l.professor_id] ??= { id: l.professor_id, nome: l.professor, turmas: [] }).turmas.push(l); });
  const soma = (arr, k) => arr.reduce((s, x) => s + Number(x[k] || 0), 0);
  const pend = (n) => n ? `<span class="chip vermelho">${n} ${n === 1 ? "chamada pendente" : "chamadas pendentes"}</span>` : "";
  const nav = `<div class="acoes-item"><button class="mini" id="ha-ant" aria-label="Mês anterior">◀</button><button class="mini" id="ha-hoje">Este mês</button><button class="mini" id="ha-prox" aria-label="Próximo mês">▶</button></div>`;
  const regra = `<p class="sub" style="margin-top:14px">Regra: conta só aula com <strong>chamada feita</strong>, R$ 50 por aula, nas turmas regulares (grupos competitivos como CIA JAM e K-JAM não entram). Aula sem chamada ou cancelada não conta. Chamada atrasada pode ser feita em Professores → Chamada e passa a contar. Bônus por turma no mês, se o professor deu aula nela: mais de 10 alunos R$ 100, mais de 20 R$ 200, mais de 30 R$ 300.</p>`;
  const admin = usuario().papel === "admin";
  if (!admin) profSel = Object.keys(profs)[0] ?? null;
  const p = profSel && profs[profSel];
  if (!p) {
    const lista = Object.values(profs).sort((a, b) => a.nome.localeCompare(b.nome));
    const pendTot = soma(linhas, "chamadas_pendentes");
    area.innerHTML = `<div class="cabeca"><div><div class="etapa-texto">Professores · hora aula</div><h1 style="text-transform:capitalize">${nomeMes}</h1></div>${nav}</div>
      <div class="numeros"><div class="numero destaque"><div class="rot">Total a pagar até agora</div><div class="val">${reais(soma(linhas, "total_centavos"))}</div></div>
        <div class="numero"><div class="rot">Aulas dadas</div><div class="val">${soma(linhas, "aulas_dadas")}</div></div>
        <div class="numero ${pendTot ? "alerta" : ""}"><div class="rot">Chamadas pendentes</div><div class="val">${pendTot}</div></div>
        <div class="numero"><div class="rot">Bônus</div><div class="val">${reais(soma(linhas, "bonus_centavos"))}</div></div></div>
      <div class="lista">${lista.map((x) => `<div class="item"><div><div class="prin"><a href="#" data-prof="${esc(x.id)}" style="color:inherit">${esc(x.nome)}</a> ${pend(soma(x.turmas, "chamadas_pendentes"))}</div>
        <div class="sec">${soma(x.turmas, "aulas_dadas")} aulas dadas · ${reais(soma(x.turmas, "valor_aulas_centavos"))} + bônus ${reais(soma(x.turmas, "bonus_centavos"))} · ainda faltam ${soma(x.turmas, "previstas")} aulas no mês</div></div>
        <div class="val">${reais(soma(x.turmas, "total_centavos"))}</div><button class="mini" data-prof="${esc(x.id)}">Ver detalhes</button></div>`).join("") || '<div class="vazio">Nenhum professor com turma regular.</div>'}</div>${regra}`;
  } else {
    area.innerHTML = `<button class="limpar" id="ha-volta">← Voltar para professores</button>
      <div class="cabeca"><div><div class="etapa-texto" style="text-transform:capitalize">Hora aula · ${nomeMes}</div><h1>${esc(p.nome)}</h1></div>${nav}</div>
      <div class="numeros"><div class="numero destaque"><div class="rot">Total até agora</div><div class="val">${reais(soma(p.turmas, "total_centavos"))}</div></div>
        <div class="numero"><div class="rot">${soma(p.turmas, "aulas_dadas")} aulas × R$ 50</div><div class="val">${reais(soma(p.turmas, "valor_aulas_centavos"))}</div></div>
        <div class="numero"><div class="rot">Bônus</div><div class="val">${reais(soma(p.turmas, "bonus_centavos"))}</div></div></div>
      <div class="lista">${p.turmas.map((t) => `<div class="item"><div><div class="prin">${esc(t.turma)} ${t.bonus_centavos ? `<span class="chip verde">Bônus ${reais(t.bonus_centavos)}</span>` : ""} ${pend(t.chamadas_pendentes)}</div>
        <div class="sec">${t.aulas_dadas} aulas dadas × R$ 50 = ${reais(t.valor_aulas_centavos)} · ${t.alunos} alunos${t.canceladas ? ` · ${t.canceladas} cancelada(s)` : ""}${t.reposicoes ? ` · ${t.reposicoes} reposição(ões)` : ""}${t.previstas ? ` · faltam ${t.previstas} no mês` : ""}</div></div>
        <div class="val">${reais(t.total_centavos)}</div></div>`).join("")}</div>${regra}`;
    if (admin) $("#ha-volta").onclick = () => telaHoraAula(); else $("#ha-volta").remove();
  }
  $("#ha-ant").onclick = () => { mesHA = new Date(mesHA.getFullYear(), mesHA.getMonth() - 1, 1); telaHoraAula(profSel); };
  $("#ha-prox").onclick = () => { mesHA = new Date(mesHA.getFullYear(), mesHA.getMonth() + 1, 1); telaHoraAula(profSel); };
  $("#ha-hoje").onclick = () => { mesHA = null; telaHoraAula(profSel); };
  area.querySelectorAll("[data-prof]").forEach((b) => b.onclick = (e) => { e.preventDefault(); telaHoraAula(b.dataset.prof); });
}

const TELAS = { inicio: ["Início", telaInicio], cobrancas: ["Cobranças", telaCobrancas], alunos: ["Alunos", telaAlunos], turmas: ["Turmas", telaTurmas], chamada: ["Chamada", telaChamada], horaaula: ["Hora aula", telaHoraAula], agenda: ["Agenda", telaAgenda] };
let grupoAberto = false;
const permitidas = () => usuario()?.papel === "admin" ? ["inicio", "cobrancas", "alunos", "turmas", "chamada", "horaaula", "agenda"] : ["chamada", "horaaula", "agenda"];

async function abrir() {
  const telas = permitidas();
  const atual = telas.includes(location.hash.slice(1)) ? location.hash.slice(1) : telas[0];
  const link = (t, sub) => `<a href="#${t}" class="${t === atual ? "ativo" : ""}${sub ? " subitem" : ""}">${ICONES[t]}<span>${TELAS[t][0]}</span></a>`;
  const grupoProf = ["chamada", "horaaula"].filter((t) => telas.includes(t));
  const usaGrupo = grupoProf.length > 1;
  const aberto = usaGrupo && (grupoAberto || grupoProf.includes(atual));
  $("#menu").innerHTML = telas.filter((t) => !(usaGrupo && grupoProf.includes(t) && t !== grupoProf[0])).map((t) => usaGrupo && t === grupoProf[0]
      ? `<a href="#" class="grupo${aberto ? " aberto" : ""}" id="m-prof">${ICONES.professores}<span>${usuario().papel === "admin" ? "Professores" : "Minhas aulas"}</span><span class="seta">${aberto ? "▴" : "▾"}</span></a>
         <div class="sub${aberto ? "" : " oculto"}" id="m-prof-sub">${grupoProf.map((g) => link(g, true)).join("")}</div>`
      : link(t)).join("")
    + `<div class="quem">${esc(usuario().nome)}<br><button id="b-sair">Sair</button></div>`;
  $("#b-sair").onclick = () => { sair(); location.hash = ""; iniciar(); };
  const mp = document.querySelector("#m-prof");
  if (mp) mp.onclick = (e) => { e.preventDefault(); grupoAberto = !document.querySelector("#m-prof-sub").classList.toggle("oculto"); mp.querySelector(".seta").textContent = grupoAberto ? "▴" : "▾"; };
  area.innerHTML = '<div class="vazio">Carregando...</div>';
  try { await TELAS[atual][1](); } catch (e) { area.innerHTML = ""; aviso(e.message, "erro"); }
}

function iniciar() {
  const u = usuario();
  $("#tela-login").classList.toggle("oculto", !!u);
  $("#tela-painel").classList.toggle("oculto", !u);
  if (u) { $("#saudacao").textContent = u.papel === "admin" ? "Administração" : "Professor(a)"; abrir(); }
}

function telaCriarSenha(tipo) {
  $("#tela-login").classList.remove("oculto");
  $("#form-login").innerHTML = `<h2>${tipo === "invite" ? "Bem-vindo(a) ao JAM!" : "Nova senha"}</h2>
    <p class="sub">Crie sua senha para entrar no sistema. Use pelo menos 8 caracteres.</p>
    <div class="campo"><label for="s1">Senha</label><input id="s1" type="password" autocomplete="new-password"></div>
    <div class="campo"><label for="s2">Repita a senha</label><input id="s2" type="password" autocomplete="new-password"></div>
    <div class="aviso erro oculto" id="erro-login" role="alert"></div>
    <div class="acoes"><button class="botao principal" type="submit" id="b-entrar">Salvar e entrar</button></div>`;
  $("#form-login").onsubmit = async (e) => {
    e.preventDefault();
    const s1 = $("#s1").value, s2 = $("#s2").value, erro = $("#erro-login");
    if (s1.length < 8 || s1 !== s2) { erro.textContent = s1.length < 8 ? "A senha precisa ter pelo menos 8 caracteres." : "As senhas não são iguais."; erro.classList.remove("oculto"); return; }
    try { await definirSenha(s1); location.reload(); } catch (err) { erro.textContent = err.message; erro.classList.remove("oculto"); }
  };
}

$("#form-login").onsubmit = async (e) => {
  e.preventDefault();
  const b = $("#b-entrar"); b.disabled = true; $("#erro-login").classList.add("oculto");
  try { await entrar($("#l-email").value.trim(), $("#l-senha").value); iniciar(); }
  catch (err) { $("#erro-login").textContent = err.message; $("#erro-login").classList.remove("oculto"); }
  b.disabled = false;
};
window.addEventListener("hashchange", () => usuario() && abrir());

$("#form-login").insertAdjacentHTML("beforeend", '<button type="button" class="limpar" id="b-esqueci">Esqueci minha senha</button>');
$("#b-esqueci").onclick = async () => {
  const email = $("#l-email").value.trim(), erro = $("#erro-login");
  if (!email) { erro.textContent = "Digite seu e-mail acima e toque de novo em \"Esqueci minha senha\"."; erro.className = "aviso erro"; return; }
  await esqueciSenha(email).catch(() => {});
  erro.textContent = "Se este e-mail tiver acesso, chega em instantes um link para criar uma nova senha."; erro.className = "aviso ok";
};

if (DEMO) {
  $("#faixa-demo").classList.remove("oculto");
  $("#dica-login").textContent = "Demonstração: qualquer e-mail entra como administradora. Para ver a tela do professor, use um e-mail que comece com \"prof\".";
}
const tipoLink = lerLinkDoEmail();
if (tipoLink) telaCriarSenha(tipoLink); else iniciar();
