import { CONFIG, DEMO } from "./api.js";
const demoPainel = DEMO ? (await import("./painel-demo.js")).demoPainel : null;

const CHAVE = "jam-sessao";
const guardar = (s) => { try { sessionStorage.setItem(CHAVE, JSON.stringify(s)); } catch {  } };
let sessao = null;
try { sessao = JSON.parse(sessionStorage.getItem(CHAVE) ?? "null"); } catch { sessao = null; }

export const usuario = () => sessao?.perfil ?? null;

async function http(caminho, { metodo = "GET", corpo, prefer } = {}) {
  const r = await fetch(`${CONFIG.SUPABASE_URL}${caminho}`, {
    method: metodo,
    headers: {
      apikey: CONFIG.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${sessao?.token ?? CONFIG.SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (r.status === 401) { sair(); throw new Error("Sua sessão expirou. Entre de novo."); }
  const dados = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw new Error(dados?.message ?? dados?.erro ?? dados?.error_description ?? "Algo deu errado. Tente de novo.");
  return dados;
}

export async function entrar(email, senha) {
  if (DEMO) { sessao = { token: "demo", perfil: demoPainel.perfil(email) }; guardar(sessao); return sessao.perfil; }
  const t = await http("/auth/v1/token?grant_type=password", { metodo: "POST", corpo: { email, password: senha } })
    .catch(() => { throw new Error("E-mail ou senha incorretos. Se ainda não criou sua senha, toque em \"Esqueci minha senha\"."); });
  sessao = { token: t.access_token };
  const [perfil] = await http(`/rest/v1/perfis?id=eq.${t.user.id}&select=id,nome,email,papel,ativo`);
  if (!perfil?.ativo) { sair(); throw new Error("Seu acesso ainda não foi liberado. Fale com a Raquel ou o Gabriel."); }
  sessao.perfil = perfil; guardar(sessao);
  return perfil;
}

export function lerLinkDoEmail() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get("error") || h.get("error_description")) {
    history.replaceState(null, "", location.pathname);
    const msg = "Este link já foi usado ou expirou. Digite seu e-mail abaixo e toque em \"Esqueci minha senha\" para receber um link novo.";
    setTimeout(() => { const e = document.querySelector("#erro-login"); if (e) { e.textContent = msg; e.className = "aviso erro"; } }, 0);
    return null;
  }
  if (!h.get("access_token")) return null;
  sessao = { token: h.get("access_token") };
  history.replaceState(null, "", location.pathname);
  return h.get("type") === "invite" ? "invite" : "recovery";
}

export async function definirSenha(senha) {
  if (DEMO) return;
  await http("/auth/v1/user", { metodo: "PUT", corpo: { password: senha } });
  const u = await http("/auth/v1/user");
  const [perfil] = await http(`/rest/v1/perfis?id=eq.${u.id}&select=id,nome,email,papel,ativo`);
  if (!perfil?.ativo) throw new Error("Seu acesso ainda não foi liberado. Fale com a Raquel ou o Gabriel.");
  sessao.perfil = perfil; guardar(sessao);
}

export async function esqueciSenha(email) {
  if (DEMO) return;
  await http("/auth/v1/recover", { metodo: "POST", corpo: { email, redirect_to: `${location.origin}/` } });
}

export const inserir = (tabela, valores) =>
  DEMO ? demoPainel.inserir(tabela, valores)
       : http(`/rest/v1/${tabela}`, { metodo: "POST", corpo: valores, prefer: "return=minimal" });

export function sair() { sessao = null; try { sessionStorage.removeItem(CHAVE); } catch {  } }

export const ler = (tabela, filtro = "") =>
  DEMO ? demoPainel.ler(tabela, filtro) : http(`/rest/v1/${tabela}?${filtro.includes("select=") ? "" : "select=*&"}${filtro}`);

export const rpc = (nome, args = {}) =>
  DEMO ? demoPainel.rpc(nome, args) : http(`/rest/v1/rpc/${nome}`, { metodo: "POST", corpo: args });

export const funcao = (nome, corpo) =>
  DEMO ? demoPainel.funcao(nome, corpo) : http(`/functions/v1/${nome}`, { metodo: "POST", corpo });

export const alterar = (tabela, filtro, valores) =>
  DEMO ? demoPainel.alterar(tabela, filtro, valores)
       : http(`/rest/v1/${tabela}?${filtro}`, { metodo: "PATCH", corpo: valores, prefer: "return=minimal" });
