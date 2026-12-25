import { DEMO, CONFIG, reais, digitos } from "./api.js";
import { entrar, sair, usuario, ler, rpc, funcao, alterar, inserir, lerLinkDoEmail, definirSenha, esqueciSenha } from "./sessao.js";

const $ = (s) => document.querySelector(s);
const area = $("#area");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const dataBR = (iso) => iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";
const primeiroNome = (n) => (n ?? "").split(" ")[0];
const fone = (t) => { const d = digitos(t); return d.length === 11 ? d.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3") : d.length === 10 ? d.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3") : (t ?? ""); };

// Modo noturno: lembra a escolha neste aparelho
const temaSalvo = () => { try { return localStorage.getItem("jam-tema"); } catch { return null; } };
const aplicarTema = (t) => { document.documentElement.dataset.tema = t === "escuro" ? "escuro" : "claro"; const b = document.getElementById("b-tema"); if (b) { b.textContent = t === "escuro" ? "☀️" : "🌙"; b.title = t === "escuro" ? "Voltar para o modo claro" : "Ativar modo noturno"; b.setAttribute("aria-label", b.title); } };
aplicarTema(temaSalvo());
function botaoTema() {
  if (document.getElementById("b-tema")) return aplicarTema(temaSalvo());
  const s = $("#saudacao"); if (!s) return;
  const caixa = document.createElement("span"); caixa.className = "direita-topo";
  const b = document.createElement("button"); b.id = "b-tema"; b.className = "b-tema"; b.type = "button";
  b.onclick = () => { const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro"; try { localStorage.setItem("jam-tema", novo); } catch { b.blur(); } aplicarTema(novo); };
  s.replaceWith(caixa); caixa.append(b, s);
  aplicarTema(temaSalvo());
}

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
  administrativo: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
  financeiro: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.6-.6-3-1.6M12 6.5v11"/></svg>',
  professores: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3.5"/><path d="M5 21c.8-4 3.6-6.5 7-6.5s6.2 2.5 7 6.5"/></svg>',
  horaaula: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  marketing: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
  estoque: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/></svg>',
  conciliacao: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>',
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
  if (tipo === "erro") a.scrollIntoView({ behavior: "smooth", block: "center" });
};

