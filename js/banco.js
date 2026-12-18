/* ===== Banco: acesso ao Supabase (login, empresas, notas, produtos, acessos) =====
   A chave abaixo é a chave pública do projeto: ela pode ficar no site, porque
   quem protege os dados são as regras de acesso (RLS) do banco. */
var Banco = (function () {
  'use strict';
  var URL_SB = 'https://ekhtiductqttqgpyetlk.supabase.co';
  var CHAVE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVraHRpZHVjdHF0dHFncHlldGxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE0NzY5MTksImV4cCI6MjEwNzA1MjkxOX0.tiTZqNOGEv8jZGo7hjbvGswe_wEzG4Cx6skp3SVSFEk';
  var sb = window.supabase.createClient(URL_SB, CHAVE, { auth: { persistSession: true, storageKey: 'portal-fiscal-auth' } });

  function ok(r) { if (r.error) throw r.error; return r.data; }
  function urlSite() { return location.origin + location.pathname; }

  /* ---------- login ---------- */
  async function sessao() { return ok(await sb.auth.getSession()).session; }
  async function entrar(email, senha) { return ok(await sb.auth.signInWithPassword({ email: email, password: senha })); }
  async function criarConta(email, senha) { return ok(await sb.auth.signUp({ email: email, password: senha, options: { emailRedirectTo: urlSite() } })); }
  async function sair() { await sb.auth.signOut(); }
  async function esqueciSenha(email) { return ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: urlSite() })); }
  async function novaSenha(senha) { return ok(await sb.auth.updateUser({ password: senha })); }
  function aoMudarSessao(fn) { sb.auth.onAuthStateChange(fn); }
  async function perfil() {
    var s = await sessao(); if (!s) return null;
    var p = ok(await sb.from('perfis').select('papel,email').eq('user_id', s.user.id).maybeSingle());
    return { id: s.user.id, email: s.user.email, papel: (p && p.papel) || 'cliente' };
  }

  /* ---------- empresas ---------- */
  async function empresas() { return ok(await sb.from('empresas').select('*').order('razao_social')); }
  async function contarNotas(cnpj) {
    var t = await sb.from('notas').select('chave', { count: 'exact', head: true }).eq('empresa_cnpj', cnpj);
    var p = await sb.from('notas').select('chave', { count: 'exact', head: true }).eq('empresa_cnpj', cnpj).eq('publicada', false);
    return { total: t.count || 0, pendentes: p.count || 0 };
  }
  async function garantirEmpresa(cnpj, nome) {
    var e = ok(await sb.from('empresas').select('*').eq('cnpj', cnpj).maybeSingle());
    if (e) return e;
    return ok(await sb.from('empresas').insert({ cnpj: cnpj, razao_social: nome || '', ncm_monofasico: [], ncm_st: [] }).select().single());
  }
  async function salvarEmpresa(cnpj, campos) { return ok(await sb.from('empresas').update(campos).eq('cnpj', cnpj).select().single()); }
  async function apagarEmpresa(cnpj) { return ok(await sb.from('empresas').delete().eq('cnpj', cnpj)); }

  /* ---------- dados de uma empresa ---------- */
  async function todos(consulta) {
    var out = [], de = 0, PAG = 1000;
    for (;;) {
      var r = ok(await consulta().range(de, de + PAG - 1));
      out = out.concat(r); if (r.length < PAG) break; de += PAG;
    }
    return out;
  }
  async function carregar(cnpj, comHistorico) {
    var r = await Promise.all([
      todos(function () { return sb.from('notas').select('chave,publicada,dados').eq('empresa_cnpj', cnpj).order('chave'); }),
      todos(function () { return sb.from('cancelamentos').select('chave').eq('empresa_cnpj', cnpj).order('chave'); }),
      todos(function () { return sb.from('produtos').select('chave_produto,ncm,descricao,classe,atualizado_em').eq('empresa_cnpj', cnpj).order('chave_produto'); }),
      todos(function () { return sb.from('ncm_regras').select('ncm_prefixo,classe,atualizado_em').eq('empresa_cnpj', cnpj).order('ncm_prefixo'); }),
      comHistorico ? ok(await sb.from('classificacao_historico').select('*').eq('empresa_cnpj', cnpj).order('alterado_em', { ascending: false }).limit(300)) : [],
      todos(function () { return sb.from('acompanhamento').select('chave,status,texto,atualizado_em').eq('empresa_cnpj', cnpj).order('chave'); }),
      todos(function () { return sb.from('difal_destinatarios').select('documento,tipo,pelo_cliente').eq('empresa_cnpj', cnpj).order('documento'); }).catch(function () { return []; })
    ]);
    return { notas: r[0], canc: r[1], produtos: r[2], ncm: r[3], hist: r[4], acomp: r[5], difal: r[6] };
  }
  // pub: mapa chave -> publicada; reimportar o mesmo documento não tira do ar o que já foi publicado
  async function salvarNotas(cnpj, notas, aoProgresso, pub) {
    var LOTE = 250; pub = pub || {};
    for (var i = 0; i < notas.length; i += LOTE) {
      var linhas = notas.slice(i, i + LOTE).map(function (n) {
        return { chave: n.ch, empresa_cnpj: cnpj, data_emissao: n.dt, modelo: n.mod || '55', publicada: !!pub[n.ch], dados: n };
      });
      ok(await sb.from('notas').upsert(linhas, { onConflict: 'chave' }));
      if (aoProgresso) aoProgresso(Math.min(i + LOTE, notas.length), notas.length);
    }
  }
  async function salvarCancelamentos(cnpj, chaves) {
    if (!chaves.length) return;
    ok(await sb.from('cancelamentos').upsert(chaves.map(function (c) { return { chave: c, empresa_cnpj: cnpj }; }), { onConflict: 'chave' }));
  }
  async function salvarDifalTipo(cnpj, doc, tipo) { return ok(await sb.from('difal_destinatarios').upsert({ empresa_cnpj: cnpj, documento: doc, tipo: tipo }, { onConflict: 'empresa_cnpj,documento' })); }
  async function publicar(cnpj) { return ok(await sb.rpc('publicar_empresa', { p_cnpj: cnpj })); }
  async function excluirPeriodo(cnpj, ini, fim) { return ok(await sb.rpc('excluir_periodo', { p_cnpj: cnpj, p_ini: ini, p_fim: fim })); }

  /* ---------- classificação de produtos ---------- */
  async function classificarProduto(cnpj, chave, ncm, descricao, classe) {
    return ok(await sb.from('produtos').upsert({ empresa_cnpj: cnpj, chave_produto: chave, ncm: ncm || '', descricao: descricao || '', classe: classe }, { onConflict: 'empresa_cnpj,chave_produto' }));
  }
  async function removerProduto(cnpj, chave) { return ok(await sb.from('produtos').delete().eq('empresa_cnpj', cnpj).eq('chave_produto', chave)); }
  async function classificarNcm(cnpj, ncm, classe) {
    ok(await sb.from('ncm_regras').upsert({ empresa_cnpj: cnpj, ncm_prefixo: ncm, classe: classe }, { onConflict: 'empresa_cnpj,ncm_prefixo' }));
    ok(await sb.from('produtos').delete().eq('empresa_cnpj', cnpj).eq('ncm', ncm));
  }
  async function removerNcm(cnpj, ncm) { return ok(await sb.from('ncm_regras').delete().eq('empresa_cnpj', cnpj).eq('ncm_prefixo', ncm)); }

  /* ---------- acessos dos clientes ---------- */
  async function acessos(cnpj) { return ok(await sb.rpc('clientes_da_empresa', { p_cnpj: cnpj })); }
  // a conta é criada no servidor (função criar-acesso), que confere se quem pede é do escritório
  // nova senha para um cliente que esqueceu a dele (só o escritório; a função confere)
  async function senhaCliente(email, senha) {
    var r = await sb.functions.invoke('criar-acesso', { body: { acao: 'senha', email: email, senha: senha } });
    if (r.error) {
      var msg = r.error.message;
      try { var j = await r.error.context.json(); if (j && j.erro) msg = j.erro; } catch (e) {}
      throw new Error(msg);
    }
    return r.data;
  }
  async function criarAcesso(cnpj, email, senha) {
    var r = await sb.functions.invoke('criar-acesso', { body: { email: email, senha: senha, cnpj: cnpj } });
    if (r.error) {
      var msg = r.error.message;
      try { var j = await r.error.context.json(); if (j && j.erro) msg = j.erro; } catch (e) {}
      throw new Error(msg);
    }
    return r.data;
  }
  /* ---------- formação de preço (margens por empresa) ---------- */
  async function precos(cnpj) { return ok(await sb.from('precos_config').select('config,atualizado_em').eq('empresa_cnpj', cnpj).maybeSingle()); }
  async function xmlsPagina(cnpj, de, qtd) { return ok(await sb.from('notas_xml').select('chave,xml_gz').eq('empresa_cnpj', cnpj).order('chave').range(de, de + qtd - 1)); }
  async function salvarPrecos(cnpj, config) { return ok(await sb.from('precos_config').upsert({ empresa_cnpj: cnpj, config: config }, { onConflict: 'empresa_cnpj' })); }
  /* ---------- XML original ---------- */
  async function salvarXmls(cnpj, itens, aoProgresso) {
    var LOTE = 150;
    for (var i = 0; i < itens.length; i += LOTE) {
      ok(await sb.from('notas_xml').upsert(itens.slice(i, i + LOTE).map(function (x) { return { chave: x.chave, empresa_cnpj: cnpj, xml_gz: x.gz }; }), { onConflict: 'chave' }));
      if (aoProgresso) aoProgresso(Math.min(i + LOTE, itens.length), itens.length);
    }
  }
  async function xmlDe(chave) {
    var r = ok(await sb.from('notas_xml').select('xml_gz').eq('chave', chave).maybeSingle());
    return r ? r.xml_gz : null;
  }

  /* ---------- acompanhamento das notas ---------- */
  async function salvarAcompanhamento(cnpj, chave, status, texto) {
    return ok(await sb.from('acompanhamento').upsert({ empresa_cnpj: cnpj, chave: chave, status: status, texto: texto || '' }, { onConflict: 'empresa_cnpj,chave' }));
  }
  async function removerAcompanhamento(cnpj, chave) { return ok(await sb.from('acompanhamento').delete().eq('empresa_cnpj', cnpj).eq('chave', chave)); }

  /* ---------- equipe do escritório ---------- */
  async function equipe() { return ok(await sb.rpc('equipe_escritorio')); }
  async function adicionarEquipe(email, senha) {
    var r = await sb.functions.invoke('criar-acesso', { body: { email: email, senha: senha, papel: 'escritorio' } });
    if (r.error) {
      var msg = r.error.message;
      try { var j = await r.error.context.json(); if (j && j.erro) msg = j.erro; } catch (e) {}
      throw new Error(msg);
    }
    return r.data;
  }
  async function removerEquipe(userId) { return ok(await sb.rpc('remover_da_equipe', { p_user: userId })); }

  async function removerAcesso(cnpj, userId) { return ok(await sb.from('empresa_usuarios').delete().eq('empresa_cnpj', cnpj).eq('user_id', userId)); }

  /* Teste grátis: um por CNPJ (registro só do CNPJ, contato e resultado; as notas não são enviadas) */
  async function registrarTeste(d) { return ok(await sb.rpc('registrar_teste', { p_cnpj: d.cnpj, p_razao: d.razao || null, p_nome: d.nome, p_whatsapp: d.whatsapp, p_uf: d.uf || null, p_segmento: d.segmento || null, p_regime: d.regime || null, p_qtd: d.qtd || null, p_periodo: d.periodo || null })); }
  async function resultadoTeste(id, r) { return ok(await sb.rpc('resultado_teste', { p_id: id, p_total: r.total, p_favor: r.favor, p_contra: r.contra, p_erros: r.erros, p_alertas: r.alertas })); }
  async function testesGratis() { return ok(await sb.from('testes_gratis').select('*').order('criado_em', { ascending: false }).limit(500)); }
  async function liberarTeste(cnpj) { return ok(await sb.rpc('liberar_teste', { p_cnpj: cnpj })); }

  return { precos: precos, salvarPrecos: salvarPrecos, xmlsPagina: xmlsPagina,  registrarTeste: registrarTeste, resultadoTeste: resultadoTeste, testesGratis: testesGratis, liberarTeste: liberarTeste, sessao: sessao, entrar: entrar, criarConta: criarConta, sair: sair, esqueciSenha: esqueciSenha, novaSenha: novaSenha, aoMudarSessao: aoMudarSessao, perfil: perfil,
    empresas: empresas, contarNotas: contarNotas, garantirEmpresa: garantirEmpresa, salvarEmpresa: salvarEmpresa, apagarEmpresa: apagarEmpresa,
    carregar: carregar, salvarDifalTipo: salvarDifalTipo, salvarNotas: salvarNotas, salvarCancelamentos: salvarCancelamentos, publicar: publicar, excluirPeriodo: excluirPeriodo,
    classificarProduto: classificarProduto, removerProduto: removerProduto, classificarNcm: classificarNcm, removerNcm: removerNcm,
    acessos: acessos, senhaCliente: senhaCliente, criarAcesso: criarAcesso, removerAcesso: removerAcesso,
    equipe: equipe, adicionarEquipe: adicionarEquipe, removerEquipe: removerEquipe,
    salvarAcompanhamento: salvarAcompanhamento, removerAcompanhamento: removerAcompanhamento,
    salvarXmls: salvarXmls, xmlDe: xmlDe };
})();
