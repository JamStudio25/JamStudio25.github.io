export const CONFIG = {
  SUPABASE_URL: "https://zicqnzeoxabpjgykhbot.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InppY3FuemVveGFicGpneWtoYm90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MDY2ODEsImV4cCI6MjExMTk4MjY4MX0.cvshp-uEOVQi0STcbXD6gNhnIZz_LmbeqRRaAR2Xd2M",
};

export const DEMO = !CONFIG.SUPABASE_URL.startsWith("https://");

async function chamar(funcao, { metodo = "GET", corpo, params } = {}) {
  const url = new URL(`${CONFIG.SUPABASE_URL}/functions/v1/${funcao}`);
  Object.entries(params ?? {}).forEach(([k, v]) => url.searchParams.set(k, v));
  const r = await fetch(url, {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      apikey: CONFIG.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(dados.erro ?? "Não foi possível falar com o sistema. Tente de novo.");
  return dados;
}

const demo = {};

export const api = {
  turmas: () => DEMO ? demo.turmas() : chamar("inscricao-publica"),
  inscrever: (dados) => DEMO ? demo.inscrever(dados) : chamar("inscricao-publica", { metodo: "POST", corpo: dados }),
  contrato: (token) => DEMO ? demo.contrato(token) : chamar("contrato", { params: { token } }),
  assinar: (dados) => DEMO ? demo.assinar(dados) : chamar("contrato", { metodo: "POST", corpo: dados }),
};

export const PRECOS = { 1: 12500, 2: 22000, 3: 31500, 4: 40000, 5: 47500, 6: 55000 };
export const reais = (c) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const digitos = (s) => (s ?? "").replace(/\D/g, "");

export function cpfValido(cpf) {
  const d = digitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (const t of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(d[i]) * (t + 1 - i);
    const dv = ((soma * 10) % 11) % 10;
    if (dv !== Number(d[t])) return false;
  }
  return true;
}

export function idade(dataISO) {
  if (!dataISO) return null;
  const n = new Date(dataISO + "T12:00:00"), h = new Date();
  let i = h.getFullYear() - n.getFullYear();
  if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) i--;
  return i;
}

export function mascarar(input, tipo) {
  input.addEventListener("input", () => {
    const d = digitos(input.value);
    if (tipo === "cpf") {
      input.value = d.slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    } else if (tipo === "telefone") {
      const x = d.slice(0, 11);
      input.value = x.length > 10
        ? x.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3")
        : x.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
    }
  });
}