async function telaInicio() {
  const [[d], funil, vencidas, risco, semPagar, nascidos, contatos] = await Promise.all([
    ler("vw_dashboard"), ler("vw_funil"),
    ler("vw_cobrancas", "situacao=eq.vencida&order=vencimento"),
    ler("alunos", "etapa=eq.risco_evasao&order=nome"),
    ler("vw_cobrancas", "tipo=eq.taxa_matricula&situacao=in.(aberta,vencida)"),
    ler("alunos", "select=id,nome,data_nascimento,telefone&data_nascimento=not.is.null&etapa=in.(ativo,matricula_confirmada,pendencia_financeira,risco_evasao)&order=nome"),
    ler("vw_contato_aluno", "select=aluno_id,contato_nome,contato_telefone"),
  ]);
  const aniv = aniversariantes(nascidos, contatos);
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
    ${aniv.hoje.length || aniv.proximos.length ? `<div class="cartao"><h2>🎂 Aniversariantes</h2>
      ${aniv.hoje.length ? `<p class="sub">Hoje é dia de festa! Toque no WhatsApp para mandar os parabéns.</p>
      <div class="lista">${aniv.hoje.map((a) => `<div class="item"><div><div class="prin">${esc(a.nome)} <span class="chip amarelo">${a.idade} anos</span></div>
        <div class="sec">${a.menor ? `Mensagem para ${esc(a.contatoNome)} (responsável)` : "Mensagem direto para o aluno"}</div></div>
        ${a.tel ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(a.tel, a.msg))}">WhatsApp</a>` : '<span class="sec">Sem telefone</span>'}</div>`).join("")}</div>`
        : `<p class="sub">Ninguém faz aniversário hoje.</p>`}
      ${aniv.proximos.length ? `<p class="sub" style="margin-top:10px">Próximos dias: ${aniv.proximos.map((a) => `${esc(primeiroNome(a.nome))} (${a.quando})`).join(" · ")}</p>` : ""}
    </div>` : ""}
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

// Aniversariantes de hoje e dos próximos 7 dias (alunos ativos)
function aniversariantes(nascidos, contatos) {
  const contato = Object.fromEntries(contatos.map((c) => [c.aluno_id, c]));
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const bissexto = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const lista = [];
  for (const a of nascidos) {
    const [y, m, dd] = a.data_nascimento.split("-").map(Number);
    for (let k = 0; k <= 7; k++) {
      const dia = new Date(hoje); dia.setDate(hoje.getDate() + k);
      const ano = dia.getFullYear();
      // Quem nasceu em 29/02 comemora em 28/02 nos anos que não são bissextos
      const [mm, d2] = m === 2 && dd === 29 && !bissexto(ano) ? [2, 28] : [m, dd];
      if (dia.getMonth() + 1 !== mm || dia.getDate() !== d2) continue;
      const idade = ano - y;
      const c = contato[a.id] ?? {};
      const temResp = !!c.contato_nome && c.contato_nome !== a.nome;
      const menor = idade < 18 && temResp;
      const tel = menor ? (c.contato_telefone || a.telefone) : (a.telefone || c.contato_telefone);
      const nome = primeiroNome(a.nome);
      const msg = menor
        ? `Olá, ${primeiroNome(c.contato_nome || "")}! Hoje é um dia muito especial aqui no JAM: ${nome} está fazendo ${idade} anos! 🎉🎂\n\nToda a família JAM deseja um novo ciclo cheio de alegria, saúde, amizades e muita dança. Manda um abraço bem apertado nosso! 💛💙\n\nCom carinho,\nEquipe JAM Studio`
        : `Feliz aniversário, ${nome}! 🎉🎂\n\nHoje o palco é todo seu! Toda a família JAM deseja um novo ciclo cheio de saúde, alegria, conquistas e muita dança. Obrigado por fazer parte da nossa história. Que venham muitos passos novos juntos! 💛💙\n\nCom carinho,\nEquipe JAM Studio`;
      lista.push({ nome: a.nome, idade, menor, tel, msg, contatoNome: c.contato_nome || "", k,
        quando: k === 1 ? "amanhã" : `${String(dia.getDate()).padStart(2, "0")}/${String(dia.getMonth() + 1).padStart(2, "0")}` });
      break;
    }
  }
  lista.sort((x, y) => x.k - y.k || x.nome.localeCompare(y.nome));
  return { hoje: lista.filter((x) => x.k === 0), proximos: lista.filter((x) => x.k > 0) };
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

let filtroAluno = "todos", buscaAluno = "", filtroQtd = 0;
async function telaAlunos() {
  const filtros = { todos: "", ativos: "etapa=in.(ativo,matricula_confirmada,pendencia_financeira,risco_evasao)", interessados: "etapa=in.(interessado,inscricao_iniciada,inscricao_recebida,aguardando_pagamento)", inativos: "etapa=eq.inativo" };
  let lista = await ler("alunos", `${filtros[filtroAluno]}${filtros[filtroAluno] ? "&" : ""}${buscaAluno ? `nome=ilike.*${encodeURIComponent(buscaAluno)}*&` : ""}order=nome`);
  let qtdHtml = "";
  if (filtroAluno === "ativos") {
    const mats = await ler("matriculas", "select=aluno_id,bolsista,turmas(nome,conta_no_pacote)&situacao=eq.ativa");
    const porAluno = {};
    mats.forEach((m) => (porAluno[m.aluno_id] ||= []).push(m));
    lista.forEach((a) => { const ms = porAluno[a.id] || []; a._qtd = Math.max(ms.filter((m) => m.turmas?.conta_no_pacote && !m.bolsista).length, ms.some((m) => m.turmas && !m.turmas.conta_no_pacote && !m.bolsista) ? 1 : 0); a._turmas = ms.map((m) => (m.turmas?.nome || "") + (m.bolsista ? " (bolsista)" : "")).sort().join(", "); });
    const qtds = [...new Set(lista.map((a) => a._qtd))].sort((x, y) => x - y);
    if (filtroQtd && !qtds.includes(filtroQtd)) filtroQtd = 0;
    const rotulo = (q) => q === 0 ? "Nenhuma pagante" : `${q} ${q === 1 ? "turma pagante" : "turmas pagantes"}`;
    qtdHtml = `<div class="filtros"><button data-q="0" class="${!filtroQtd ? "ativo" : ""}">Todos (${lista.length})</button>${qtds.map((q) => `<button data-q="${q === 0 ? -1 : q}" class="${filtroQtd === (q === 0 ? -1 : q) ? "ativo" : ""}">${rotulo(q)} (${lista.filter((a) => a._qtd === q).length})</button>`).join("")}</div>`;
    if (filtroQtd) lista = lista.filter((a) => a._qtd === (filtroQtd === -1 ? 0 : filtroQtd));
  }
  area.innerHTML = `
    <div class="cabeca"><div><div class="etapa-texto">CRM</div><h1>Alunos</h1></div>
      <div class="acoes-item"><button class="mini" id="b-planilha">📊 Planilha no Drive</button><button class="mini" id="b-novo-aluno">+ Cadastrar aluno</button><a class="mini amarelo" href="/inscricao.html?origem=cadastro%20pelo%20JAM" target="_blank" rel="noopener">Nova inscrição</a></div></div>
    <input class="busca" id="busca" type="search" placeholder="Buscar pelo nome" value="${esc(buscaAluno)}">
    <div class="filtros">${Object.keys(filtros).map((f) => `<button data-f="${f}" class="${f === filtroAluno ? "ativo" : ""}">${f[0].toUpperCase() + f.slice(1)}</button>`).join("")}</div>
    ${qtdHtml}
    <div class="lista">${lista.map((a) => `<div class="item"><div><div class="prin"><a href="#" data-ficha="${esc(a.id)}" style="color:inherit">${esc(a.nome)}</a> ${chipEtapa(a.etapa)}</div>
      <div class="sec">${esc([a._turmas ?? a.turma, a.email].filter(Boolean).join(" · "))}</div></div>
      ${a.telefone ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(a.telefone, `Olá, ${primeiroNome(a.nome)}! Aqui é do JAM Studio.`))}">WhatsApp</a>` : ""}</div>`).join("")
      || '<div class="vazio">Nenhum aluno encontrado.</div>'}</div>`;
  area.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { filtroAluno = b.dataset.f; filtroQtd = 0; telaAlunos(); });
  area.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => { filtroQtd = Number(b.dataset.q); telaAlunos(); });
  $("#b-planilha").onclick = async () => {
    let info;
    try { info = await driveJson({ acao: "planilhas_info" }); } catch (err) { aviso(err.message, "erro"); return; }
    const quando = info.status?.ultima ? new Date(info.status.ultima).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "ainda não";
    const links = (info.planilhas ?? []).map((p) => `<div class="item"><div class="prin">${esc(p.nome)}</div><a class="mini" href="${esc(p.url)}" target="_blank" rel="noopener">Abrir</a></div>`).join("");
    dialogo(`<h2>Pasta CRM JAM STUDIO</h2>
      <p class="sub">As planilhas se atualizam sozinhas alguns minutos depois de qualquer mudança no sistema. Elas são uma cópia: o que for editado nelas é substituído na próxima atualização.</p>
      ${info.pasta_url ? `<p><a class="mini" href="${esc(info.pasta_url)}" target="_blank" rel="noopener">📁 Abrir a pasta no Drive</a></p>` : ""}
      <div class="lista">${links || '<div class="vazio">As planilhas ainda não foram criadas.</div>'}</div>
      <p class="sub" style="margin-top:10px">Última atualização: ${esc(quando)}${info.status?.erro ? ` · <span style="color:var(--vermelho,#c0392b)">erro: ${esc(info.status.erro)}</span>` : ""}</p>`,
      async () => { await driveJson({ acao: "sincronizar_planilhas" }); aviso("Planilhas atualizadas no Drive."); });
    $("#d-ok").textContent = "Atualizar agora";
  };
  $("#b-novo-aluno").onclick = async () => {
    const turmas = await ler("turmas", "ativa=eq.true&order=nome");
    dialogo(`<h2>Cadastrar aluno</h2><p class="sub">Para quem não vai passar pela inscrição (ex.: bolsista). Entra direto como ativo, sem taxa e sem contrato.</p>
      <div class="campo"><label for="n-nome">Nome completo</label><input id="n-nome" type="text"></div>
      <div class="campo"><label for="n-nasc">Data de nascimento</label><input id="n-nasc" type="date"></div>
      <div class="campo"><label for="n-tel">WhatsApp</label><input id="n-tel" type="tel" inputmode="tel"></div>
      <div class="campo"><label for="n-rnome">Responsável (se for menor)</label><input id="n-rnome" type="text" placeholder="Nome do responsável"></div>
      <div class="campo"><label for="n-rtel">WhatsApp do responsável</label><input id="n-rtel" type="tel" inputmode="tel"></div>
      <p style="font-weight:700;margin:12px 0 6px">Turmas</p>
      <div class="lista">${turmas.map((t) => `<div class="item" style="padding:8px 12px"><label class="aceite" style="margin:0;flex:1"><input type="checkbox" data-nt="${esc(t.id)}"><span>${esc(t.nome)}</span></label>
        <label class="aceite" style="margin:0"><input type="checkbox" data-nb="${esc(t.id)}"><span>Bolsista</span></label></div>`).join("")}</div>`,
      async (f) => {
        const sel = [...f.querySelectorAll("[data-nt]:checked")].map((c) => ({ turma_id: c.dataset.nt, bolsista: f.querySelector(`[data-nb="${c.dataset.nt}"]`).checked }));
        const novo = await rpc("cadastrar_aluno", { p: { nome: f.querySelector("#n-nome").value, data_nascimento: f.querySelector("#n-nasc").value,
          telefone: f.querySelector("#n-tel").value, responsavel: { nome: f.querySelector("#n-rnome").value, telefone: f.querySelector("#n-rtel").value }, turmas: sel } });
        aviso("Aluno cadastrado."); fichaAluno(novo);
      });
    const f = $("#dialogo-form");
    f.querySelectorAll("[data-nb]").forEach((c) => c.addEventListener("change", () => { if (c.checked) f.querySelector(`[data-nt="${c.dataset.nb}"]`).checked = true; }));
  };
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
    ler("matriculas", `select=id,situacao,data_inicio,data_fim,turma_id,bolsista,turmas(nome)&aluno_id=eq.${id}&order=data_inicio.desc`),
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
    <div class="cartao"><div class="cabeca"><h2>Turmas</h2><button class="mini amarelo" id="b-mat">+ Adicionar turma</button></div>
      <div class="lista">${mats.map((m) => `<div class="item"><div><div class="prin">${esc(m.turmas?.nome)} <span class="chip ${SIT_MAT[m.situacao][1]}">${SIT_MAT[m.situacao][0]}</span>${m.bolsista ? ' <span class="chip verde">Bolsista</span>' : ""}</div>
        <div class="sec">desde ${dataBR(m.data_inicio)}${m.data_fim ? ` até ${dataBR(m.data_fim)}` : ""}</div></div>
        <div class="acoes-item">${m.situacao === "ativa" ? `<button class="mini" data-pausar="${m.id}">Pausar</button>` : ""}
          ${m.situacao === "trancada" ? `<button class="mini" data-retomar="${m.id}">Retomar</button>` : ""}
          ${["ativa", "trancada", "pendente"].includes(m.situacao) ? `<button class="mini" data-bolsa="${m.id}">${m.bolsista ? "Tirar bolsa" : "Bolsista"}</button><button class="mini" data-trocar="${m.id}">Trocar turma</button><button class="mini" data-encerrar="${m.id}">Encerrar</button>` : ""}</div></div>`).join("") || '<div class="vazio">Sem turmas.</div>'}</div></div>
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
    dialogo(`<h2>Adicionar turma</h2><p class="sub">O aluno continua nas turmas que já faz e passa a fazer mais esta. A mensalidade passa a contar a turma nova.</p><div class="campo"><label for="d-turma">Turma</label><select id="d-turma" class="busca">${turmas.map((t) => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join("")}</select></div>
      <div class="campo"><label for="d-desde">Faz esta turma desde</label><input id="d-desde" type="date" class="busca" value="${new Date().toLocaleDateString("en-CA")}"><p class="sub" style="margin-top:4px">Se o aluno já fazia antes, coloque a data em que começou. Assim ele aparece nas chamadas antigas.</p></div>
      <label class="aceite"><input type="checkbox" id="d-bolsa"><span><strong>Bolsista nesta turma</strong> (não paga por ela, mas aparece na chamada)</span></label>
      <label class="aceite"><input type="checkbox" id="d-taxa"><span>Cobrar taxa de matrícula (só para quem nunca pagou)</span></label>`,
      async (f) => { const bolsa = f.querySelector("#d-bolsa").checked;
        const r = await rpc("matricular_aluno", { p_aluno: id, p_turma: f.querySelector("#d-turma").value, p_cobrar_taxa: f.querySelector("#d-taxa").checked });
        if (bolsa && r?.matricula_id) await rpc("definir_bolsista", { p_matricula: r.matricula_id, p_bolsista: true });
        const desde = f.querySelector("#d-desde").value;
        if (desde && r?.matricula_id && desde !== new Date().toLocaleDateString("en-CA")) await rpc("definir_inicio_matricula", { p_matricula: r.matricula_id, p_data: desde });
        await recarregar(); aviso(bolsa ? "Matrícula feita como bolsista: não entra na mensalidade." : "Matrícula feita. A mensalidade passa a contar esta turma."); });
  };
  area.querySelectorAll("[data-bolsa]").forEach((b) => b.onclick = () => {
    const m = mats.find((x) => x.id === b.dataset.bolsa);
    dialogo(m.bolsista
      ? `<h2>Tirar a bolsa?</h2><p class="sub">${esc(a.nome)} passa a pagar por <strong>${esc(m.turmas?.nome)}</strong> a partir da próxima mensalidade.</p>`
      : `<h2>Deixar bolsista?</h2><p class="sub">${esc(a.nome)} continua em <strong>${esc(m.turmas?.nome)}</strong> e na chamada, mas essa turma deixa de contar na mensalidade.</p>`,
      async () => { await rpc("definir_bolsista", { p_matricula: m.id, p_bolsista: !m.bolsista }); await recarregar(); aviso(m.bolsista ? "Bolsa retirada." : "Agora é bolsista nessa turma."); });
  });
  area.querySelectorAll("[data-trocar]").forEach((b) => b.onclick = async () => {
    const m = mats.find((x) => x.id === b.dataset.trocar);
    const turmas = (await ler("turmas", "ativa=eq.true&order=nome")).filter((t) => t.id !== m.turma_id && !mats.some((x) => x.turma_id === t.id && ["ativa", "trancada", "pendente"].includes(x.situacao)));
    if (!turmas.length) { aviso("Não há outra turma disponível para troca.", "erro"); return; }
    dialogo(`<h2>Trocar turma</h2><p class="sub">${esc(a.nome)} sai de <strong>${esc(m.turmas?.nome)}</strong> e vai para a turma escolhida. A mensalidade continua a mesma.</p>
      <div class="campo"><label for="d-turma">Nova turma</label><select id="d-turma" class="busca">${turmas.map((t) => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join("")}</select></div>`,
      async (f) => { await rpc("trocar_turma", { p_matricula: m.id, p_turma: f.querySelector("#d-turma").value }); await recarregar(); aviso("Turma trocada."); });
  });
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
const TIPOS_EV = { evento: "Evento", apresentacao: "Apresentação", ensaio: "Ensaio", workshop: "Workshop", feriado: "Feriado (sem aula)", outro: "Outro" };
async function telaAgenda() {
  if (!document.getElementById("css-agenda")) document.head.insertAdjacentHTML("beforeend", `<style id="css-agenda">
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:8px}
.cal .dsem{font-size:12px;font-weight:700;color:var(--texto-suave);text-align:center;padding:4px 0}
.cal .dia{background:var(--branco);border:1px solid var(--borda);border-radius:10px;min-height:52px;padding:4px 6px;cursor:pointer;font:inherit;font-size:13px;font-weight:700;text-align:left;color:var(--texto)}
.cal .dia.fora{visibility:hidden}.cal .dia.hoje{border:2px solid var(--azul)}.cal .dia.sel{background:var(--azul-claro)}
.cal .pts{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cal .pt{width:7px;height:7px;border-radius:50%;background:var(--azul)}
.cal .pt.evento{background:var(--amarelo-escuro)}.cal .pt.feriado{background:#fff;box-shadow:0 0 0 1.5px #9aa7b4}
.cal .dia.feriado{background:#fff !important;color:#14202b !important;border:2px solid #9aa7b4}.cal .dia.feriado .fer{display:block;font-size:10px;font-weight:600;line-height:1.1;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.item.ag.feriado{border-left-color:#fff;box-shadow:inset 5px 0 0 #fff,0 0 0 1px #9aa7b4}.chip.branco{background:#fff !important;color:#14202b !important;border:1px solid #9aa7b4}.cal .pt.cancelada{background:var(--erro)}.cal .pt.reposicao{background:var(--ok)}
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
  const classe = (i) => i.tipo === "aula" ? "" : ["cancelada", "reposicao", "feriado"].includes(i.tipo) ? i.tipo : "evento";
  const hora = (h) => h ? h.slice(0, 5) : "";
  let grade = ["D", "S", "T", "Q", "Q", "S", "S"].map((d) => `<div class="dsem">${d}</div>`).join("");
  for (let i = 0; i < mesAgenda.getDay(); i++) grade += '<div class="dia fora"></div>';
  for (let d = 1; d <= ultimo.getDate(); d++) {
    const k = iso(new Date(ano, mes, d)), l = porDia[k] ?? [];
    const fer = l.find((i) => i.tipo === "feriado");
    grade += `<button class="dia ${k === hj ? "hoje" : ""}${fer ? " feriado" : ""}" data-ir="${k}" ${fer ? `title="${esc(fer.titulo)}"` : ""}>${d}${fer ? `<span class="fer">${esc(fer.titulo)}</span>` : ""}<div class="pts">${l.slice(0, 8).map((i) => `<span class="pt ${classe(i)}"></span>`).join("")}</div></button>`;
  }
  const dias = Object.keys(porDia).sort();
  const lista = dias.map((k) => `<div class="ag-dia" id="dia-${k}"><h3>${k === hj ? "Hoje · " : ""}${new Date(k + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</h3><div class="lista">${porDia[k].map((i) => {
    const selo = i.tipo === "aula" ? "" : i.tipo === "cancelada" ? '<span class="chip vermelho">Cancelada</span>' : i.tipo === "reposicao" ? '<span class="chip verde">Reposição</span>' : i.tipo === "feriado" ? '<span class="chip branco">Feriado · sem aula</span>' : `<span class="chip amarelo">${esc(TIPOS_EV[i.tipo] ?? i.tipo)}</span>`;
    return `<div class="item ag ${classe(i)}"><div><div class="prin">${esc(i.titulo)} ${selo} ${i.recorrente ? '<span class="chip">Toda semana</span>' : ""} ${!admin && i.minha && !i.evento_id ? '<span class="chip">Sua turma</span>' : ""}</div>
      <div class="sec">${i.hora_inicio ? `${hora(i.hora_inicio)}${i.hora_fim ? " às " + hora(i.hora_fim) : ""}` : "Dia todo"}${i.detalhe ? " · " + esc(i.detalhe) : ""}</div></div>
      ${i.pode_editar ? `<div class="acoes-item"><button class="mini" data-editar="${esc(i.evento_id)}">Editar</button><button class="mini" data-apagar="${esc(i.evento_id)}">Apagar</button></div>` : ""}</div>`;
  }).join("")}</div></div>`).join("") || '<div class="vazio">Nada marcado neste mês.</div>';

  area.innerHTML = `<div class="cabeca"><div><div class="etapa-texto">Agenda do JAM</div><h1 style="text-transform:capitalize">${mesAgenda.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h1></div>
    <div class="acoes-item"><button class="mini" id="m-ant" aria-label="Mês anterior">◀</button><button class="mini" id="m-hoje">Hoje</button><button class="mini" id="m-prox" aria-label="Próximo mês">▶</button><button class="mini amarelo" id="b-evento">+ Adicionar</button></div></div>
    <div class="legenda"><span><i style="background:var(--azul)"></i>Aula</span><span><i style="background:var(--amarelo-escuro)"></i>Evento</span><span><i style="background:var(--ok)"></i>Reposição</span><span><i style="background:var(--erro)"></i>Cancelada</span><span><i style="background:#fff;box-shadow:0 0 0 1.5px #9aa7b4"></i>Feriado</span></div>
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
      <div class="dica">"Feriado (sem aula)" cancela as aulas daquele dia: elas saem da agenda e da chamada.</div></div>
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
      <p class="sub" style="margin:8px 0 0">${hs.map((h) => `${DIAS[h.dia_semana]} ${h.hora_inicio.slice(0, 5)}–${h.hora_fim.slice(0, 5)}`).join(" · ")}${(t.turma_professores ?? []).length ? " · " + esc(t.turma_professores.map((x) => x.professores?.nome).join(", ")) : ""}</p></div>${usuario().papel === "admin" ? '<button class="mini" id="b-editar-turma">✏️ Editar turma</button>' : ""}</div>
    <div class="numeros"><div class="numero destaque"><div class="rot">Alunos ativos</div><div class="val">${mats.filter((m) => m.situacao === "ativa").length}</div></div>
      <div class="numero"><div class="rot">Pausados</div><div class="val">${mats.filter((m) => m.situacao === "trancada").length}</div></div>
      <div class="numero"><div class="rot">Vagas livres</div><div class="val">${t.capacidade ? Math.max(t.capacidade - mats.length, 0) : "∞"}</div></div></div>
    <div class="lista">${mats.map((m) => `<div class="item"><div><div class="prin"><a href="#" data-ficha="${esc(m.alunos.id)}" style="color:inherit">${esc(m.alunos.nome)}</a> <span class="chip ${SIT_MAT[m.situacao][1]}">${SIT_MAT[m.situacao][0]}</span></div>
      <div class="sec">${[idade(m.alunos.data_nascimento) != null ? idade(m.alunos.data_nascimento) + " anos" : "", "desde " + dataBR(m.data_inicio), fone(m.alunos.telefone)].filter(Boolean).join(" · ")}</div></div>
      ${m.alunos.telefone ? `<a class="mini zap" target="_blank" rel="noopener" href="${esc(linkZap(m.alunos.telefone, `Olá, ${primeiroNome(m.alunos.nome)}! Aqui é do JAM Studio.`))}">WhatsApp</a>` : ""}</div>`).join("") || '<div class="vazio">Nenhum aluno nesta turma ainda.</div>'}</div>`;
  $("#b-volta-t").onclick = telaTurmas;
  area.querySelectorAll("[data-ficha]").forEach((l) => l.onclick = (e) => { e.preventDefault(); fichaAluno(l.dataset.ficha); });
  const be = $("#b-editar-turma"); if (be) be.onclick = () => editarTurma(id);
}

// Editar turma (admin): nome, modalidade, professor, dias e horários, vagas e regras
async function editarTurma(id) {
  const [[t], hs, profs, mods] = await Promise.all([
    ler("turmas", `select=id,nome,nivel,faixa_etaria,capacidade,conta_no_pacote,publica,ativa,modalidades(nome),turma_professores(principal,professor_id)&id=eq.${id}`),
    ler("horarios", `turma_id=eq.${id}&order=dia_semana,hora_inicio`),
    ler("professores", "select=id,nome&ativo=eq.true&order=nome"),
    ler("modalidades", "ativa=eq.true&order=nome"),
  ]);
  const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const profAtual = (t.turma_professores ?? []).find((x) => x.principal)?.professor_id ?? "";
  const linhaHorario = (h = {}) => `<div class="dupla h-linha" style="align-items:end;gap:6px">
      <div class="campo"><label>Dia</label><select class="busca h-dia">${DIAS.map((n, i) => `<option value="${i}" ${Number(h.dia_semana) === i ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div class="campo"><label>Começa</label><input type="time" class="busca h-ini" value="${esc((h.hora_inicio ?? "").slice(0, 5))}"></div>
      <div class="campo"><label>Termina</label><input type="time" class="busca h-fim" value="${esc((h.hora_fim ?? "").slice(0, 5))}"></div>
      <button type="button" class="mini h-tirar" title="Tirar este horário" style="margin-bottom:12px">✕</button></div>`;
  dialogo(`<h2>Editar turma</h2>
    <div class="campo"><label for="e-nome">Nome da turma</label><input id="e-nome" type="text" value="${esc(t.nome)}"></div>
    <div class="dupla"><div class="campo"><label for="e-mod">Modalidade</label><input id="e-mod" type="text" list="e-mods" value="${esc(t.modalidades?.nome ?? "")}">
      <datalist id="e-mods">${mods.map((m) => `<option value="${esc(m.nome)}">`).join("")}</datalist></div>
      <div class="campo"><label for="e-nivel">Nível</label><input id="e-nivel" type="text" value="${esc(t.nivel ?? "")}" placeholder="Ex.: Iniciante"></div></div>
    <div class="dupla"><div class="campo"><label for="e-prof">Professor(a) principal</label><select id="e-prof" class="busca"><option value="">Sem professor</option>${profs.map((p) => `<option value="${esc(p.id)}" ${p.id === profAtual ? "selected" : ""}>${esc(p.nome)}</option>`).join("")}<option value="novo">Outro (novo professor)</option></select>
        <input id="e-prof-nome" type="text" class="busca oculto" placeholder="Nome completo do professor"></div>
      <div class="campo"><label for="e-cap">Vagas</label><input id="e-cap" type="text" inputmode="numeric" value="${esc(t.capacidade ?? "")}"></div></div>
    <div class="campo"><label for="e-faixa">Faixa etária</label><input id="e-faixa" type="text" value="${esc(t.faixa_etaria ?? "")}" placeholder="Opcional. Ex.: 8 a 12 anos"></div>
    <div class="campo"><label>Dias e horários</label><div id="e-horarios">${(hs.length ? hs : [{}]).map(linhaHorario).join("")}</div>
      <button type="button" class="mini" id="e-mais-h">+ Adicionar horário</button>
      <p class="sub" style="margin-top:6px">Se mudar dia ou horário, as próximas aulas são refeitas no horário novo. Aulas que já tiveram chamada não mudam.</p></div>
    <label class="aceite"><input type="checkbox" id="e-publica" ${t.publica !== false ? "checked" : ""}><span><strong>Aparece no formulário de inscrição.</strong> Desmarque para grupos por seletiva.</span></label>
    <label class="aceite"><input type="checkbox" id="e-pacote" ${t.conta_no_pacote !== false ? "checked" : ""}><span>Conta na mensalidade. Desmarque para grupos como a CIA JAM e o K-JAM.</span></label>
    <label class="aceite"><input type="checkbox" id="e-encerrar" ${t.ativa === false ? "checked" : ""}><span><strong>Encerrar turma.</strong> Ela sai da inscrição, da agenda e da chamada. Só dá para encerrar sem alunos nela.</span></label>`,
    async (f) => {
      const v = (sel) => f.querySelector(sel).value.trim();
      const prof = v("#e-prof");
      const horarios = [...f.querySelectorAll(".h-linha")].map((l) => ({ dia: Number(l.querySelector(".h-dia").value), inicio: l.querySelector(".h-ini").value, fim: l.querySelector(".h-fim").value }));
      await rpc("editar_turma", { p: {
        id, nome: v("#e-nome"), modalidade: v("#e-mod"), nivel: v("#e-nivel"), faixa_etaria: v("#e-faixa"), capacidade: v("#e-cap"),
        publica: f.querySelector("#e-publica").checked, conta_no_pacote: f.querySelector("#e-pacote").checked,
        ativa: !f.querySelector("#e-encerrar").checked, horarios,
        mudar_professor: prof !== profAtual, professor_id: prof && prof !== "novo" ? prof : null, professor_nome: prof === "novo" ? v("#e-prof-nome") : null,
      } });
      if (f.querySelector("#e-encerrar").checked) { await telaTurmas(); aviso("Turma encerrada."); }
      else { await turmaAlunos(id); aviso("Turma atualizada!"); }
    });
  $("#d-ok").textContent = "Salvar";
  const caixa = document.querySelector("#e-horarios");
  const ligar = () => caixa.querySelectorAll(".h-tirar").forEach((b) => b.onclick = () => { if (caixa.querySelectorAll(".h-linha").length > 1) b.closest(".h-linha").remove(); });
  ligar();
  document.querySelector("#e-mais-h").onclick = () => { caixa.insertAdjacentHTML("beforeend", linhaHorario()); ligar(); };
  const sel = document.querySelector("#e-prof");
  sel.onchange = () => document.querySelector("#e-prof-nome").classList.toggle("oculto", sel.value !== "novo");
}

async function telaTurmas() {
  const [turmas, canceladas, reposicoes, profs] = await Promise.all([
    ler("turmas", "select=id,nome,capacidade,ativa,publica,modalidades(nome),turma_professores(professores(nome)),matriculas(situacao)&order=nome"),
    ler("aulas", "select=id,data,hora_inicio,hora_fim,motivo_cancelamento,turmas(nome)&situacao=eq.cancelada&order=data.desc&limit=30"),
    ler("aulas", "select=reposicao_de&tipo=eq.reposicao"),
    ler("professores", "select=id,nome,email,perfil_id&ativo=eq.true&order=nome"),
  ]);
  const jaRepostas = new Set(reposicoes.map((r) => r.reposicao_de));
  const pendentes = canceladas.filter((a) => !jaRepostas.has(a.id));
  area.innerHTML = `
    <div class="cabeca"><div><div class="etapa-texto">Pedagógico</div><h1>Turmas</h1></div><button class="mini amarelo" id="b-nova-turma">+ Nova turma</button></div>
    <div class="lista">${turmas.map((t) => { const n = (t.matriculas ?? []).filter((m) => ["ativa", "pendente", "trancada"].includes(m.situacao)).length;
      return `<div class="item"><div><div class="prin"><a href="#" data-turma="${esc(t.id)}" style="color:inherit">${esc(t.nome)}</a> ${t.modalidades?.nome === "Competitiva" ? '<span class="chip amarelo">🏆 Competitiva</span>' : ""} ${t.publica === false ? '<span class="chip amarelo">Só equipe · seletiva</span>' : ""} ${t.ativa === false ? '<span class="chip">Encerrada</span>' : n >= t.capacidade ? '<span class="chip vermelho">Lotada</span>' : ""}</div>
      <div class="sec">${esc((t.turma_professores ?? []).map((x) => x.professores?.nome).join(", ") || "sem professor")}</div></div>
      <div class="val">${n}/${t.capacidade ?? "∞"} <span class="sec">alunos</span></div></div>`; }).join("")}</div>
    <div class="cartao" style="margin-top:16px"><h2>Equipe e acessos</h2><p class="sub">Quem recebe convite cria a própria senha pelo e-mail.</p>
      <div class="lista">${profs.map((p) => `<div class="item"><div><div class="prin">${esc(p.nome)}</div><div class="sec">${esc(p.email ?? "sem e-mail")}</div></div>
        ${p.perfil_id ? '<span class="chip verde">Com acesso</span>' : `<button class="mini" data-convidar="${esc(p.id)}" data-nome="${esc(p.nome)}">Convidar</button>`}</div>`).join("")}</div></div>`;

  area.querySelectorAll("[data-turma]").forEach((l) => l.onclick = (e) => { e.preventDefault(); turmaAlunos(l.dataset.turma); });
  $("#b-nova-turma").onclick = async () => {
    const mods = await ler("modalidades", "ativa=eq.true&order=nome");
    dialogo(`<h2>Nova turma</h2>
      <label class="aceite"><input type="checkbox" id="t-comp"><span><strong>🏆 Turma competitiva</strong> (como CIA JAM e K-JAM): sem modalidade específica, entrada por seletiva e fora da mensalidade.</span></label>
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
    const comp = document.querySelector("#t-comp"), modIn = document.querySelector("#t-mod");
    comp.onchange = () => {
      modIn.value = comp.checked ? "Competitiva" : ""; modIn.readOnly = comp.checked;
      if (comp.checked) { document.querySelector("#t-publica").checked = false; document.querySelector("#t-pacote").checked = false; }
    };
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
  const regra = `<p class="sub" style="margin-top:14px">Regra: conta só aula com <strong>chamada feita</strong>, R$ 50 por aula, nas turmas regulares (grupos competitivos como CIA JAM e K-JAM não entram). Aula sem chamada ou cancelada não conta. Chamada atrasada pode ser feita em Professores → Chamada e passa a contar. Bônus por turma no mês, se o professor deu aula nela: mais de 10 alunos R$ 100, mais de 20 R$ 200, mais de 30 R$ 300. <strong>Turma pequena (até 3 alunos):</strong> não conta por aula; o professor principal recebe R$ 60 por aluno no mês, tendo aula ou não. Quando a turma chega a 4 alunos, volta a contar R$ 50 por aula. <strong>Alunos com valor especial</strong> (os que pagam R$ 75) valem R$ 35 na turma pequena e não contam para chegar aos 4 alunos.</p>`;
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
        <div class="numero"><div class="rot">${p.turmas.some((t) => t.por_aluno) ? "Aulas e turmas por aluno" : `${soma(p.turmas, "aulas_dadas")} aulas × R$ 50`}</div><div class="val">${reais(soma(p.turmas, "valor_aulas_centavos"))}</div></div>
        <div class="numero"><div class="rot">Bônus</div><div class="val">${reais(soma(p.turmas, "bonus_centavos"))}</div></div></div>
      <div class="lista">${p.turmas.map((t) => `<div class="item"><div><div class="prin">${esc(t.turma)} ${t.por_aluno ? '<span class="chip amarelo">Por aluno</span>' : ""} ${t.bonus_centavos ? `<span class="chip verde">Bônus ${reais(t.bonus_centavos)}</span>` : ""} ${pend(t.chamadas_pendentes)}</div>
        <div class="sec">${t.por_aluno ? `Turma pequena: ${t.alunos} aluno(s) = ${reais(t.valor_aulas_centavos)} · ${t.aulas_dadas} aula(s) dada(s)` : `${t.aulas_dadas} aulas dadas × R$ 50 = ${reais(t.valor_aulas_centavos)} · ${t.alunos} alunos`}${t.canceladas ? ` · ${t.canceladas} cancelada(s)` : ""}${t.reposicoes ? ` · ${t.reposicoes} reposição(ões)` : ""}${t.previstas ? ` · faltam ${t.previstas} no mês` : ""}</div></div>
        <div class="val">${reais(t.total_centavos)}</div></div>`).join("")}</div>${regra}`;
    if (admin) $("#ha-volta").onclick = () => telaHoraAula(); else $("#ha-volta").remove();
  }
  $("#ha-ant").onclick = () => { mesHA = new Date(mesHA.getFullYear(), mesHA.getMonth() - 1, 1); telaHoraAula(profSel); };
  $("#ha-prox").onclick = () => { mesHA = new Date(mesHA.getFullYear(), mesHA.getMonth() + 1, 1); telaHoraAula(profSel); };
  $("#ha-hoje").onclick = () => { mesHA = null; telaHoraAula(profSel); };
  area.querySelectorAll("[data-prof]").forEach((b) => b.onclick = (e) => { e.preventDefault(); telaHoraAula(b.dataset.prof); });
}

// ---------------------------------------------------------------------
// CONCILIAÇÃO BANCÁRIA (admin)
// ---------------------------------------------------------------------
const CAT_SAIDA = ["Investimento", "Aluguel", "Professores", "Contas (luz, água, internet)", "Material e figurino", "Eventos e competições", "Marketing", "Impostos e taxas", "Manutenção", "Retirada dos sócios", "Transferência entre contas", "Outros"];
const CAT_ENTRADA = ["Mensalidade", "Matrícula", "Resgate de investimento", "Evento / ingressos", "Venda de produtos", "Patrocínio / apoio", "Aporte dos sócios", "Transferência entre contas", "Rendimento", "Outros"];
const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

// Lê o arquivo do banco (OFX ou CSV) e devolve [{data, descricao, valor_centavos, chave, documento}]
async function lerExtrato(arquivo) {
  const buf = await arquivo.arrayBuffer();
  let txt;
  try { txt = new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { txt = new TextDecoder("windows-1252").decode(buf); }
  const num = (s) => {
    let v = String(s ?? "").replace(/R\$|\s/g, "");
    let neg = /^\(.*\)$/.test(v) || /-$/.test(v) || /D$/i.test(v);
    v = v.replace(/[()DC+]/gi, "").replace(/-$/, "");
    if (v.startsWith("-")) { neg = true; v = v.slice(1); }
    if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g, "").replace(",", "."); else v = v.replace(/,/g, "");
    const n = Math.round(Number(v) * 100);
    return Number.isFinite(n) ? (neg ? -n : n) : NaN;
  };
  const data = (s) => {
    s = String(s ?? "").trim();
    let m = s.match(/^(\d{4})(\d{2})(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    return null;
  };
  const vistos = {};
  const chaveCsv = (l) => { const b = `${l.data}|${l.valor_centavos}|${semAcento(l.descricao)}`; vistos[b] = (vistos[b] ?? 0) + 1; return `csv:${b}|${vistos[b]}`; };

  if (/<OFX>/i.test(txt) || /<STMTTRN>/i.test(txt)) {
    const blocos = txt.match(/<STMTTRN>[\s\S]*?(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>)/gi) ?? [];
    const campo = (b, t) => (b.match(new RegExp(`<${t}>([^<\\r\\n]*)`, "i"))?.[1] ?? "").trim();
    const lista = blocos.map((b) => {
      const l = { data: data(campo(b, "DTPOSTED")), valor_centavos: num(campo(b, "TRNAMT")),
        descricao: [campo(b, "NAME"), campo(b, "MEMO")].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(" · "),
        documento: campo(b, "FITID") || campo(b, "CHECKNUM") };
      l.chave = l.documento ? `ofx:${l.documento}|${l.data}|${l.valor_centavos}` : chaveCsv(l);
      return l;
    }).filter((l) => l.data && Number.isFinite(l.valor_centavos) && l.valor_centavos !== 0);
    const bal = txt.match(/<LEDGERBAL>[\s\S]*?(?=<\/LEDGERBAL>|<AVAILBAL>|<\/STMTRS>|$)/i)?.[0];
    if (bal) { const sd = { data: data(campo(bal, "DTASOF")), valor_centavos: num(campo(bal, "BALAMT")) }; if (sd.data && Number.isFinite(sd.valor_centavos)) lista.saldo = sd; }
    return lista;
  }

  const linhas = txt.split(/\r?\n/).filter((l) => l.trim());
  const sep = (linhas.slice(0, 15).join("\n").match(/;/g)?.length ?? 0) > (linhas.slice(0, 15).join("\n").match(/,/g)?.length ?? 0) / 2 ? ";" : ",";
  const partes = (l) => { const out = []; let cur = "", q = false;
    for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur.trim()); cur = ""; } else cur += ch; }
    out.push(cur.trim()); return out; };
  const tabela = linhas.map(partes);
  const iCab = tabela.findIndex((r) => r.some((c) => /^data/i.test(semAcento(c).trim())));
  if (iCab < 0) throw new Error("Não encontrei a coluna \"Data\" no arquivo. Exporte o extrato em OFX, ou em CSV com as colunas Data, Descrição e Valor.");
  const cab = tabela[iCab].map((c) => semAcento(c).trim());
  const col = (re) => cab.findIndex((c) => re.test(c));
  const cData = col(/^DATA/), cDesc = col(/HIST|DESCRI|LANC|MEMO|DETALHE|TITULO|NOME|ESTABELEC/), cValor = col(/^VALOR|MONTANTE|QUANTIA/);
  const cCred = col(/CRED|ENTRADA/), cDeb = col(/DEBI|SAIDA/);
  if (cValor < 0 && cCred < 0 && cDeb < 0) throw new Error("Não encontrei a coluna de valor no arquivo. Exporte o extrato em OFX, se o banco permitir.");
  return tabela.slice(iCab + 1).map((r) => {
    let v = NaN;
    if (cValor >= 0 && r[cValor]) v = num(r[cValor]);
    else { const c = cCred >= 0 && r[cCred] ? Math.abs(num(r[cCred])) : 0, d = cDeb >= 0 && r[cDeb] ? Math.abs(num(r[cDeb])) : 0; v = c - d; }
    const l = { data: data(r[cData]), valor_centavos: v, descricao: cDesc >= 0 ? r[cDesc] : "", documento: "" };
    if (/^SALDO/.test(semAcento(l.descricao).trim())) return null;
    l.chave = chaveCsv(l);
    return l;
  }).filter((l) => l && l.data && Number.isFinite(l.valor_centavos) && l.valor_centavos !== 0);
}

let mesConc = null, verConciliados = false, vistaConc = "conciliar", catAberta = null;
async function telaConciliacao() {
  if (!document.getElementById("css-conc")) document.head.insertAdjacentHTML("beforeend", `<style id="css-conc">
.conc .entrada{color:var(--ok)}.conc .saida{color:var(--erro)}
.conc .item.lanc{align-items:flex-start}.conc .item.lanc>div:first-child{flex:1 1 260px;min-width:0}
.conc .sug{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.conc .sug .mini{min-height:36px;font-size:13px;padding:6px 10px;text-align:left}
.conc .sug .mini.forte{background:var(--ok-claro);border-color:var(--ok);color:#145C29}
.conc .direita{display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.conc .cats{display:grid;gap:6px}.conc .cat{display:grid;grid-template-columns:minmax(120px,200px) minmax(0,1fr) auto;gap:10px;align-items:center;font-size:14px}
.conc .cat .barra{height:12px;border-radius:6px;background:var(--erro);opacity:.75}.conc .cat .barra.verde{background:var(--ok)}
.conc .sel-l{width:20px;height:20px;margin:0 8px 0 0;vertical-align:-4px;accent-color:var(--azul)}
.conc .lote{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 12px;padding:10px;border-radius:12px;background:var(--azul-claro);position:sticky;top:0;z-index:2}
.conc .lote label{font-weight:700;font-size:14px;display:flex;align-items:center}
.conc details summary{cursor:pointer;font-weight:700;padding:4px 0}
.conc .passo{display:grid;grid-template-columns:28px 1fr;gap:8px;font-size:14px;margin:6px 0}
.conc .abas{margin:4px 0 14px}
.conc.vista-cat>:not(.cabeca):not(.numeros):not(.abas):not(#cc-catv):not(input){display:none}.conc:not(.vista-cat) #cc-catv{display:none}
.conc .catl{display:grid;gap:6px}.conc .catr{display:grid;grid-template-columns:minmax(0,1fr) auto auto 18px;gap:12px;align-items:center;padding:12px 14px;border:1px solid var(--borda);border-radius:12px;background:var(--branco);cursor:pointer;font:inherit;text-align:left;color:inherit;width:100%}
.conc .catr:hover{border-color:var(--azul)}.conc .catr.zero{opacity:.55}.conc .catr .nome{font-weight:700}.conc .catr .qtd{font-size:13px;color:var(--texto-suave)}
.conc .catr.tot{cursor:default;background:var(--fundo);font-weight:800}.conc .nota{font-size:12px;color:var(--texto-suave);font-weight:400}
.conc .passo b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--amarelo);color:#111;font-size:13px}
</style>`);
  const hoje = new Date();
  if (!mesConc) mesConc = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const ini = iso(mesConc), fim = iso(new Date(mesConc.getFullYear(), mesConc.getMonth() + 1, 0));
  const jan0 = iso(new Date(mesConc.getFullYear(), mesConc.getMonth() - 1, 1)), jan1 = iso(new Date(mesConc.getFullYear(), mesConc.getMonth() + 2, 0));
  const nomeMes = mesConc.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const selPag = "id,valor_centavos,forma,origem,pago_em,cobrancas(descricao,alunos(nome))";
  const [lanc, pagsJanela, abertas, ligados, sd] = await Promise.all([
    ler("extrato_lancamentos", `select=*,pagamentos(${selPag})&data=gte.${ini}&data=lte.${fim}&order=data,valor_centavos.desc`),
    ler("pagamentos", `select=${selPag}&pago_em=gte.${jan0}T00:00:00-03:00&pago_em=lte.${jan1}T23:59:59-03:00&order=pago_em`),
    ler("vw_cobrancas", "situacao=in.(aberta,vencida)&order=vencimento"),
    ler("extrato_lancamentos", `select=pagamento_id&pagamento_id=not.is.null&data=gte.${jan0}&data=lte.${jan1}`),
    rpc("saldos", { p_ate: fim }),
  ]);
  const INV = ["Investimento", "Resgate de investimento"];
  const ehInv = (l) => l.situacao === "conciliado" && INV.includes(l.categoria);
  const usados = new Set(ligados.map((l) => l.pagamento_id));
  const livres = pagsJanela.filter((p) => !usados.has(p.id));
  const dataPag = (p) => new Date(p.pago_em).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const dias = (a, b) => Math.round((new Date(a + "T12:00") - new Date(b + "T12:00")) / 864e5);
  const nomePag = (p) => `${p.cobrancas?.alunos?.nome ?? "?"} · ${(p.cobrancas?.descricao ?? "").replace(" — JAM Studio", "")}`;
  const FORMA = { pix: "PIX", cartao: "cartão", dinheiro: "dinheiro", transferencia: "transferência", outro: "outro" };
  const sinal = (v) => `<span class="${v > 0 ? "entrada" : "saida"}">${v > 0 ? "+" : "−"} ${reais(Math.abs(v))}</span>`;

  const pend = lanc.filter((l) => l.situacao === "pendente");
  const feitos = lanc.filter((l) => l.situacao !== "pendente");
  const ent = lanc.filter((l) => l.valor_centavos > 0 && !ehInv(l)).reduce((s, l) => s + l.valor_centavos, 0);
  const sai = lanc.filter((l) => l.valor_centavos < 0 && !ehInv(l)).reduce((s, l) => s - l.valor_centavos, 0);
  const pagsMes = pagsJanela.filter((p) => dataPag(p) >= ini && dataPag(p) <= fim);
  const dinheiro = pagsMes.filter((p) => p.forma === "dinheiro").reduce((s, p) => s + p.valor_centavos, 0);
  const semExtrato = pagsMes.filter((p) => p.forma !== "dinheiro" && !usados.has(p.id));

  // Sugestões para cada entrada pendente
  const sugestoes = (l) => {
    if (l.valor_centavos <= 0) return [];
    const desc = semAcento(l.descricao);
    const bateNome = (...nomes) => nomes.some((n) => { const w = semAcento(n).split(/\s+/).filter((x) => x.length > 2); return w.length >= 2 && w.filter((x) => desc.includes(x)).length >= 2; });
    const s = [];
    livres.forEach((p) => {
      const d = Math.abs(dias(l.data, dataPag(p)));
      if (p.valor_centavos === l.valor_centavos && d <= 5) s.push({ tipo: "pag", id: p.id, forte: true, peso: 3 - d / 10, txt: `É o pagamento de ${nomePag(p)} (${FORMA[p.forma]}, ${dataBR(dataPag(p))})` });
      else if (p.forma === "cartao" && l.valor_centavos < p.valor_centavos && l.valor_centavos >= p.valor_centavos * 0.9 && d <= 35)
        s.push({ tipo: "pag", id: p.id, peso: 1.5, txt: `Cartão de ${nomePag(p)}: ${reais(p.valor_centavos)} menos ${reais(p.valor_centavos - l.valor_centavos)} de taxa` });
    });
    abertas.forEach((c) => {
      const valorBate = [c.total_atualizado_centavos, c.valor_liquido_centavos].includes(l.valor_centavos);
      const nome = bateNome(c.aluno, c.contato_nome ?? "");
      if (valorBate || nome) s.push({ tipo: "cob", id: c.id, forte: valorBate && nome, peso: (valorBate ? 2 : 0) + (nome ? 1 : 0),
        txt: `Dar baixa: ${c.aluno} · ${c.descricao.replace(" — JAM Studio", "")} (${reais(c.total_atualizado_centavos)}${c.situacao === "vencida" ? ", vencida" : ""})${nome && !valorBate ? " · nome confere, valor diferente" : ""}` });
    });
    return s.sort((a, b) => b.peso - a.peso).slice(0, 3);
  };

  const linhaPend = (l) => {
    const sug = sugestoes(l);
    return `<div class="item lanc"><div>
        <div class="prin"><input type="checkbox" class="sel-l" data-id="${esc(l.id)}" aria-label="Selecionar">${esc(l.descricao)}${l.categoria ? ` <span class="chip amarelo">${esc(l.categoria)}</span>` : ""}</div>
        <div class="sec">${dataBR(l.data)}${l.arquivo ? " · " + esc(l.arquivo) : ""}</div>
        ${sug.length ? `<div class="sug">${sug.map((x) => `<button class="mini${x.forte ? " forte" : ""}" data-sug="${x.tipo}" data-l="${esc(l.id)}" data-alvo="${esc(x.id)}">✓ ${esc(x.txt)}</button>`).join("")}</div>` : ""}
      </div>
      <div class="direita"><div class="val">${sinal(l.valor_centavos)}</div>
        <div class="acoes-item">${l.valor_centavos > 0 ? `<button class="mini" data-escolher="${esc(l.id)}">De aluno…</button>` : ""}
          <button class="mini" data-cat="${esc(l.id)}">${l.valor_centavos > 0 ? "Outra entrada" : "Categoria"}</button>
          <button class="mini" data-ign="${esc(l.id)}" title="Não precisa conciliar">Ignorar</button></div></div></div>`;
  };
  const linhaFeito = (l) => `<div class="item"><div>
      <div class="prin">${esc(l.descricao)} ${l.situacao === "ignorado" ? '<span class="chip">Ignorado</span>' : l.pagamento_id ? `<span class="chip verde">${esc(l.categoria ?? "Aluno")}</span>` : `<span class="chip amarelo">${esc(l.categoria)}</span>`}</div>
      <div class="sec">${dataBR(l.data)}${l.pagamentos ? " · " + esc(nomePag(l.pagamentos)) : ""}${l.observacao ? " · " + esc(l.observacao) : ""}</div></div>
      <div class="val">${sinal(l.valor_centavos)}</div><button class="mini" data-desfazer="${esc(l.id)}">Desfazer</button></div>`;

  const cats = {};
  lanc.filter((l) => l.valor_centavos < 0 && l.situacao === "conciliado" && !ehInv(l)).forEach((l) => cats[l.categoria] = (cats[l.categoria] ?? 0) - l.valor_centavos);
  const catOrd = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(1, ...catOrd.map((c) => c[1]));
  const catsE = {};
  lanc.filter((l) => l.valor_centavos > 0 && l.situacao === "conciliado" && !ehInv(l)).forEach((l) => { const k = l.categoria ?? "Outros"; catsE[k] = (catsE[k] ?? 0) + l.valor_centavos; });
  const catOrdE = Object.entries(catsE).sort((a, b) => b[1] - a[1]);
  const maxCatE = Math.max(1, ...catOrdE.map((c) => c[1]));
  // Aba Categorias: entradas e saídas do mês agrupadas, com o total de cada categoria
  const chaveCat = (l) => l.situacao === "pendente" ? "__sem" : l.situacao === "ignorado" ? "__ign" : (l.categoria ?? "Outros");
  const NOME_ESP = { __sem: "Sem categoria (a conciliar)", __ign: "Ignorados" };
  const vistaCategorias = () => {
    if (catAberta) {
      const itens = lanc.filter((l) => (catAberta.tipo === "E" ? l.valor_centavos > 0 : l.valor_centavos < 0) && chaveCat(l) === catAberta.cat);
      const tot = itens.reduce((s, l) => s + Math.abs(l.valor_centavos), 0);
      return `<button class="limpar" id="cc-catvolta">← Todas as categorias</button>
        <div class="cartao"><div class="cabeca" style="margin-bottom:8px"><div><div class="etapa-texto">${catAberta.tipo === "E" ? "Entrada" : "Saída"} · <span style="text-transform:capitalize">${nomeMes}</span></div>
          <h2 style="margin:0">${esc(NOME_ESP[catAberta.cat] ?? catAberta.cat)}</h2></div><div class="val" style="font-size:22px;font-weight:800">${reais(tot)}</div></div>
          <p class="sub">${itens.length} lançamento(s)${INV.includes(catAberta.cat) ? " · fica no saldo investido, não entra no resultado do mês" : ""}</p>
          ${itens.some((l) => !l.pagamento_id) ? `<div class="lote"><label><input type="checkbox" class="sel-l" id="cc-todos2">Todos</label><span id="cc-nsel2" class="sec">Marque os que quer mudar</span>
            <button class="mini amarelo" id="cc-mudalote" disabled>Mudar categoria</button></div>` : ""}
          <div class="lista">${itens.map((l) => `<div class="item"><div><div class="prin">${!l.pagamento_id ? `<input type="checkbox" class="sel-l sel-c" data-id="${esc(l.id)}" aria-label="Selecionar">` : ""}${esc(l.descricao)}</div><div class="sec">${dataBR(l.data)}${l.observacao && !/automátic|Conciliado/.test(l.observacao) ? " · " + esc(l.observacao) : ""}</div></div>
            <div class="val">${sinal(l.valor_centavos)}</div>${l.situacao === "conciliado" && !l.pagamento_id ? `<button class="mini" data-mudacat="${esc(l.id)}">Mudar</button>` : ""}</div>`).join("") || '<div class="vazio">Nada nesta categoria neste mês.</div>'}</div></div>`;
    }
    const bloco = (tipo) => {
      const doLado = lanc.filter((l) => tipo === "E" ? l.valor_centavos > 0 : l.valor_centavos < 0);
      const soma = {}, qtd = {};
      doLado.forEach((l) => { const k = chaveCat(l); soma[k] = (soma[k] ?? 0) + Math.abs(l.valor_centavos); qtd[k] = (qtd[k] ?? 0) + 1; });
      const base = tipo === "E" ? CAT_ENTRADA : CAT_SAIDA;
      const nomes = [...base, ...Object.keys(soma).filter((k) => !base.includes(k) && !k.startsWith("__"))];
      const ordem = [...nomes.filter((n) => soma[n]).sort((a, b) => soma[b] - soma[a]), ...nomes.filter((n) => !soma[n]), ...["__sem", "__ign"].filter((k) => soma[k])];
      const semInv = nomes.filter((n) => !INV.includes(n)).reduce((s, n) => s + (soma[n] ?? 0), 0);
      return `<div class="cartao"><h2>${tipo === "E" ? "Entradas" : "Saídas"}</h2><div class="catl">
        ${ordem.map((n) => `<button class="catr${soma[n] ? "" : " zero"}" data-abrecat='${esc(JSON.stringify({ tipo, cat: n }))}'>
          <span class="nome">${esc(NOME_ESP[n] ?? n)}${INV.includes(n) ? ' <span class="nota">· não entra no resultado</span>' : ""}</span>
          <span class="qtd">${qtd[n] ? `${qtd[n]} lanç.` : ""}</span><strong class="${tipo === "E" ? "entrada" : "saida"}">${reais(soma[n] ?? 0)}</strong><span>›</span></button>`).join("")}
        <div class="catr tot"><span>Total ${tipo === "E" ? "de entradas" : "de saídas"} (sem investimento${soma.__sem ? " e sem os a conciliar" : ""})</span><span></span><strong>${reais(semInv)}</strong><span></span></div>
      </div></div>`;
    };
    return bloco("E") + bloco("S") + `<p class="sub">Categorias em cinza ainda não tiveram lançamento neste mês. Se faltar alguma categoria, é só pedir que eu acrescento.</p>`;
  };
  const nav = `<div class="acoes-item"><button class="mini" id="cc-ant" aria-label="Mês anterior">◀</button><button class="mini" id="cc-hoje">Este mês</button><button class="mini" id="cc-prox" aria-label="Próximo mês">▶</button><button class="mini amarelo" id="cc-imp">Importar extrato</button></div>`;

  area.innerHTML = `<div class="conc"><div class="cabeca"><div><div class="etapa-texto">Financeiro · conciliação bancária</div><h1 style="text-transform:capitalize">${nomeMes}</h1></div>${nav}</div>
    <input type="file" id="cc-arq" accept=".ofx,.csv,.txt" hidden>
    <div class="filtros abas"><button data-vista="conciliar" class="${vistaConc === "conciliar" ? "ativo" : ""}">Conciliar${pend.length ? ` (${pend.length})` : ""}</button><button data-vista="categorias" class="${vistaConc === "categorias" ? "ativo" : ""}">Categorias</button></div>
    <div class="numeros">
      <div class="numero destaque"><div class="rot">Saldo da conta</div><div class="val">${sd.conta == null ? "—" : reais(sd.conta)}</div>
        <div class="rot">${sd.conta == null ? "Ainda não informado" : `Saldo de ${dataBR(sd.conta_data)} + lançamentos importados depois`}</div>
        <button class="mini" data-saldo="conta" style="margin-top:8px">${sd.conta == null ? "Informar saldo" : "Atualizar"}</button></div>
      <div class="numero"><div class="rot">Saldo investido</div><div class="val">${reais(sd.investido ?? 0)}</div>
        <div class="rot">${sd.investido_mes ? `${sd.investido_mes > 0 ? "Aplicado" : "Resgatado"} neste mês: ${reais(Math.abs(sd.investido_mes))}` : sd.investido_data ? `Informado em ${dataBR(sd.investido_data)}` : "Soma do que foi para \"Investimento\""}</div>
        <button class="mini" data-saldo="investido" style="margin-top:8px">Atualizar</button></div>
      <div class="numero"><div class="rot">Total (conta + investido)</div><div class="val">${sd.conta == null ? "—" : reais(Number(sd.conta) + Number(sd.investido ?? 0))}</div></div>
    </div>
    <div class="numeros">
      <div class="numero"><div class="rot">Entradas no banco</div><div class="val">${reais(ent)}</div></div>
      <div class="numero"><div class="rot">Saídas no banco</div><div class="val">${reais(sai)}</div></div>
      <div class="numero"><div class="rot">Resultado do mês</div><div class="val">${ent - sai < 0 ? "− " : ""}${reais(Math.abs(ent - sai))}</div></div>
      <div class="numero ${pend.length ? "alerta" : ""}"><div class="rot">A conciliar</div><div class="val">${pend.length}</div></div></div>
    ${!lanc.length ? `<div class="cartao"><h2>Como funciona</h2>
      <div class="passo"><b>1</b><span>No app ou internet banking da conta do JAM, abra o <strong>extrato do mês</strong> e exporte em <strong>OFX</strong> (às vezes aparece como "Money" ou "Quicken"). Se não tiver OFX, use <strong>CSV</strong>. PDF não funciona.</span></div>
      <div class="passo"><b>2</b><span>Toque em <strong>Importar extrato</strong> e escolha o arquivo. Pode importar o mesmo período de novo sem medo: o que já estava aqui não duplica.</span></div>
      <div class="passo"><b>3</b><span>O sistema liga sozinho cada PIX recebido ao pagamento do aluno quando o valor e a data batem. O que sobrar aparece aqui com sugestões: é só tocar na certa.</span></div>
      <div class="passo"><b>4</b><span>Entradas de R$ 60 viram <strong>Matrícula</strong> e entradas no valor de uma mensalidade viram <strong>Mensalidade</strong>. Se tiver cobrança em aberto com o mesmo valor, ela fica em "A conciliar" para você escolher o aluno e dar a baixa.</span></div>
      <div class="passo"><b>5</b><span>Nas saídas, escolha a categoria (aluguel, professores, contas...). No fim, você vê para onde foi o dinheiro do mês.</span></div>
      <div class="passo"><b>6</b><span>Dinheiro aplicado vai na categoria <strong>Investimento</strong>: não conta como gasto e soma no <strong>Saldo investido</strong>. Quando resgatar, use <strong>Resgate de investimento</strong>.</span></div></div>` : ""}
    ${pend.length ? `<div class="cartao"><h2>A conciliar (${pend.length})</h2><p class="sub">Toque na sugestão verde quando ela estiver certa. Se o PIX era de um aluno com cobrança em aberto, a baixa é feita na hora. Para vários iguais, marque a caixinha de cada um e use os botões abaixo.</p>
      <div class="lote"><label><input type="checkbox" class="sel-l" id="cc-todos">Todos</label><span id="cc-nsel" class="sec">Nenhum selecionado</span>
        <button class="mini amarelo" id="cc-lote-cat" disabled>Categoria</button><button class="mini" id="cc-lote-ign" disabled>Ignorar</button>
        <button class="mini" id="cc-auto" title="Mensalidade, matrícula e investimento pelo valor, nome e descrição">Classificar automático</button></div>
      <div class="lista">${pend.map(linhaPend).join("")}</div></div>` : lanc.length ? `<div class="aviso ok">Tudo conciliado neste mês. 🎉</div>` : ""}
    ${semExtrato.length && lanc.length ? `<div class="cartao"><h2>Pagos no sistema, mas não achados no extrato (${semExtrato.length})</h2>
      <p class="sub">Pagamentos registrados no mês que ainda não têm entrada no banco. Cartão costuma cair alguns dias (ou semanas) depois. Se passar muito tempo, vale conferir.</p>
      <div class="lista">${semExtrato.map((p) => `<div class="item"><div><div class="prin">${esc(p.cobrancas?.alunos?.nome ?? "")}</div>
        <div class="sec">${esc((p.cobrancas?.descricao ?? "").replace(" — JAM Studio", ""))} · ${FORMA[p.forma]}${p.origem === "infinitepay" ? " (InfinitePay)" : ""} · ${dataBR(dataPag(p))}</div></div>
        <div class="val">${reais(p.valor_centavos)}</div></div>`).join("")}</div></div>` : ""}
    ${dinheiro ? `<p class="sub">Recebido em dinheiro no mês (não passa pelo banco): <strong>${reais(dinheiro)}</strong>.</p>` : ""}
    ${catOrdE.length ? `<div class="cartao"><h2>De onde veio o dinheiro</h2><div class="cats">${catOrdE.map(([c, v]) => `<div class="cat"><span>${esc(c)}</span><div><div class="barra verde" style="width:${Math.max(3, v / maxCatE * 100)}%"></div></div><strong>${reais(v)}</strong></div>`).join("")}</div></div>` : ""}
    ${catOrd.length ? `<div class="cartao"><h2>Para onde foi o dinheiro</h2><div class="cats">${catOrd.map(([c, v]) => `<div class="cat"><span>${esc(c)}</span><div><div class="barra" style="width:${Math.max(3, v / maxCat * 100)}%"></div></div><strong>${reais(v)}</strong></div>`).join("")}</div></div>` : ""}
    ${feitos.length ? `<div class="cartao"><details ${verConciliados ? "open" : ""} id="cc-det"><summary>Já conciliados (${feitos.length})</summary>
      <div class="lista" style="margin-top:10px">${feitos.map(linhaFeito).join("")}</div></details></div>` : ""}
    <div id="cc-catv">${vistaCategorias()}</div></div>`;
  area.querySelector(".conc").classList.toggle("vista-cat", vistaConc === "categorias");

  const recarregar = async (msg) => { await telaConciliacao(); if (msg) aviso(msg); };
  area.querySelectorAll("[data-vista]").forEach((b) => b.onclick = () => { vistaConc = b.dataset.vista; catAberta = null; telaConciliacao(); });
  area.querySelectorAll("[data-abrecat]").forEach((b) => b.onclick = () => { catAberta = JSON.parse(b.dataset.abrecat); telaConciliacao(); window.scrollTo(0, 0); });
  $("#cc-catvolta")?.addEventListener("click", () => { catAberta = null; telaConciliacao(); });
  area.querySelectorAll("[data-mudacat]").forEach((b) => b.onclick = () => {
    const l = lanc.find((x) => x.id === b.dataset.mudacat);
    const lista = l.valor_centavos > 0 ? CAT_ENTRADA : CAT_SAIDA;
    dialogo(`<h2>Mudar categoria</h2><p class="sub">${dataBR(l.data)} · ${esc(l.descricao)} · <strong>${reais(Math.abs(l.valor_centavos))}</strong></p>
      <div class="campo"><label for="d-cat">Categoria</label><select id="d-cat" class="busca">${lista.map((c) => `<option${c === l.categoria ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></div>`,
      async (f) => { await rpc("classificar_lancamento", { p_lancamento: l.id, p_situacao: "conciliado", p_categoria: f.querySelector("#d-cat").value }); await recarregar("Categoria alterada."); });
  });
  $("#cc-ant").onclick = () => { mesConc = new Date(mesConc.getFullYear(), mesConc.getMonth() - 1, 1); telaConciliacao(); };
  $("#cc-prox").onclick = () => { mesConc = new Date(mesConc.getFullYear(), mesConc.getMonth() + 1, 1); telaConciliacao(); };
  $("#cc-hoje").onclick = () => { mesConc = null; telaConciliacao(); };
  $("#cc-det")?.addEventListener("toggle", (e) => verConciliados = e.target.open);
  $("#cc-imp").onclick = () => $("#cc-arq").click();
  $("#cc-arq").onchange = async (e) => {
    const arq = e.target.files[0]; e.target.value = "";
    if (!arq) return;
    let itens;
    try { itens = await lerExtrato(arq); } catch (err) { aviso(err.message, "erro"); return; }
    if (!itens.length) { aviso("Não achei lançamentos nesse arquivo. Confira se é o extrato em OFX ou CSV.", "erro"); return; }
    const datas = itens.map((i) => i.data).sort();
    const e1 = itens.filter((i) => i.valor_centavos > 0).reduce((s, i) => s + i.valor_centavos, 0), s1 = itens.filter((i) => i.valor_centavos < 0).reduce((s, i) => s - i.valor_centavos, 0);
    dialogo(`<h2>Importar extrato</h2><p class="sub">${esc(arq.name)}</p>
      <p><strong>${itens.length}</strong> lançamentos de ${dataBR(datas[0])} a ${dataBR(datas[datas.length - 1])}.<br>Entradas: <strong>${reais(e1)}</strong> · Saídas: <strong>${reais(s1)}</strong></p>
      ${itens.saldo ? `<p>Saldo da conta no arquivo: <strong>${reais(itens.saldo.valor_centavos)}</strong> em ${dataBR(itens.saldo.data)}. Ele atualiza o "Saldo da conta".</p>` : ""}
      <p class="sub">O que já foi importado antes não duplica.</p>`,
      async () => {
        const r = await rpc("importar_extrato", { p_lancamentos: itens, p_arquivo: arq.name, p_saldo: itens.saldo ?? null });
        const [a, m] = datas[datas.length - 1].split("-"); mesConc = new Date(Number(a), Number(m) - 1, 1);
        await recarregar(`${r.novos} lançamento(s) novo(s)${r.repetidos ? `, ${r.repetidos} já estavam aqui` : ""}. ${r.automaticos} conciliado(s) ou classificado(s) automaticamente.`);
      });
  };
  area.querySelectorAll("[data-saldo]").forEach((b) => b.onclick = () => {
    const tipo = b.dataset.saldo, atual = tipo === "conta" ? sd.conta : sd.investido;
    dialogo(`<h2>${tipo === "conta" ? "Saldo da conta" : "Saldo investido"}</h2>
      <p class="sub">${tipo === "conta" ? "Olhe no app do banco quanto tinha na conta no fim do dia escolhido. Os lançamentos importados depois dessa data são somados automaticamente." : "Informe quanto está aplicado hoje (com os rendimentos). Depois disso, o que for marcado como Investimento ou Resgate é somado ou descontado automaticamente."}</p>
      <div class="campo"><label for="d-data">Data do saldo</label><input id="d-data" type="date" value="${hojeISO()}"></div>
      <div class="campo"><label for="d-valor">Valor (R$)</label><input id="d-valor" type="text" inputmode="decimal" value="${atual != null ? (Number(atual) / 100).toFixed(2).replace(".", ",") : ""}"></div>`,
      async (f) => {
        const txt = f.querySelector("#d-valor").value.trim(), dt = f.querySelector("#d-data").value;
        const centavos = Math.round(Number(txt.replace(/\s|R\$/g, "").replace(/\./g, "").replace(",", ".")) * 100);
        if (!txt || !Number.isFinite(centavos)) throw new Error("Informe um valor válido.");
        if (!dt) throw new Error("Informe a data.");
        await rpc("informar_saldo", { p_tipo: tipo, p_data: dt, p_valor: centavos });
        await recarregar("Saldo atualizado.");
      });
  });
  area.querySelectorAll("[data-sug]").forEach((b) => b.onclick = async () => {
    b.disabled = true;
    try {
      if (b.dataset.sug === "pag") await rpc("conciliar_com_pagamento", { p_lancamento: b.dataset.l, p_pagamento: b.dataset.alvo });
      else await rpc("conciliar_com_cobranca", { p_lancamento: b.dataset.l, p_cobranca: b.dataset.alvo, p_forma: "pix" });
      await recarregar(b.dataset.sug === "pag" ? "Conciliado." : "Baixa feita e conciliado.");
    } catch (err) { aviso(err.message, "erro"); b.disabled = false; }
  });
  area.querySelectorAll("[data-escolher]").forEach((b) => b.onclick = () => {
    const l = lanc.find((x) => x.id === b.dataset.escolher);
    const ops = [...livres.map((p) => ({ v: "pag:" + p.id, t: `Já pago · ${nomePag(p)} · ${reais(p.valor_centavos)} · ${dataBR(dataPag(p))}` })),
      ...abertas.map((c) => ({ v: "cob:" + c.id, t: `Em aberto · ${c.aluno} · ${c.descricao.replace(" — JAM Studio", "")} · ${reais(c.total_atualizado_centavos)}` }))]
      .sort((a, b) => a.t.localeCompare(b.t, "pt-BR"));
    dialogo(`<h2>De qual aluno é?</h2><p class="sub">${dataBR(l.data)} · ${esc(l.descricao)} · <strong>${reais(l.valor_centavos)}</strong></p>
      <input class="busca" id="d-busca" type="search" placeholder="Buscar pelo nome">
      <select id="d-alvo" class="busca" size="8">${ops.map((o) => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join("")}</select>
      <p class="sub">"Em aberto" dá a baixa na cobrança com o valor que entrou no banco. "Já pago" só liga ao pagamento que já estava registrado.</p>`,
      async (f) => {
        const v = f.querySelector("#d-alvo").value;
        if (!v) throw new Error("Escolha um aluno da lista.");
        const [tipo, id] = v.split(":");
        if (tipo === "pag") await rpc("conciliar_com_pagamento", { p_lancamento: l.id, p_pagamento: id });
        else await rpc("conciliar_com_cobranca", { p_lancamento: l.id, p_cobranca: id, p_forma: "pix" });
        await recarregar("Conciliado.");
      });
    const sel = $("#d-alvo");
    $("#d-busca").oninput = (e) => { const q = semAcento(e.target.value); [...sel.options].forEach((o) => o.hidden = !!q && !semAcento(o.text).includes(q)); };
  });
  area.querySelectorAll("[data-cat]").forEach((b) => b.onclick = () => {
    const l = lanc.find((x) => x.id === b.dataset.cat);
    const lista = l.valor_centavos > 0 ? CAT_ENTRADA : CAT_SAIDA;
    dialogo(`<h2>${l.valor_centavos > 0 ? "Outra entrada" : "Categoria da saída"}</h2><p class="sub">${dataBR(l.data)} · ${esc(l.descricao)} · <strong>${reais(Math.abs(l.valor_centavos))}</strong></p>
      <div class="campo"><label for="d-cat">Categoria</label><select id="d-cat" class="busca">${lista.map((c) => `<option${c === l.categoria ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
      <div class="campo"><label for="d-obs">Observação (opcional)</label><input id="d-obs" type="text" placeholder="Ex.: aluguel de dezembro"></div>`,
      async (f) => { await rpc("classificar_lancamento", { p_lancamento: l.id, p_situacao: "conciliado", p_categoria: f.querySelector("#d-cat").value, p_obs: f.querySelector("#d-obs").value }); await recarregar("Salvo."); });
  });
  const marcados = () => [...area.querySelectorAll(".sel-l[data-id]:not(.sel-c):checked")].map((c) => lanc.find((x) => x.id === c.dataset.id));
  const marcadosC = () => [...area.querySelectorAll(".sel-c:checked")].map((c) => lanc.find((x) => x.id === c.dataset.id));
  const atualizaC = () => { const n = marcadosC().length; if ($("#cc-nsel2")) $("#cc-nsel2").textContent = n ? `${n} selecionado(s)` : "Marque os que quer mudar"; if ($("#cc-mudalote")) $("#cc-mudalote").disabled = !n; };
  area.querySelectorAll(".sel-c").forEach((c) => c.onchange = atualizaC);
  $("#cc-todos2")?.addEventListener("change", (e) => { area.querySelectorAll(".sel-c").forEach((c) => c.checked = e.target.checked); atualizaC(); });
  const dialogoLote = (sel, titulo) => {
    if (!sel.length) return;
    const ents = sel.filter((l) => l.valor_centavos > 0), sais = sel.filter((l) => l.valor_centavos < 0);
    const soma = (arr) => reais(arr.reduce((s, l) => s + Math.abs(l.valor_centavos), 0));
    const campo = (id, rot, lista, arr) => `<div class="campo"><label for="${id}">${rot}: ${arr.length} lançamento(s), ${soma(arr)}</label>
      <select id="${id}" class="busca">${arr.length && (ents.length && sais.length) ? '<option value="">— não mudar —</option>' : ""}${lista.map((c) => `<option>${esc(c)}</option>`).join("")}</select></div>`;
    dialogo(`<h2>${titulo} (${sel.length})</h2><p class="sub">Todos os marcados vão para a categoria escolhida.${ents.length && sais.length ? " Você marcou entradas e saídas: escolha uma categoria para cada lado." : ""}</p>
      ${ents.length ? campo("d-cat-e", "Entradas", CAT_ENTRADA, ents) : ""}${sais.length ? campo("d-cat-s", "Saídas", CAT_SAIDA, sais) : ""}
      <div class="campo"><label for="d-obs">Observação (opcional)</label><input id="d-obs" type="text" placeholder="Ex.: rifa do espetáculo"></div>`,
      async (f) => {
        const ce = f.querySelector("#d-cat-e")?.value, cs = f.querySelector("#d-cat-s")?.value, obs = f.querySelector("#d-obs").value;
        if (!ce && !cs) throw new Error("Escolha pelo menos uma categoria.");
        let n = 0;
        if (ce) n += await rpc("classificar_lancamentos", { p_ids: ents.map((l) => l.id), p_situacao: "conciliado", p_categoria: ce, p_obs: obs });
        if (cs) n += await rpc("classificar_lancamentos", { p_ids: sais.map((l) => l.id), p_situacao: "conciliado", p_categoria: cs, p_obs: obs });
        await recarregar(`${n} lançamento(s) classificado(s): ${[ce, cs].filter(Boolean).join(" e ")}.`);
      });
  };
  $("#cc-mudalote")?.addEventListener("click", () => dialogoLote(marcadosC(), "Mudar categoria"));
  const atualizaLote = () => {
    const n = marcados().length;
    if ($("#cc-nsel")) $("#cc-nsel").textContent = n ? `${n} selecionado(s)` : "Nenhum selecionado";
    ["#cc-lote-cat", "#cc-lote-ign"].forEach((id) => { if ($(id)) $(id).disabled = !n; });
  };
  area.querySelectorAll(".sel-l[data-id]:not(.sel-c)").forEach((c) => c.onchange = atualizaLote);
  $("#cc-todos")?.addEventListener("change", (e) => { area.querySelectorAll(".sel-l[data-id]:not(.sel-c)").forEach((c) => c.checked = e.target.checked); atualizaLote(); });
  $("#cc-auto")?.addEventListener("click", async (e) => {
    e.target.disabled = true;
    try { const n = await rpc("conciliar_automatico", {}); await recarregar(n ? `${n} lançamento(s) classificado(s) automaticamente.` : "Nada novo para classificar automaticamente."); }
    catch (err) { aviso(err.message, "erro"); e.target.disabled = false; }
  });
  $("#cc-lote-ign")?.addEventListener("click", async (e) => {
    const sel = marcados(); e.target.disabled = true;
    try { const n = await rpc("classificar_lancamentos", { p_ids: sel.map((l) => l.id), p_situacao: "ignorado" }); await recarregar(`${n} lançamento(s) ignorado(s).`); }
    catch (err) { aviso(err.message, "erro"); e.target.disabled = false; }
  });
  $("#cc-lote-cat")?.addEventListener("click", () => dialogoLote(marcados(), "Categoria para os selecionados"));
  area.querySelectorAll("[data-ign]").forEach((b) => b.onclick = async () => {
    b.disabled = true;
    try { await rpc("classificar_lancamento", { p_lancamento: b.dataset.ign, p_situacao: "ignorado" }); await recarregar("Lançamento ignorado."); }
    catch (err) { aviso(err.message, "erro"); b.disabled = false; }
  });
  area.querySelectorAll("[data-desfazer]").forEach((b) => b.onclick = async () => {
    b.disabled = true;
    try { await rpc("desfazer_conciliacao", { p_lancamento: b.dataset.desfazer }); await recarregar("Voltou para \"A conciliar\". Se tinha dado baixa, o pagamento continua registrado."); }
    catch (err) { aviso(err.message, "erro"); b.disabled = false; }
  });
}

// ---------------------------------------------------------------------
// ESTOQUE (admin) — produtos do JAM, baixas de venda e brinde
// ---------------------------------------------------------------------
let produtoAberto = null, ordenandoEstoque = false;
const nomeProduto = (p) => p.variante ? `${p.nome} ${p.variante}` : p.nome;
const centavosDe = (txt) => Math.round(Number(String(txt ?? "").replace(/\s|R\$/g, "").replace(/\./g, "").replace(",", ".")) * 100);
const paraCampo = (c) => (Number(c) / 100).toFixed(2).replace(".", ",");

async function telaEstoque() {
  if (!document.getElementById("css-est")) document.head.insertAdjacentHTML("beforeend", `<style id="css-est">
.est .prods{display:grid;gap:8px}
.est .prod{display:grid;grid-template-columns:minmax(0,1fr) auto auto 18px;gap:14px;align-items:center;padding:14px 16px;border:1px solid var(--borda);border-radius:12px;background:var(--branco);cursor:pointer;font:inherit;color:inherit;text-align:left;width:100%}
.est .prod:hover{border-color:var(--azul)}.est .prod .nome{font-weight:700;font-size:16px}.est .prod .preco{font-size:13px;color:var(--texto-suave)}
.est .qtd{min-width:64px;text-align:center;font-weight:800;font-size:20px;padding:4px 10px;border-radius:10px;background:var(--azul-claro);color:var(--azul-escuro)}
.est .qtd.zero{background:var(--erro-claro);color:var(--erro)}
.est .grupo{border:1px solid var(--borda);border-radius:14px;padding:12px;background:var(--fundo)}
.est .grupo>.tit{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:17px;margin:2px 4px 10px}
.est .tamanhos{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.est .tam{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px;border:1px solid var(--borda);border-radius:12px;background:var(--branco);cursor:pointer;font:inherit;color:inherit;width:100%}
.est .tam:hover{border-color:var(--azul)}.est .tam .nome{font-weight:800;font-size:18px}
.est .grande{font-size:44px;font-weight:800;line-height:1}
.est .tipo-op{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.est .tipo-op label{display:flex;gap:8px;align-items:center;justify-content:center;padding:12px;border:2px solid var(--borda);border-radius:12px;font-weight:700;cursor:pointer}
#dialogo-form input[type=number]{width:100%;padding:12px 14px;border:1px solid var(--borda);border-radius:12px;font:inherit;font-size:16px;background:var(--branco)}
.est .tams-op{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:12px}
.est .tam-op{display:flex;align-items:center;gap:8px;padding:8px 10px;border:2px solid var(--borda);border-radius:12px;cursor:pointer}
.est .tam-op:has(input:checked){border-color:var(--azul);background:var(--azul-claro)}.est .tam-op .nome{font-weight:800;min-width:26px}
.est .tam-op input[type=checkbox]{width:20px;height:20px;accent-color:var(--azul)}
#dialogo-form .est .tam-op input[type=number]{width:64px;padding:6px 8px;margin-left:auto}
.est .ord{display:flex;gap:8px;align-items:center;padding:10px 14px;border:1px solid var(--borda);border-radius:12px;background:var(--branco)}
.est .ord .nome{flex:1;font-weight:700;font-size:16px}.est .ord .mini{min-width:44px;font-size:18px}.est .ord .mini:disabled{opacity:.3}
.est .tipo-op input{accent-color:var(--azul)}.est .tipo-op label:has(input:checked){border-color:var(--azul);background:var(--azul-claro)}
</style>`);
  const [prods, movs] = await Promise.all([
    ler("produtos", "ativo=eq.true&order=ordem,nome"),
    ler("movimentos_estoque", "order=data.desc,criado_em.desc"),
  ]);
  const hoje = hojeISO(), mesIni = hoje.slice(0, 8) + "01";
  const resumo = (lista) => ({
    vendidos: lista.filter((m) => m.tipo === "venda").reduce((s, m) => s - m.quantidade, 0),
    valor: lista.filter((m) => m.tipo === "venda").reduce((s, m) => s + m.valor_total_centavos, 0),
    brindes: lista.filter((m) => m.tipo === "brinde").reduce((s, m) => s - m.quantidade, 0),
  });
  const recarregar = async (msg) => { await telaEstoque(); if (msg) aviso(msg); };

  if (produtoAberto && !prods.some((p) => p.id === produtoAberto)) produtoAberto = null;

  // ---------- Novo produto / editar produto ----------
  const TAMS = ["12", "14", "16", "PP", "P", "M", "G", "GG", "XG"];
  const ordemTam = (t) => { const i = TAMS.indexOf(t); return i < 0 ? 99 : i; };
  const extras = (txt) => String(txt ?? "").split(/[,;\s]+/).map((t) => t.trim().toUpperCase()).filter(Boolean);
  const novoProduto = () => {
    dialogo(`<div class="est"><h2>Novo produto</h2>
      <div class="campo"><label for="d-nome">Nome do produto</label><input id="d-nome" type="text" placeholder="Ex.: Moletom, Adesivo, Meia"></div>
      <div class="tipo-op"><label><input type="radio" name="tipo" value="tam" checked> Com tamanhos</label><label><input type="radio" name="tipo" value="unica"> Peça única</label></div>
      <div id="d-tams"><p class="sub" style="margin-top:0">Marque os tamanhos que vai ter e, se já tiver peças, coloque quantas de cada.</p>
        <div class="tams-op">${TAMS.map((t) => `<label class="tam-op"><input type="checkbox" value="${t}"><span class="nome">${t}</span><input type="number" min="0" step="1" value="0" inputmode="numeric" aria-label="Quantidade ${t}"></label>`).join("")}</div>
        <div class="campo"><label for="d-outros">Outros tamanhos (opcional)</label><input id="d-outros" type="text" placeholder="Ex.: 10, XGG"><small class="sec">Separe por vírgula. Entram com quantidade 0.</small></div></div>
      <div class="campo" id="d-unica" style="display:none"><label for="d-qtd">Quantidade que tem agora</label><input id="d-qtd" type="number" min="0" step="1" value="0" inputmode="numeric"></div>
      <div class="campo"><label for="d-valor">Preço de venda (R$)</label><input id="d-valor" type="text" inputmode="decimal" value="10,00"></div></div>`,
      async (f) => {
        const nome = f.querySelector("#d-nome").value.trim(), preco = centavosDe(f.querySelector("#d-valor").value);
        if (!nome) throw new Error("Dê um nome para o produto.");
        if (!Number.isFinite(preco) || preco < 0) throw new Error("Informe um preço válido.");
        let itens;
        if (f.querySelector("input[name=tipo]:checked").value === "unica") {
          const q = Number(f.querySelector("#d-qtd").value);
          if (!Number.isInteger(q) || q < 0) throw new Error("Informe a quantidade (0 ou mais).");
          itens = [{ variante: null, quantidade: q }];
        } else {
          itens = [...f.querySelectorAll(".tam-op")].filter((l) => l.querySelector("input[type=checkbox]").checked)
            .map((l) => ({ variante: l.querySelector("input[type=checkbox]").value, quantidade: Number(l.querySelector("input[type=number]").value) || 0 }));
          extras(f.querySelector("#d-outros").value).forEach((t) => { if (!itens.some((i) => i.variante === t)) itens.push({ variante: t, quantidade: 0 }); });
          if (!itens.length) throw new Error("Marque pelo menos um tamanho (ou escolha Peça única).");
        }
        await rpc("criar_produto", { p_nome: nome, p_preco: preco, p_itens: itens });
        await recarregar(`${nome} cadastrado no estoque.`);
      });
    const f = $("#dialogo-form");
    const troca = () => { const u = f.querySelector("input[name=tipo]:checked").value === "unica"; f.querySelector("#d-tams").style.display = u ? "none" : ""; f.querySelector("#d-unica").style.display = u ? "" : "none"; };
    f.querySelectorAll("input[name=tipo]").forEach((i) => i.addEventListener("change", troca));
    f.querySelectorAll(".tam-op input[type=number]").forEach((i) => i.addEventListener("input", () => { if (Number(i.value) > 0) i.closest(".tam-op").querySelector("input[type=checkbox]").checked = true; }));
  };
  const editarProduto = (nome) => {
    const itens = prods.filter((x) => x.nome === nome);
    const comTam = itens.some((x) => x.variante);
    const precos = [...new Set(itens.map((x) => x.preco_centavos))];
    const atuais = itens.map((x) => x.variante);
    const opcoes = [...new Set([...atuais, ...TAMS])].sort((a, b) => ordemTam(a) - ordemTam(b));
    dialogo(`<div class="est"><h2>Editar ${esc(nome)}</h2>
      <div class="campo"><label for="d-nome">Nome do produto</label><input id="d-nome" type="text" value="${esc(nome)}"></div>
      <div class="campo"><label for="d-valor">Preço de venda (R$)</label><input id="d-valor" type="text" inputmode="decimal" value="${precos.length === 1 ? paraCampo(precos[0]) : ""}" placeholder="${precos.length > 1 ? "Cada tamanho com seu preço (deixe vazio para manter)" : ""}">
        ${comTam ? '<small class="sec">Vale para todos os tamanhos.</small>' : ""}</div>
      ${comTam ? `<p style="font-weight:700;margin:8px 0">Tamanhos</p><p class="sub" style="margin-top:0">Desmarque para tirar um tamanho da lista; marque para incluir.</p>
        <div class="tams-op">${opcoes.map((t) => { const p = itens.find((x) => x.variante === t); return `<label class="tam-op"><input type="checkbox" value="${esc(t)}"${p ? " checked" : ""}><span class="nome">${esc(t)}</span><span class="sec">${p ? `${p.quantidade} un.` : "novo"}</span></label>`; }).join("")}</div>
        <div class="campo"><label for="d-outros">Outros tamanhos (opcional)</label><input id="d-outros" type="text" placeholder="Ex.: 10, XGG"></div>
        <p class="sub" id="d-alerta"></p>` : '<p class="sub">Peça única (sem tamanhos).</p>'}
      <button type="button" class="limpar" id="d-excluir" style="color:var(--erro)">Excluir produto</button></div>`,
      async (f) => {
        const novo = f.querySelector("#d-nome").value.trim(), txt = f.querySelector("#d-valor").value.trim();
        const preco = txt ? centavosDe(txt) : null;
        if (!novo) throw new Error("Dê um nome para o produto.");
        if (preco !== null && (!Number.isFinite(preco) || preco < 0)) throw new Error("Informe um preço válido.");
        let adicionar = [], remover = [];
        if (comTam) {
          const marcados = [...f.querySelectorAll(".tam-op input:checked")].map((i) => i.value);
          extras(f.querySelector("#d-outros").value).forEach((t) => { if (!marcados.includes(t)) marcados.push(t); });
          adicionar = marcados.filter((t) => !atuais.includes(t));
          remover = atuais.filter((t) => !marcados.includes(t));
        }
        await rpc("editar_produto", { p_nome: nome, p_novo_nome: novo, p_preco: preco, p_adicionar: adicionar, p_remover: remover });
        await recarregar("Produto atualizado.");
      });
    const f = $("#dialogo-form");
    const alerta = () => {
      const a = f.querySelector("#d-alerta"); if (!a) return;
      const saindo = itens.filter((x) => x.quantidade > 0 && !f.querySelector(`.tam-op input[value="${CSS.escape(x.variante)}"]`).checked);
      a.innerHTML = saindo.length ? `⚠️ ${saindo.map((x) => `${esc(x.variante)} ainda tem ${x.quantidade} un.`).join(" · ")} Se tirar, ele some da lista (o histórico fica guardado).` : "";
    };
    f.querySelectorAll(".tam-op input").forEach((i) => i.addEventListener("change", alerta));
    f.querySelector("#d-excluir").onclick = () => {
      $("#dialogo").close();
      const qtd = itens.reduce((s, x) => s + x.quantidade, 0);
      dialogo(`<h2>Excluir ${esc(nome)}?</h2><p class="sub">O produto sai da lista do estoque${qtd > 0 ? ` (ainda tem ${qtd} un.)` : ""}. O histórico de vendas e brindes continua guardado.</p>`,
        async () => { await rpc("excluir_produto", { p_nome: nome }); produtoAberto = null; await recarregar(`${nome} saiu do estoque.`); });
    };
  };


  // ---------- Detalhe do produto ----------
  if (produtoAberto) {
    const p = prods.find((x) => x.id === produtoAberto);
    const mv = movs.filter((m) => m.produto_id === p.id);
    const total = resumo(mv), mes = resumo(mv.filter((m) => m.data >= mesIni));
    const TIPO = { venda: "Venda", brinde: "Brinde", ajuste: "Ajuste de contagem" };
    area.innerHTML = `<div class="est"><button class="limpar" id="es-volta">← Todos os produtos</button>
      <div class="cabeca"><div><div class="etapa-texto">Estoque</div><h1>${esc(nomeProduto(p))}</h1></div>
        <div class="acoes-item"><button class="mini" id="es-preco">Preço: ${reais(p.preco_centavos)} ✎</button><button class="mini" id="es-ajuste">Ajustar quantidade</button><button class="mini" id="es-editar">Editar produto</button></div></div>
      <div class="numeros">
        <div class="numero destaque"><div class="rot">Em estoque</div><div class="val grande">${p.quantidade}</div></div>
        <div class="numero"><div class="rot">Vendidos neste mês</div><div class="val">${mes.vendidos}</div><div class="rot">${reais(mes.valor)}</div></div>
        <div class="numero"><div class="rot">Brindes neste mês</div><div class="val">${mes.brindes}</div></div>
      </div>
      <button class="botao principal" id="es-baixa" style="width:100%;margin-bottom:16px">Dar baixa (venda ou brinde)</button>
      <div class="cartao"><h2>Conciliação do produto</h2>
        <div class="lista">
          <div class="item"><div><div class="prin">Vendidos</div><div class="sec">desde o início</div></div><div class="val">${total.vendidos} un. · ${reais(total.valor)}</div></div>
          <div class="item"><div><div class="prin">Brindes</div><div class="sec">desde o início</div></div><div class="val">${total.brindes} un.</div></div>
          <div class="item"><div><div class="prin">Total que saiu</div><div class="sec">vendas + brindes</div></div><div class="val">${total.vendidos + total.brindes} un.</div></div>
          <div class="item"><div><div class="prin">Em estoque agora</div></div><div class="val">${p.quantidade} un.</div></div>
        </div></div>
      <div class="cartao"><h2>Histórico</h2>
        <div class="lista">${mv.map((m) => `<div class="item"><div>
            <div class="prin">${TIPO[m.tipo]}${m.tipo === "brinde" ? ' <span class="chip amarelo">grátis</span>' : ""} · ${Math.abs(m.quantidade)} un.${m.tipo === "ajuste" ? (m.quantidade > 0 ? " a mais" : " a menos") : ""}</div>
            <div class="sec">${dataBR(m.data)}${m.tipo === "venda" ? ` · ${reais(m.valor_unit_centavos)} cada` : ""}${m.observacao ? " · " + esc(m.observacao) : ""}</div></div>
            <div class="val">${m.tipo === "venda" ? reais(m.valor_total_centavos) : ""}</div>
            <button class="mini" data-desfazer="${esc(m.id)}">Desfazer</button></div>`).join("") || '<div class="vazio">Nenhuma movimentação ainda.</div>'}</div></div></div>`;

    $("#es-volta").onclick = () => { produtoAberto = null; telaEstoque(); };
    $("#es-editar").onclick = () => editarProduto(p.nome);
    $("#es-baixa").onclick = () => {
      dialogo(`<div class="est"><h2>Dar baixa · ${esc(nomeProduto(p))}</h2><p class="sub">Em estoque: ${p.quantidade}</p>
        <div class="tipo-op"><label><input type="radio" name="tipo" value="venda" checked> Venda</label><label><input type="radio" name="tipo" value="brinde"> Brinde (grátis)</label></div>
        <div class="campo"><label for="d-qtd">Quantidade</label><input id="d-qtd" type="number" min="1" step="1" value="1" inputmode="numeric"></div>
        <div class="campo" id="d-valor-c"><label for="d-valor">Valor de cada um (R$)</label><input id="d-valor" type="text" inputmode="decimal" value="${paraCampo(p.preco_centavos)}">
          <small class="sec">Valor padrão: ${reais(p.preco_centavos)}. Mude aqui se teve desconto.</small></div>
        <div class="campo"><label for="d-data">Data</label><input id="d-data" type="date" value="${hoje}"></div>
        <div class="campo"><label for="d-obs">Observação (opcional)</label><input id="d-obs" type="text" placeholder="Ex.: vendido na mostra"></div>
        <p class="sub" id="d-total"></p></div>`,
        async (f) => {
          const tipo = f.querySelector("input[name=tipo]:checked").value, qtd = Number(f.querySelector("#d-qtd").value);
          const unit = centavosDe(f.querySelector("#d-valor").value);
          if (!Number.isInteger(qtd) || qtd < 1) throw new Error("Informe a quantidade (1 ou mais).");
          if (tipo === "venda" && !Number.isFinite(unit)) throw new Error("Informe um valor válido.");
          const r = await rpc("baixa_estoque", { p_produto: p.id, p_tipo: tipo, p_quantidade: qtd, p_valor_unit: tipo === "venda" ? unit : 0,
            p_data: f.querySelector("#d-data").value || hoje, p_obs: f.querySelector("#d-obs").value });
          await recarregar(tipo === "venda" ? `Venda registrada: ${qtd} un., ${reais(r.total_centavos)}. Restam ${r.quantidade}.` : `Brinde registrado: ${qtd} un. Restam ${r.quantidade}.`);
        });
      const f = $("#dialogo-form");
      const atualiza = () => {
        const tipo = f.querySelector("input[name=tipo]:checked").value, qtd = Number(f.querySelector("#d-qtd").value) || 0;
        f.querySelector("#d-valor-c").style.display = tipo === "venda" ? "" : "none";
        const unit = centavosDe(f.querySelector("#d-valor").value);
        f.querySelector("#d-total").innerHTML = tipo === "venda" && Number.isFinite(unit) ? `Total da venda: <strong>${reais(unit * qtd)}</strong>` : "Brinde: sai do estoque sem valor.";
      };
      f.querySelectorAll("input").forEach((i) => i.addEventListener("input", atualiza));
      atualiza();
    };
    $("#es-ajuste").onclick = () => dialogo(`<h2>Ajustar quantidade · ${esc(nomeProduto(p))}</h2>
      <p class="sub">Use quando contar o estoque ou quando chegar produto novo. Coloque quantos tem agora.</p>
      <div class="campo"><label for="d-qtd">Quantidade em estoque</label><input id="d-qtd" type="number" min="0" step="1" value="${p.quantidade}" inputmode="numeric"></div>
      <div class="campo"><label for="d-obs">Motivo (opcional)</label><input id="d-obs" type="text" placeholder="Ex.: contagem de dezembro, chegou pedido novo"></div>`,
      async (f) => {
        const q = Number(f.querySelector("#d-qtd").value);
        if (!Number.isInteger(q) || q < 0) throw new Error("Informe um número inteiro, de 0 para cima.");
        await rpc("ajustar_estoque", { p_produto: p.id, p_quantidade: q, p_obs: f.querySelector("#d-obs").value });
        await recarregar(`Quantidade atualizada: ${q}.`);
      });
    $("#es-preco").onclick = () => dialogo(`<h2>Preço · ${esc(nomeProduto(p))}</h2>
      <p class="sub">Valor padrão que aparece ao registrar uma venda.</p>
      <div class="campo"><label for="d-valor">Preço (R$)</label><input id="d-valor" type="text" inputmode="decimal" value="${paraCampo(p.preco_centavos)}"></div>
      ${p.variante ? `<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="d-todos" checked style="width:20px;height:20px"> Usar esse preço em todos os tamanhos de ${esc(p.nome)}</label>` : ""}`,
      async (f) => {
        const v = centavosDe(f.querySelector("#d-valor").value);
        if (!Number.isFinite(v) || v < 0) throw new Error("Informe um valor válido.");
        const alvos = f.querySelector("#d-todos")?.checked ? prods.filter((x) => x.nome === p.nome) : [p];
        await Promise.all(alvos.map((x) => rpc("editar_preco_produto", { p_produto: x.id, p_preco: v })));
        await recarregar(`Preço atualizado: ${reais(v)}.`);
      });
    area.querySelectorAll("[data-desfazer]").forEach((b) => b.onclick = () => dialogo(`<h2>Desfazer lançamento?</h2>
      <p class="sub">A quantidade volta para o estoque como estava antes desse lançamento.</p>`,
      async () => { await rpc("desfazer_movimento_estoque", { p_movimento: b.dataset.desfazer }); await recarregar("Lançamento desfeito."); }));
    return;
  }

  // ---------- Lista de produtos ----------
  const geral = resumo(movs.filter((m) => m.data >= mesIni));
  const grupos = [];
  prods.forEach((p) => { const g = grupos.find((x) => x.nome === p.nome); g ? g.itens.push(p) : grupos.push({ nome: p.nome, itens: [p] }); });
  const qtdTag = (q) => `<span class="qtd${q <= 0 ? " zero" : ""}">${q}</span>`;
  if (ordenandoEstoque) {
    const nomes = grupos.map((g) => g.nome);
    const desenhar = () => {
      area.innerHTML = `<div class="est"><div class="cabeca"><div><div class="etapa-texto">Estoque</div><h1>Mudar ordem</h1></div></div>
        <p class="sub">Use as setas para subir ou descer cada produto. Depois toque em "Salvar ordem".</p>
        <div class="prods">${nomes.map((n, i) => `<div class="ord"><span class="nome">${esc(n)}</span>
          <button class="mini" data-sobe="${i}"${i === 0 ? " disabled" : ""} aria-label="Subir ${esc(n)}">↑</button>
          <button class="mini" data-desce="${i}"${i === nomes.length - 1 ? " disabled" : ""} aria-label="Descer ${esc(n)}">↓</button></div>`).join("")}</div>
        <div class="acoes-item" style="margin-top:16px;justify-content:flex-end"><button class="botao secundario" id="or-cancela">Cancelar</button><button class="botao principal" id="or-salva">Salvar ordem</button></div></div>`;
      const trocar = (i, j) => { [nomes[i], nomes[j]] = [nomes[j], nomes[i]]; desenhar(); area.querySelector(`[data-${j < i ? "sobe" : "desce"}="${j}"]`)?.focus(); };
      area.querySelectorAll("[data-sobe]").forEach((b) => b.onclick = () => trocar(Number(b.dataset.sobe), Number(b.dataset.sobe) - 1));
      area.querySelectorAll("[data-desce]").forEach((b) => b.onclick = () => trocar(Number(b.dataset.desce), Number(b.dataset.desce) + 1));
      $("#or-cancela").onclick = () => { ordenandoEstoque = false; telaEstoque(); };
      $("#or-salva").onclick = async (e) => {
        e.target.disabled = true;
        try { await rpc("ordenar_produtos", { p_nomes: nomes }); ordenandoEstoque = false; await recarregar("Ordem salva."); }
        catch (err) { aviso(err.message, "erro"); e.target.disabled = false; }
      };
    };
    desenhar();
    return;
  }
  area.innerHTML = `<div class="est"><div class="cabeca"><div><div class="etapa-texto">Produtos do JAM</div><h1>Estoque</h1></div><div class="acoes-item"><button class="mini" id="es-ordem">↕ Mudar ordem</button><button class="mini amarelo" id="es-novo">+ Novo produto</button></div></div>
    <div class="numeros">
      <div class="numero destaque"><div class="rot">Itens em estoque</div><div class="val">${prods.reduce((s, p) => s + Math.max(0, p.quantidade), 0)}</div></div>
      <div class="numero"><div class="rot">Vendidos neste mês</div><div class="val">${geral.vendidos}</div><div class="rot">${reais(geral.valor)}</div></div>
      <div class="numero"><div class="rot">Brindes neste mês</div><div class="val">${geral.brindes}</div></div>
    </div>
    <p class="sub">Toque num produto para dar baixa (venda ou brinde), ajustar a quantidade ou mudar o preço. Para mudar nome ou tamanhos, use "Editar".</p>
    <div class="prods">${grupos.map((g) => g.itens.length > 1 || g.itens[0].variante
      ? `<div class="grupo"><div class="tit"><span>${esc(g.nome)} <button class="mini" data-editar="${esc(g.nome)}">Editar</button></span>${qtdTag(g.itens.reduce((s, p) => s + p.quantidade, 0))}</div>
          <div class="tamanhos">${g.itens.map((p) => `<button class="tam" data-prod="${esc(p.id)}"><span><span class="nome">${esc(p.variante)}</span><br><span class="sec">${reais(p.preco_centavos)}</span></span>${qtdTag(p.quantidade)}</button>`).join("")}</div></div>`
      : `<button class="prod" data-prod="${esc(g.itens[0].id)}"><span class="nome">${esc(g.nome)}</span><span class="preco">${reais(g.itens[0].preco_centavos)}</span>${qtdTag(g.itens[0].quantidade)}<span>›</span></button>`).join("")}</div></div>`;
  area.querySelectorAll("[data-prod]").forEach((b) => b.onclick = () => { produtoAberto = b.dataset.prod; telaEstoque(); window.scrollTo(0, 0); });
  area.querySelectorAll("[data-editar]").forEach((b) => b.onclick = () => editarProduto(b.dataset.editar));
  $("#es-novo").onclick = novoProduto;
  $("#es-ordem").onclick = () => { ordenandoEstoque = true; telaEstoque(); window.scrollTo(0, 0); };
}

// ---------------------------------------------------------------------
// MARKETING (admin) — fotos e logos; as fotos ficam no Google Drive ("Fotos JAM")
// ---------------------------------------------------------------------
const TEMAS_MKT = [
  { tema: "Mostras JAM", icone: "🎭", desc: "Mostras e espetáculos" },
  { tema: "Competições", icone: "🏆", desc: "Festivais e competições" },
  { tema: "Aulas", icone: "💃", desc: "Fotos das aulas" },
  { tema: "Equipe", icone: "🤝", desc: "Professores e equipe" },
  { tema: "Logos", icone: "✳️", desc: "Logos e símbolos da marca" },
];
let mktPasta = null;
const miniaturas = new Map();
const drive = async (corpo) => {
  let token = null;
  try { token = JSON.parse(sessionStorage.getItem("jam-sessao") ?? "null")?.token; } catch { token = null; }
  const multipart = corpo instanceof FormData;
  const r = await fetch(`${CONFIG.SUPABASE_URL}/functions/v1/google-drive`, {
    method: "POST",
    headers: { apikey: CONFIG.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, ...(multipart ? {} : { "Content-Type": "application/json" }) },
    body: multipart ? corpo : JSON.stringify(corpo),
  });
  if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.erro ?? "Não foi possível falar com o Google Drive."); }
  return r;
};
const driveJson = async (corpo) => (await drive(corpo)).json();

// Carrega miniaturas aos poucos (6 por vez) e guarda para não baixar de novo
const filaMini = []; let ativosMini = 0;
function carregarMini(img) {
  const chave = `${img.dataset.foto}:${img.dataset.tam}`;
  if (miniaturas.has(chave)) { img.src = miniaturas.get(chave); img.classList.add("ok"); return; }
  filaMini.push(img); proximaMini();
}
function proximaMini() {
  while (ativosMini < 6 && filaMini.length) {
    const img = filaMini.shift(); ativosMini++;
    const chave = `${img.dataset.foto}:${img.dataset.tam}`;
    drive({ acao: "miniatura", id: img.dataset.foto, tam: Number(img.dataset.tam) })
      .then((r) => r.blob()).then((b) => { const u = URL.createObjectURL(b); miniaturas.set(chave, u); img.src = u; img.classList.add("ok"); })
      .catch(() => img.classList.add("falhou"))
      .finally(() => { ativosMini--; proximaMini(); });
  }
}
// Foto grande do celular: reduz para no máximo 4000 px antes de enviar (só se passar de 12 MB)
async function prepararFoto(arq) {
  if (arq.size <= 12 * 1024 * 1024 || !/^image\/(jpeg|png|webp)/.test(arq.type)) return arq;
  const bmp = await createImageBitmap(arq);
  const esc2 = Math.min(1, 4000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * esc2); c.height = Math.round(bmp.height * esc2);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
  return new File([blob], arq.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

async function telaMarketing() {
  if (!document.getElementById("css-mkt")) document.head.insertAdjacentHTML("beforeend", `<style id="css-mkt">
.mkt .temas{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.mkt .tema{display:flex;flex-direction:column;gap:6px;align-items:flex-start;padding:18px;border:1px solid var(--borda);border-radius:16px;background:var(--branco);cursor:pointer;font:inherit;color:inherit;text-align:left;box-shadow:var(--sombra)}
.mkt .tema:hover{border-color:var(--azul)}.mkt .tema .ic{font-size:30px}.mkt .tema .nome{font-weight:800;font-size:18px}.mkt .tema .sec{font-size:13px}
.mkt .tema.pasta{flex-direction:row;align-items:center;justify-content:space-between}
.mkt .galeria{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.mkt .foto{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:var(--azul-claro);border:0;padding:0;cursor:pointer}
.mkt .foto img{width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .2s}.mkt .foto img.ok{opacity:1}
.mkt .foto.logo{background:repeating-conic-gradient(#e9eef3 0 25%,#fff 0 50%) 0 0/16px 16px}.mkt .foto.logo img{object-fit:contain;padding:10px;opacity:1}
.mkt .foto .leg{position:absolute;left:0;right:0;bottom:0;padding:6px 8px;font-size:12px;font-weight:700;background:rgba(0,0,0,.55);color:#fff;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mkt .foto .tipo{position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-size:22px;color:var(--azul-escuro)}
.mkt .conexao{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:14px;background:var(--azul-claro);margin-bottom:16px;font-size:14px}
.mkt .conexao.falta{background:var(--amarelo-claro)}
mkt .envio{font-weight:700;color:var(--azul-escuro)}
.mkt .foto .play{position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6);pointer-events:none}
.mkt .foto img.falhou+.play::before{content:"VÍDEO ";font-size:16px;font-weight:800}
.mkt .foto:has(img.falhou){background:var(--azul-escuro)}
#mkt-ver{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.92);display:flex;flex-direction:column}
#mkt-ver .topo-v{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:10px 12px;color:#fff}
#mkt-ver .topo-v .nome{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mkt-ver .palco{flex:1;display:grid;place-items:center;min-height:0;position:relative;overflow:hidden}
#mkt-ver .palco>img{position:absolute;top:0;bottom:24px;left:64px;right:64px;width:calc(100% - 128px);height:calc(100% - 24px);object-fit:contain}
@media (max-width:700px){#mkt-ver .palco>img{left:0;right:0;width:100%;bottom:64px;height:calc(100% - 64px)}#mkt-ver .nav{top:auto;bottom:8px;transform:none}}
#mkt-ver .palco div img{max-width:100%;max-height:70vh;object-fit:contain}
#mkt-ver .nav{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:50%;width:48px;height:48px;font-size:22px;cursor:pointer}
#mkt-ver .nav.ant{left:10px}#mkt-ver .nav.prox{right:10px}
</style>`);
  const params = new URLSearchParams(location.search);
  if (params.has("google")) {
    const g = params.get("google");
    history.replaceState(null, "", location.pathname + location.hash);
    setTimeout(() => aviso(g === "ok" ? "Google Drive conectado! As fotos vão para a pasta \"Fotos JAM\"." : g === "sem_permissao" ? "Faltou liberar o Drive: conecte de novo e, na tela do Google, marque a caixinha do Google Drive antes de Continuar." : "Não foi possível conectar o Google Drive. Tente de novo.", g === "ok" ? "ok" : "erro"), 50);
  }
  const [pastas, links, st] = await Promise.all([
    ler("marketing_pastas", "order=ordem,nome"),
    ler("marketing_links", "order=nome"),
    driveJson({ acao: "status" }).catch(() => ({ configurado: false, conectado: false })),
  ]);
  const recarregar = async (msg) => { await telaMarketing(); if (msg) aviso(msg); };
  const conexao = st.conectado
    ? `<div class="conexao"><span>✅ Fotos salvas no Google Drive${st.email ? ` de <strong>${esc(st.email)}</strong>` : ""}, na pasta <strong>Fotos JAM</strong>.</span><button class="mini" id="mk-desc">Desconectar</button></div>`
    : `<div class="conexao falta"><span>${st.configurado ? "Conecte a conta Google do JAM para enviar e ver as fotos." : "O Google Drive ainda está sendo configurado. Os logos já funcionam."}</span>${st.configurado ? '<button class="mini amarelo" id="mk-con">Conectar Google Drive</button>' : ""}</div>`;
  const ligarConexao = () => {
    $("#mk-con")?.addEventListener("click", async (e) => {
      e.target.disabled = true;
      try { const { url } = await driveJson({ acao: "conectar" }); location.href = url; } catch (err) { aviso(err.message, "erro"); e.target.disabled = false; }
    });
    $("#mk-desc")?.addEventListener("click", () => dialogo(`<h2>Desconectar o Google Drive?</h2><p class="sub">As fotos continuam no Drive. O painel só para de enviar e mostrar até conectar de novo.</p>`,
      async () => { await driveJson({ acao: "desconectar" }); await recarregar("Google Drive desconectado."); }));
  };

  const cartaoPasta = (f) => { const n = pastas.filter((x) => x.pai_id === f.id).length, m = links.filter((l) => l.pasta_id === f.id).length;
    return `<button class="tema pasta" data-pasta="${esc(f.id)}"><span><span class="nome">📁 ${esc(f.nome)}</span>${n || m ? `<br><span class="sec">${[n ? `${n} pasta(s)` : "", m ? `${m} arquivo(s) da marca` : ""].filter(Boolean).join(" · ")}</span>` : ""}</span><span>›</span></button>`; };
  const ligarPastas = (pai) => {
    area.querySelectorAll("[data-pasta]").forEach((b) => b.onclick = () => { mktPasta = b.dataset.pasta; telaMarketing(); window.scrollTo(0, 0); });
    $("#mk-nova")?.addEventListener("click", () => dialogo(`<h2>Nova pasta${pai ? ` em ${esc(pai.nome)}` : " no Marketing"}</h2>
      <div class="campo"><label for="d-nome">Nome da pasta</label><input id="d-nome" type="text" placeholder="Ex.: Festival de Joinville 2027"></div>
      <p class="sub">${pai ? "Ela fica dentro desta pasta, aqui e no Google Drive." : "Ela aparece junto com Mostras JAM, Competições, Aulas, Equipe e Logos."}</p>`,
      async (f) => { await rpc("criar_pasta_marketing", { p_pai: pai ? pai.id : null, p_nome: f.querySelector("#d-nome").value }); await recarregar("Pasta criada."); }));
  };

  // ---------- Dentro de uma pasta: subpastas + fotos ----------
  if (mktPasta) {
    const p = pastas.find((x) => x.id === mktPasta);
    if (!p) { mktPasta = null; return telaMarketing(); }
    const pai = pastas.find((x) => x.id === p.pai_id);
    const filhas = pastas.filter((x) => x.pai_id === p.id);
    const marca = links.filter((l) => l.pasta_id === p.id);
    const caminho = []; for (let x = pai; x; x = pastas.find((y) => y.id === x.pai_id)) caminho.unshift(x.nome);
    const icone = !p.pai_id ? (TEMAS_MKT.find((t) => t.tema === p.nome)?.icone ?? "📁") : "📁";
    const linksLogos = !p.pai_id && p.nome === "Logos" ? links.length : 0;
    area.innerHTML = `<div class="mkt"><button class="limpar" id="mk-volta">← ${esc(pai ? pai.nome : "Marketing")}</button>
      <div class="cabeca"><div><div class="etapa-texto">Marketing${caminho.length ? " · " + esc(caminho.join(" / ")) : ""}</div><h1>${icone} ${esc(p.nome)}</h1></div>
        <div class="acoes-item"><button class="mini" id="mk-ren">Renomear</button><button class="mini" id="mk-nova">+ Nova pasta</button>${st.conectado ? '<button class="mini" id="mk-trazer">Trazer pasta do Drive</button><a class="mini" id="mk-drive" target="_blank" rel="noopener" style="display:none">Abrir no Drive</a><button class="mini amarelo" id="mk-add">+ Adicionar fotos</button>' : ""}</div></div>
      ${conexao}
      ${linksLogos && st.conectado ? `<div class="conexao falta"><span>As ${linksLogos} logos ainda estão só na pasta antiga do Drive. Copie para a pasta <strong>Fotos JAM / Logos</strong> para ficar tudo junto.</span><button class="mini amarelo" id="mk-imp">Copiar logos para o Drive</button></div>` : ""}
      ${filhas.length ? `<div class="temas" style="margin-bottom:16px">${filhas.map(cartaoPasta).join("")}</div>` : ""}
      <input type="file" id="mk-arq" accept="image/*" multiple hidden>
      <p class="envio" id="mk-envio"></p>
      ${marca.length ? `<div class="cartao"><h2>Arquivos da marca (${marca.length})</h2><p class="sub">Toque para baixar. PNG serve para posts e artes; PDF e AI são para gráfica e estampa.</p>
        <div class="galeria">${marca.map((l) => { const ext = (l.nome.split(".").pop() ?? "").toLowerCase(); return `<a class="foto logo" href="https://drive.google.com/uc?export=download&id=${encodeURIComponent(l.drive_file_id)}" target="_blank" rel="noopener" title="${esc(l.nome)}">
          ${ext === "png" || ext === "jpg" ? `<img src="https://drive.google.com/thumbnail?id=${encodeURIComponent(l.drive_file_id)}&sz=w400" alt="${esc(l.nome)}" loading="lazy">` : `<span class="tipo">${esc(ext.toUpperCase())}</span>`}
          <span class="leg">${esc(l.nome)}</span></a>`; }).join("")}</div></div>` : ""}
      <div class="cartao"><h2 id="mk-tit">${marca.length ? "Outras fotos" : "Fotos"}</h2><div id="mk-gal">${st.conectado ? '<div class="vazio">Carregando fotos...</div>' : '<div class="vazio">As fotos aparecem aqui depois de conectar o Google Drive.</div>'}</div></div></div>`;
    $("#mk-volta").onclick = () => { mktPasta = p.pai_id ?? null; telaMarketing(); window.scrollTo(0, 0); };
    ligarConexao();
    ligarPastas(p);
    $("#mk-imp")?.addEventListener("click", async (e) => {
      e.target.disabled = true; e.target.textContent = "Copiando... pode levar 1 minuto";
      try { const r = await driveJson({ acao: "importar_logos" }); await recarregar(r.falhas.length ? `${r.copiados} copiada(s). Não foram: ${r.falhas.join(" · ")}` : `Pronto! ${r.copiados} logo(s) copiada(s) para Fotos JAM / Logos.`); }
      catch (err) { aviso(err.message, "erro"); e.target.disabled = false; e.target.textContent = "Copiar logos para o Drive"; }
    });
   $("#mk-trazer")?.addEventListener("click", () => dialogo(`<h2>Trazer pasta do Drive para ${esc(p.nome)}</h2>
      <div class="campo"><label for="d-link">Link da pasta no Google Drive do JAM</label><input id="d-link" type="url" placeholder="https://drive.google.com/drive/folders/..."></div>
      <p class="sub">A pasta e tudo que tem dentro (fotos, vídeos e subpastas) <strong>mudam de lugar</strong> para cá. Não cria cópia e não ocupa espaço a mais. Pode levar 1 minuto.</p>`,
      async (f) => { const r = await driveJson({ acao: "importar_pasta_drive", pasta_id: p.id, origem: f.querySelector("#d-link").value.trim() }); await recarregar(`Pronto! ${r.arquivos} arquivo(s) e ${r.pastas} pasta(s) vieram de "${r.origem}".`); }));
    $("#mk-ren")?.addEventListener("click", () => dialogo(`<h2>Renomear pasta</h2><div class="campo"><label for="d-nome">Nome</label><input id="d-nome" type="text" value="${esc(p.nome)}"></div>${!p.pai_id ? '<p class="sub">O nome muda aqui e no Google Drive.</p>' : ""}`,
      async (f) => { await rpc("renomear_pasta_marketing", { p_pasta: p.id, p_nome: f.querySelector("#d-nome").value }); if (st.conectado) await driveJson({ acao: "renomear_pasta", pasta_id: p.id }).catch(() => {}); await recarregar("Pasta renomeada."); }));
    if (!st.conectado) return;
    let fotos = [];
    const montar = () => {
      $("#mk-tit").textContent = `${marca.length ? "Outras fotos" : "Fotos"} (${fotos.length})`;
      $("#mk-gal").innerHTML = fotos.length ? `<div class="galeria">${fotos.map((f, i) => /^video\//.test(f.mimeType ?? "")
          ? `<button class="foto" data-i="${i}" aria-label="${esc(f.name)}"><img data-foto="${esc(f.id)}" data-tam="400" alt=""><span class="play">▶</span></button>`
          : /^image\//.test(f.mimeType ?? "image/")
          ? `<button class="foto${p.tema === "Logos" ? " logo" : ""}" data-i="${i}" aria-label="${esc(f.name)}"><img data-foto="${esc(f.id)}" data-tam="400" alt=""></button>`
          : `<button class="foto logo" data-i="${i}" aria-label="${esc(f.name)}"><span class="tipo">${esc((f.name.split(".").pop() ?? "").toUpperCase())}</span><span class="leg">${esc(f.name)}</span></button>`).join("")}</div>`
        : `<div class="vazio">${filhas.length ? "Nenhuma foto solta aqui. As fotos estão nas pastas acima, ou toque em \"+ Adicionar fotos\"." : "Nenhuma foto ainda. Toque em \"+ Adicionar fotos\"."}</div>`;
      $("#mk-gal").querySelectorAll("img[data-foto]").forEach(carregarMini);
      $("#mk-gal").querySelectorAll("[data-i]").forEach((b) => b.onclick = () => verFoto(Number(b.dataset.i)));
    };
    const verFoto = (i) => {
      document.getElementById("mkt-ver")?.remove();
      const f = fotos[i];
      const v = document.createElement("div"); v.id = "mkt-ver";
      v.innerHTML = `<div class="topo-v"><span class="nome">${esc(f.name)} · ${i + 1} de ${fotos.length}</span>
        <span class="acoes-item">${/^video\//.test(f.mimeType ?? "") ? "" : '<button class="mini" id="v-baixar">Baixar</button>'}<button class="mini" id="v-apagar">Apagar</button><button class="mini amarelo" id="v-fechar">Fechar ✕</button></span></div>
        <div class="palco">${/^video\//.test(f.mimeType ?? "") ? `<div style="text-align:center"><img data-foto="${esc(f.id)}" data-tam="1600" alt="${esc(f.name)}" style="max-height:70vh"><br><a class="mini amarelo" href="${esc(f.webViewLink ?? "#")}" target="_blank" rel="noopener" style="margin-top:12px;display:inline-block">▶ Assistir no Drive</a></div>` : /^image\//.test(f.mimeType ?? "image/") ? `<img data-foto="${esc(f.id)}" data-tam="1600" alt="${esc(f.name)}">` : `<p style="color:#fff;font-size:18px;text-align:center">Arquivo ${esc((f.name.split(".").pop() ?? "").toUpperCase())}<br><small>Toque em Baixar para abrir no computador.</small></p>`}
        ${i > 0 ? '<button class="nav ant" aria-label="Anterior">‹</button>' : ""}${i < fotos.length - 1 ? '<button class="nav prox" aria-label="Próxima">›</button>' : ""}</div>`;
      document.body.append(v);
      if (v.querySelector("img")) carregarMini(v.querySelector("img"));
      const fechar = () => { v.remove(); document.removeEventListener("keydown", tecla); };
      const tecla = (e) => { if (e.key === "Escape") fechar(); if (e.key === "ArrowLeft" && i > 0) { fechar(); verFoto(i - 1); } if (e.key === "ArrowRight" && i < fotos.length - 1) { fechar(); verFoto(i + 1); } };
      document.addEventListener("keydown", tecla);
      v.querySelector("#v-fechar").onclick = fechar;
      v.querySelector(".ant")?.addEventListener("click", () => { fechar(); verFoto(i - 1); });
      v.querySelector(".prox")?.addEventListener("click", () => { fechar(); verFoto(i + 1); });
      if (v.querySelector("#v-baixar")) v.querySelector("#v-baixar").onclick = async (e) => {
        e.target.disabled = true;
        try { const r = await drive({ acao: "baixar", id: f.id }); const u = URL.createObjectURL(await r.blob()); const a = document.createElement("a"); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
        catch (err) { aviso(err.message, "erro"); } finally { e.target.disabled = false; }
      };
      v.querySelector("#v-apagar").onclick = () => { fechar(); dialogo(`<h2>Apagar esta foto?</h2><p class="sub">Ela vai para a lixeira do Google Drive, onde fica por 30 dias antes de sumir de vez.</p>`,
        async () => { await driveJson({ acao: "apagar", id: f.id }); fotos.splice(i, 1); montar(); aviso("Foto apagada."); }); };
    };
    $("#mk-add").onclick = () => $("#mk-arq").click();
    $("#mk-arq").onchange = async (e) => {
      const arqs = [...e.target.files]; e.target.value = "";
      if (!arqs.length) return;
      $("#mk-add").disabled = true;
      let ok = 0; const falhas = [];
      for (const [n, a] of arqs.entries()) {
        $("#mk-envio").textContent = `Enviando ${n + 1} de ${arqs.length}... não feche esta tela.`;
        try { const fd = new FormData(); fd.append("pasta_id", p.id); fd.append("arquivo", await prepararFoto(a)); await drive(fd); ok++; }
        catch (err) { falhas.push(`${a.name}: ${err.message}`); }
      }
      $("#mk-envio").textContent = "";
      $("#mk-add").disabled = false;
      await carregar();
      if (falhas.length) aviso(`${ok} enviada(s). Não foram: ${falhas.join(" · ")}`, "erro"); else aviso(`${ok} foto(s) enviada(s) para o Drive.`);
    };
    const carregar = async () => {
      try { const r = await driveJson({ acao: "listar", pasta_id: p.id }); fotos = r.fotos; const l = $("#mk-drive"); if (l) { l.href = r.link_pasta; l.style.display = ""; } montar(); }
      catch (err) { $("#mk-gal").innerHTML = `<div class="vazio">${esc(err.message)}</div>`; }
    };
    await carregar();
    return;
  }

  // ---------- Marketing (pastas principais) ----------
  const raizes = pastas.filter((x) => !x.pai_id);
  area.innerHTML = `<div class="mkt"><div class="cabeca"><div><div class="etapa-texto">Administrativo</div><h1>Marketing</h1></div>
      <button class="mini amarelo" id="mk-nova">+ Nova pasta</button></div>
    ${conexao}
    <div class="temas">${raizes.map((r) => { const t = TEMAS_MKT.find((x) => x.tema === r.nome); const qtd = pastas.filter((x) => x.pai_id === r.id).length;
      return `<button class="tema" data-pasta="${esc(r.id)}"><span class="ic">${t?.icone ?? "📁"}</span><span class="nome">${esc(r.nome)}</span><span class="sec">${qtd ? `${qtd} pasta(s)` : esc(t?.desc ?? "Pasta")}</span></button>`; }).join("")}</div></div>`;
  ligarConexao();
  ligarPastas(null);
}

const TELAS = { marketing: ["Marketing", telaMarketing], estoque: ["Estoque", telaEstoque], inicio: ["Início", telaInicio], cobrancas: ["Cobranças", telaCobrancas], conciliacao: ["Conciliação", telaConciliacao], alunos: ["Alunos", telaAlunos], turmas: ["Turmas", telaTurmas], chamada: ["Chamada", telaChamada], horaaula: ["Hora aula", telaHoraAula], agenda: ["Agenda", telaAgenda] };
const gruposAbertos = new Set();
const permitidas = () => usuario()?.papel === "admin" ? ["inicio", "estoque", "marketing", "alunos", "turmas", "conciliacao", "cobrancas", "chamada", "horaaula", "agenda"] : ["chamada", "horaaula", "agenda"];

async function abrir() {
  botaoTema();
  const telas = permitidas();
  const atual = telas.includes(location.hash.slice(1)) ? location.hash.slice(1) : telas[0];
  const admin = usuario().papel === "admin";
  const celular = matchMedia("(max-width: 760px)").matches;
  if (celular) gruposAbertos.clear();
  const link = (t, sub) => `<a href="#${t}" class="${t === atual ? "ativo" : ""}${sub ? " subitem" : ""}">${ICONES[t]}<span>${TELAS[t][0]}</span></a>`;
  const GRUPOS = {
    administrativo: ["Administrativo", ["alunos", "turmas", "marketing", "estoque"]],
    financeiro: ["Financeiro", ["conciliacao", "cobrancas"]],
    professores: [admin ? "Professores" : "Minhas aulas", ["chamada", "horaaula"]],
  };
  const ordem = admin ? ["inicio", "g:administrativo", "g:financeiro", "g:professores", "agenda"] : ["g:professores", "agenda"];
  const grupo = (g) => {
    const [nome, itens] = GRUPOS[g], vis = itens.filter((t) => telas.includes(t));
    if (!vis.length) return "";
    const aberto = gruposAbertos.has(g) || (!celular && vis.includes(atual));
    return `<a href="#" class="grupo${aberto ? " aberto" : ""}${vis.includes(atual) ? " tem-ativo" : ""}" data-grupo="${g}">${ICONES[g]}<span>${nome}</span><span class="seta">${aberto ? "▴" : "▾"}</span></a>
      <div class="sub${aberto ? "" : " oculto"}" data-sub="${g}">${vis.map((t) => link(t, true)).join("")}</div>`;
  };
  $("#menu").innerHTML = ordem.map((o) => o.startsWith("g:") ? grupo(o.slice(2)) : telas.includes(o) ? link(o) : "").join("")
    + `<div class="quem">${esc(usuario().nome)}<br><button id="b-sair">Sair</button></div>`;
  document.querySelectorAll("#menu [data-grupo]").forEach((a) => a.onclick = (e) => {
    e.preventDefault();
    const g = a.dataset.grupo, aberto = !document.querySelector(`#menu [data-sub="${g}"]`).classList.toggle("oculto");
    if (celular && aberto) document.querySelectorAll("#menu [data-sub]").forEach((s) => { if (s.dataset.sub !== g) { s.classList.add("oculto"); gruposAbertos.delete(s.dataset.sub); document.querySelector(`#menu [data-grupo="${s.dataset.sub}"]`)?.classList.remove("aberto"); } });
    aberto ? gruposAbertos.add(g) : gruposAbertos.delete(g);
    a.classList.toggle("aberto", aberto); a.querySelector(".seta").textContent = aberto ? "▴" : "▾";
  });
  $("#b-sair").onclick = () => { sair(); location.hash = ""; iniciar(); };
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
