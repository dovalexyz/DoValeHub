// ===== Painel admin do Hub do DoVale (página separada) =====
// Com o Supabase configurado no config.js: login de verdade, mural
// compartilhado e textos/posições salvos no banco pra todo visitante.
// Sem as chaves: modo local de teste, tudo salvo só neste navegador.
(function painelAdmin() {
  const cfg = window.HUB_CONFIG || {};
  const configurado = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  let sb = null;
  if (configurado && window.supabase && window.supabase.createClient) {
    try { sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY); } catch (e) { sb = null; }
  }
  let modo = null; // "banco" | "local"
  const $ = (id) => document.getElementById(id);
  const escapar = (t) => { const d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; };

  if (!configurado) $("avisoConfig").hidden = false;

  // ---------- Entrada / saída ----------
  function entrar(m) {
    modo = m;
    $("telaLogin").hidden = true;
    $("telaPainel").hidden = false;
    $("seloModo").textContent = modo === "banco" ? "🟢 banco ligado" : "🧪 modo local";
    const frame = $("frameSite");
    if (!frame.src) frame.src = "index.html";
    carregarMural();
  }
  async function sair() {
    if (sb && modo === "banco") { try { await sb.auth.signOut(); } catch (e) {} }
    modo = null;
    $("telaPainel").hidden = true;
    $("telaLogin").hidden = false;
  }
  $("btnSair").addEventListener("click", sair);
  $("btnLocal").addEventListener("click", () => entrar("local"));

  $("formLogin").addEventListener("submit", async (e) => {
    e.preventDefault();
    const aviso = $("loginAviso");
    if (!sb) {
      aviso.textContent = "Supabase ainda não configurado. Segue o LEIA-ME-SUPABASE.txt ou usa o modo local por enquanto.";
      return;
    }
    aviso.textContent = "Entrando...";
    const { error } = await sb.auth.signInWithPassword({
      email: $("loginEmail").value.trim(),
      password: $("loginSenha").value,
    });
    if (error) { aviso.textContent = "Não entrou: confere e-mail e senha do usuário admin criado no Supabase."; return; }
    aviso.textContent = "";
    entrar("banco");
  });

  // se já tiver sessão válida, entra direto
  if (sb) {
    sb.auth.getSession().then(({ data }) => {
      if (data && data.session) entrar("banco");
    }).catch(() => {});
  }

  // ---------- Abas ----------
  document.querySelectorAll(".aba").forEach((aba) => {
    aba.addEventListener("click", () => {
      document.querySelectorAll(".aba").forEach((a) => a.classList.remove("ativa"));
      aba.classList.add("ativa");
      $("aba-editor").hidden = aba.dataset.aba !== "editor";
      $("aba-mural").hidden = aba.dataset.aba !== "mural";
      if (aba.dataset.aba === "mural") carregarMural();
    });
  });

  // ---------- Editor visual (iframe do site) ----------
  function editor() {
    const frame = $("frameSite");
    try { return frame.contentWindow.HubAdminEditor || null; } catch (e) { return null; }
  }
  function avisoEditor(t) { $("editorAviso").textContent = t; }

  async function salvarNoBanco(chave, valor, rotulo) {
    if (modo !== "banco" || !sb) {
      avisoEditor(rotulo + " salvos neste navegador (modo local). 💾");
      return;
    }
    const { error } = await sb.from("site_config")
      .upsert({ chave: chave, valor: valor, updated_at: new Date().toISOString() }, { onConflict: "chave" });
    avisoEditor(error
      ? "Ih, não salvou no banco. Confere se você tá logado e tenta de novo. 😅"
      : rotulo + " salvos no banco! Já valem pra todo visitante. 💾");
  }

  function ligarGanchos() {
    const ed = editor();
    if (!ed) return;
    ed.definirGanchos({
      salvarTextos: (textos) => salvarNoBanco("textos", textos, "Textos"),
      salvarPosicoes: (posicoes) => salvarNoBanco("posicoes", posicoes, "Posições"),
    });
  }
  $("frameSite").addEventListener("load", ligarGanchos);

  $("btnEditar").addEventListener("click", () => {
    const ed = editor();
    if (!ed) { avisoEditor("O site ainda tá carregando, espera um segundo."); return; }
    ligarGanchos();
    ed.ligarEdicao();
    avisoEditor("Clica num texto lá dentro e escreve. Salva na barra que aparece no site.");
  });
  $("btnMover").addEventListener("click", () => {
    const ed = editor();
    if (!ed) { avisoEditor("O site ainda tá carregando, espera um segundo."); return; }
    ligarGanchos();
    ed.ligarMover();
    avisoEditor("Arrasta cards e elementos lá dentro. Salva na barra que aparece no site.");
  });
  $("btnRestaurarTextos").addEventListener("click", async () => {
    if (!confirm("Voltar TODOS os textos pro original?")) return;
    try {
      localStorage.removeItem("dovale-textos-editados-v3");
      localStorage.removeItem("dovale-textos-editados-v2");
    } catch (e) {}
    await salvarNoBanco("textos", {}, "Textos originais restaurados");
    recarregarSite();
  });
  function recarregarSite() {
    const frame = $("frameSite");
    frame.src = "index.html";
  }
  $("btnRecarregar").addEventListener("click", recarregarSite);

  // ---------- Moderação do mural ----------
  const CHAVE_MURAL = "dovale-mural";
  const sementes = [
    { nome: "Mahoraga 🌀", msg: "Primeiro recado do mural: eu me adaptei a esse site inteiro. Quem pode, pode.", data: "20/12/2026" },
    { nome: "Luizão", msg: "Funciona não. Pode voltar a dormir.", data: "20/12/2026" },
  ];
  function muralLocal() {
    try {
      const bruto = localStorage.getItem(CHAVE_MURAL);
      if (bruto) return JSON.parse(bruto);
    } catch (e) {}
    return sementes.slice();
  }
  function desenharMural(lista) {
    const caixa = $("muralLista");
    if (!lista.length) {
      caixa.innerHTML = '<p class="mural-vazio">Nenhum recado no mural por enquanto.</p>';
      return;
    }
    caixa.innerHTML = lista.map((r, i) =>
      '<div class="mural-item"><button class="mural-apagar" data-i="' + i + '" title="Apagar este recado">✕</button>' +
      "<strong>" + escapar(r.nome) + "</strong><p>" + escapar(r.msg) + "</p><small>" + escapar(r.data || "") + "</small></div>"
    ).join("");
    caixa.querySelectorAll(".mural-apagar").forEach((b) => {
      b.addEventListener("click", () => apagarRecado(lista[+b.dataset.i], +b.dataset.i));
    });
  }
  async function carregarMural() {
    if (modo === "banco" && sb) {
      const { data, error } = await sb.from("mural")
        .select("id, nome, recado, created_at")
        .order("created_at", { ascending: false }).limit(200);
      if (error) { $("muralAviso").textContent = "Não consegui ler o mural do banco."; return; }
      desenharMural(data.map((r) => ({
        id: r.id, nome: r.nome, msg: r.recado,
        data: new Date(r.created_at).toLocaleString("pt-BR"),
      })));
    } else {
      desenharMural(muralLocal());
    }
  }
  async function apagarRecado(recado, indice) {
    if (!confirm("Apagar o recado de " + recado.nome + "?")) return;
    if (modo === "banco" && sb) {
      const { error } = await sb.from("mural").delete().eq("id", recado.id);
      $("muralAviso").textContent = error ? "Não apagou. Confere o login." : "Recado apagado do mural. 🗑️";
    } else {
      const lista = muralLocal();
      lista.splice(indice, 1);
      try { localStorage.setItem(CHAVE_MURAL, JSON.stringify(lista)); } catch (e) {}
      $("muralAviso").textContent = "Recado apagado (modo local). 🗑️";
    }
    carregarMural();
  }
  $("btnAtualizarMural").addEventListener("click", carregarMural);
  $("btnLimparMural").addEventListener("click", async () => {
    if (!confirm("Apagar TODOS os recados do mural? Não tem volta.")) return;
    if (modo === "banco" && sb) {
      const { error } = await sb.from("mural").delete().not("id", "is", null);
      $("muralAviso").textContent = error ? "Não limpou. Confere o login." : "Mural limpo. 🧹";
    } else {
      try { localStorage.removeItem(CHAVE_MURAL); } catch (e) {}
      $("muralAviso").textContent = "Mural local limpo, voltaram os recados de estreia. 🧹";
    }
    carregarMural();
  });
})();
