/* Calculadora pública de preço de venda (#precos), sem login.
   Compara fornecedores pelo estado de origem (crédito de 4%, 7%, 12% ou alíquota interna), nos regimes
   Somente ICMS, Lucro Presumido, Lucro Real e Simples, com as fases da reforma (2026, 2027–2028 e 2033).
   Preço = (compra + frete − créditos) ÷ (1 − ICMS − PIS/COFINS ou DAS − despesas − margem); CBS e IBS por fora,
   sobre o preço sem ICMS e sem PIS/COFINS. PIS/COFINS sem o ICMS na base (Tema 69 do STF). */
var CalcPreco = (function () {
  var KEY = 'pf.calcPreco';
  var UF = { AC: 19, AL: 20.5, AP: 18, AM: 20, BA: 20.5, CE: 20, DF: 20, ES: 17, GO: 19, MA: 23, MT: 17, MS: 17, MG: 18, PA: 19, PB: 20, PR: 19.5, PE: 20.5, PI: 22.5, RJ: 22, RN: 20, RS: 17, RO: 19.5, RR: 20, SC: 17, SP: 18, SE: 19, TO: 20 };
  var SUL_SE = ['SP', 'RJ', 'MG', 'PR', 'SC', 'RS'];
  var REG = {
    icms: { pis: 0, pisCred: 0, nota: 'Somente ICMS: deixa PIS/COFINS de fora da conta.' },
    presumido: { pis: 3.65, pisCred: 0, nota: 'Lucro Presumido: PIS/COFINS cumulativo de 3,65% na venda, sem crédito na compra.' },
    real: { pis: 9.25, pisCred: 9.25, nota: 'Lucro Real: PIS/COFINS de 9,25% na venda, com crédito de 9,25% na compra (sobre a compra sem o ICMS).' },
    simples: { pis: 6, pisCred: 0, nota: 'Simples Nacional: sem crédito de ICMS na compra, e CBS e IBS ficam dentro do DAS. Troque os 6% pela alíquota efetiva do seu DAS.' }
  };
  var CEN = {
    nao: { cbs: 0, ibs: 0, nota: 'CBS e IBS fora da conta.' },
    '2026': { cbs: 0.9, ibs: 0.1, nota: '2026 é ano de teste: a CBS de 0,9% e o IBS de 0,1% aparecem na nota, mas são compensados com PIS/COFINS e não mudam o lucro.' },
    '2027': { cbs: 10.4, ibs: 0.1, nota: '2027–2028: CBS de 10,4% (referência de 10,5% da Resolução do Senado nº 61/2026, menos 0,1 ponto) e IBS de 0,1%. PIS e COFINS deixam de existir.' },
    '2033': { cbs: 8.8, ibs: 17.7, nota: '2033: CBS e IBS plenos, com alíquotas estimadas, ainda não fixadas pelo Senado. ICMS e PIS/COFINS deixam de existir.' }
  };
  function exemplo() {
    return { produto: 'Pneu 175/70 R14', modo: 'formar', regime: 'presumido', uf: 'SP', cenario: '2027', icms: 18, pis: 0, pisCred: 0, cbs: 10.4, ibs: 0.1, desp: 10, margem: 25, preco: 520, seq: 3,
      forn: [{ id: 1, nome: 'Distribuidor de SP', uf: 'SP', compra: 260, cred: 'auto', frete: 0 }, { id: 2, nome: 'Distribuidor de SC', uf: 'SC', compra: 245, cred: 'auto', frete: 6 }, { id: 3, nome: 'Importador do ES', uf: 'ES', compra: 232, cred: 'imp', frete: 9 }] };
  }
  var S, el;
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function carregar() {
    S = exemplo(); aplicar();
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && Array.isArray(o.forn)) S = Object.assign(exemplo(), o); } catch (e) {}
  }
  function aplicar() {
    var r = REG[S.regime], c = CEN[S.cenario], simples = S.regime === 'simples', novo = S.cenario === '2027' || S.cenario === '2033';
    S.icms = (simples || S.cenario === '2033') ? 0 : UF[S.uf];
    S.pis = (novo && !simples) ? 0 : r.pis; S.pisCred = (novo && !simples) ? 0 : r.pisCred;
    S.cbs = simples ? 0 : c.cbs; S.ibs = simples ? 0 : c.ibs;
  }
  function inter(o, d) { return SUL_SE.indexOf(o) >= 0 && SUL_SE.indexOf(d) < 0 ? 7 : 12; }
  function num(v) {
    v = String(v == null ? '' : v).trim().replace(/[R$\s%]/g, '');
    if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
    var n = parseFloat(v); return isFinite(n) ? n : 0;
  }
  function brl(n) { return (isFinite(n) ? n : 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pct(n) { return brl(n) + '%'; }
  function pin(n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function ufOpts(sel) { return Object.keys(UF).sort().map(function (u) { return '<option value="' + u + '"' + (u === sel ? ' selected' : '') + '>' + u + '</option>'; }).join(''); }

  function calc(f) {
    var semCred = S.regime === 'simples' || f.cred === '0', simples = S.regime === 'simples';
    var tI = S.icms / 100, tD = S.desp / 100;
    var tP = simples || S.regime === 'icms' ? S.pis / 100 : S.pis / 100 * (1 - tI);   // PIS/COFINS sem ICMS na base
    var rc = (S.cbs + S.ibs) / 100, info = S.cenario === '2026', efet = !info && rc > 0;
    var nota = S.icms === 0 ? 0 : f.uf === S.uf ? S.icms : f.cred === 'imp' ? 4 : inter(f.uf, S.uf);
    var aliq = semCred ? 0 : nota;
    var credI = f.compra * aliq / 100;
    var credP = (f.compra - f.compra * nota / 100) * S.pisCred / 100;
    var kc = rc * (1 - nota / 100);
    var credC = efet && !semCred ? f.compra * kc / (1 + kc) : 0;
    var custo = f.compra + f.frete, liquido = custo - credI - credP - credC;
    var den = 1 - tI - tP - tD - S.margem / 100;
    var k = efet ? rc * (1 - tI - tP) : 0;
    var preco = S.modo === 'formar' ? (den > 0 ? liquido / den : NaN) : S.preco / (1 + k);
    var deb = preco * tI, icmsRec = deb - credI, pisRec = preco * tP - credP, desp = preco * tD;
    var debC = preco * k, infoC = info ? preco * rc * (1 - tI - tP) : 0;
    var lucro = preco - custo - icmsRec - pisRec - desp + credC;
    return { f: f, aliq: aliq, credI: credI, credP: credP, preco: preco, deb: deb, icmsRec: icmsRec, pisRec: pisRec, desp: desp, lucro: lucro,
      efet: efet, credC: credC, debC: debC, infoC: infoC, final: preco + debC, carga: preco ? icmsRec / preco * 100 : 0, margem: preco ? lucro / preco * 100 : 0, tP: tP };
  }

  function campo(id, rot, k, t, cls, extra) {
    return '<div class="field' + (cls ? ' ' + cls : '') + '"' + (extra || '') + '><label for="' + id + '">' + rot + '</label><input id="' + id + '" class="num' + (k === 'margem' || k === 'preco' ? ' cp-key' : '') + '" data-ck="' + k + '" data-ct="' + t + '" inputmode="decimal" autocomplete="off"></div>';
  }
  function esqueleto() {
    return '<div class="cp-cols"><div class="cp-stack">' +
      '<section class="card cp-panel"><div class="cp-row"><h2>Produto e meta</h2><div class="seg" role="group" aria-label="Modo de cálculo"><button type="button" data-cmodo="formar">Formar o preço</button><button type="button" data-cmodo="testar">Testar um preço</button></div></div>' +
      '<div class="cp-grid"><div class="field cp-wide"><label for="cp-produto">Produto</label><input id="cp-produto" data-ck="produto" type="text" autocomplete="off" maxlength="80"></div>' +
      campo('cp-margem', 'Margem bruta desejada (%)', 'margem', 'pct', '', ' id="cp-box-margem"') + campo('cp-preco', 'Preço de venda ao cliente (R$)', 'preco', 'money', '', ' id="cp-box-preco"') + '</div></section>' +
      '<section class="card cp-panel"><h2>Tributos e despesas da empresa</h2><div class="cp-grid">' +
      '<div class="field"><label for="cp-uf">Estado da empresa</label><select id="cp-uf"></select></div>' +
      '<div class="field"><label for="cp-regime">Regime tributário</label><select id="cp-regime"><option value="icms">Somente ICMS</option><option value="presumido">Lucro Presumido</option><option value="real">Lucro Real</option><option value="simples">Simples Nacional</option></select></div>' +
      '<div class="field cp-wide"><label for="cp-cenario">Reforma tributária (CBS e IBS)</label><select id="cp-cenario"><option value="2026">2026: ano de teste (CBS 0,9% + IBS 0,1%)</option><option value="2027">2027–2028: CBS 10,4% + IBS 0,1%, sem PIS/COFINS</option><option value="2033">2033: CBS e IBS plenos, sem ICMS</option><option value="nao">Não considerar CBS e IBS</option></select></div>' +
      campo('cp-icms', 'ICMS na venda (%)', 'icms', 'pct') + campo('cp-pis', 'PIS/COFINS na venda (%)', 'pis', 'pct') + campo('cp-pisCred', 'Crédito de PIS/COFINS na compra (%)', 'pisCred', 'pct') +
      campo('cp-cbs', 'CBS na venda (%)', 'cbs', 'pct') + campo('cp-ibs', 'IBS na venda (%)', 'ibs', 'pct') + campo('cp-desp', 'Despesas variáveis de venda (%)', 'desp', 'pct') +
      '</div><p class="small cp-hint" id="cp-nota"></p></section>' +
      '<section class="card cp-panel"><div class="cp-row"><h2>Ofertas de compra</h2><button type="button" class="btn" data-cact="add">Adicionar fornecedor</button></div><div id="cp-forns"></div>' +
      '<div class="cp-row"><p class="small cp-hint">O crédito de ICMS segue o estado de origem: alíquota interna no mesmo estado, 7% ou 12% entre estados, 4% para importados.</p><button type="button" class="btn ghost" data-cact="reset">Restaurar exemplo</button></div></section>' +
      '</div><section class="card cp-panel cp-result" aria-live="polite"><h2 id="cp-tit">Demonstrativo</h2><div id="cp-ver"></div><div class="tscroll" id="cp-tab"></div><p class="small cp-hint" id="cp-form"></p></section></div>';
  }
  function renderForns() {
    $('cp-forns').innerHTML = S.forn.map(function (f) {
      var p = 'cpf' + f.id + '-';
      function opt(v, t) { return '<option value="' + v + '"' + (String(f.cred) === v ? ' selected' : '') + '>' + t + '</option>'; }
      return '<div class="cp-forn"><div class="field"><label for="' + p + 'nome">Fornecedor</label><input id="' + p + 'nome" type="text" data-cf="' + f.id + '" data-ck="nome" value="' + esc(f.nome) + '" autocomplete="off" maxlength="60"></div>' +
        '<div class="field"><label for="' + p + 'compra">Preço de compra (R$)</label><input id="' + p + 'compra" class="num" data-cf="' + f.id + '" data-ck="compra" data-ct="money" inputmode="decimal" value="' + brl(f.compra) + '"></div>' +
        '<div class="field"><label for="' + p + 'uf">Estado de origem</label><select id="' + p + 'uf" data-cf="' + f.id + '" data-ck="uf">' + ufOpts(f.uf) + '</select></div>' +
        '<div class="field"><label for="' + p + 'cred">Crédito na compra</label><select id="' + p + 'cred" data-cf="' + f.id + '" data-ck="cred">' + opt('auto', 'Automático pelo estado') + opt('imp', 'Produto importado (4%)') + opt('0', 'Sem crédito') + '</select></div>' +
        '<div class="field"><label for="' + p + 'frete">Frete e outros custos (R$)</label><input id="' + p + 'frete" class="num" data-cf="' + f.id + '" data-ck="frete" data-ct="money" inputmode="decimal" value="' + brl(f.frete) + '"></div>' +
        '<div class="field cp-del"><button type="button" class="btn ghost" data-cdel="' + f.id + '" aria-label="Remover ' + esc(f.nome) + '">Remover</button></div></div>';
    }).join('');
  }
  function getv(i) { if (i.dataset.cf) { var f = S.forn.filter(function (x) { return String(x.id) === i.dataset.cf; })[0]; return f ? f[i.dataset.ck] : ''; } return S[i.dataset.ck]; }
  function setv(i, v) { if (i.dataset.cf) { var f = S.forn.filter(function (x) { return String(x.id) === i.dataset.cf; })[0]; if (f) f[i.dataset.ck] = v; } else S[i.dataset.ck] = v; }
  function mostra(i) { var t = i.dataset.ct, v = getv(i); i.value = t === 'money' ? brl(v) : t === 'pct' ? pin(v) : v; }
  function preencher() {
    Array.prototype.forEach.call(el.querySelectorAll('[data-ck]:not([data-cf])'), function (i) { if (i.tagName === 'INPUT') mostra(i); });
    $('cp-regime').value = S.regime; $('cp-uf').innerHTML = ufOpts(S.uf); $('cp-cenario').value = S.cenario;
  }
  function render() {
    var formar = S.modo === 'formar';
    Array.prototype.forEach.call(el.querySelectorAll('[data-cmodo]'), function (b) { b.setAttribute('aria-pressed', b.dataset.cmodo === S.modo); });
    $('cp-box-margem').hidden = !formar; $('cp-box-preco').hidden = formar;
    $('cp-nota').textContent = REG[S.regime].nota + (S.regime === 'simples' ? '' : ' ' + CEN[S.cenario].nota);
    el.querySelector('label[for="cp-pis"]').textContent = S.regime === 'simples' ? 'DAS sobre a venda (%)' : 'PIS/COFINS na venda (%)';
    $('cp-tit').textContent = 'Demonstrativo' + (S.produto ? ' · ' + S.produto : '');
    var V = $('cp-ver'), T = $('cp-tab'), F = $('cp-form');
    if (!S.forn.length) { V.innerHTML = '<div class="banner"><span class="grow">Adicione pelo menos um fornecedor para calcular.</span></div>'; T.innerHTML = ''; F.textContent = ''; return; }
    var soma = S.icms + S.pis + S.desp + S.margem;
    if (formar && soma >= 100) { V.innerHTML = '<div class="banner"><span class="grow">Tributos, despesas e margem somam ' + pct(soma) + ' do preço. A soma precisa ficar abaixo de 100%.</span></div>'; T.innerHTML = ''; F.textContent = ''; return; }
    var R = S.forn.map(calc), best = 0;
    R.forEach(function (r, i) { if (formar ? r.final < R[best].final : r.lucro > R[best].lucro) best = i; });
    var b = R[best], seg = R.filter(function (_, i) { return i !== best; }).sort(function (a, c) { return formar ? a.final - c.final : c.lucro - a.lucro; })[0];
    var h;
    if (formar) {
      h = '<p class="cp-big">Comprando de ' + esc(b.f.nome) + ', venda a <b>R$ ' + brl(b.final) + '</b></p>';
      h += seg ? '<p>São R$ ' + brl(seg.final - b.final) + ' a menos que com ' + esc(seg.f.nome) + ', mantendo a margem de ' + pct(S.margem) + '.' + (b.efet ? ' O preço já inclui CBS e IBS.' : '') + '</p>' : '<p>Esse preço garante margem bruta de ' + pct(S.margem) + '.</p>';
    } else {
      h = '<p class="cp-big">Comprando de ' + esc(b.f.nome) + ', sobram <b>R$ ' + brl(b.lucro) + '</b> por unidade</p>';
      h += seg ? '<p>São R$ ' + brl(b.lucro - seg.lucro) + ' a mais que com ' + esc(seg.f.nome) + ', vendendo a R$ ' + brl(S.preco) + '. Margem de ' + pct(b.margem) + '.</p>' : '<p>Margem bruta de ' + pct(b.margem) + ' vendendo a R$ ' + brl(S.preco) + '.</p>';
    }
    V.innerHTML = '<div class="cp-verdict">' + h + '</div>';
    var multi = R.length > 1;
    function linha(rot, fn, cls) {
      return '<tr class="' + (cls || '') + '"><td>' + rot + '</td>' + R.map(function (r, i) { var v = fn(r);
        return '<td class="r num' + (i === best && multi ? ' cp-best' : '') + (typeof v === 'number' && v < 0 ? ' cp-neg' : '') + '">' + (typeof v === 'number' ? brl(v) : v) + '</td>'; }).join('') + '</tr>';
    }
    var temPis = S.pis > 0 || S.pisCred > 0, temFrete = S.forn.some(function (f) { return f.frete > 0; }), efet = R[0].efet;
    var t = '<table class="cp-tabela"><thead><tr><th></th>' + R.map(function (r, i) { return '<th class="r' + (i === best && multi ? ' cp-best' : '') + '">' + (i === best && multi ? '<span class="cp-pill">Melhor opção</span><br>' : '') + esc(r.f.nome) + '</th>'; }).join('') + '</tr></thead><tbody>';
    t += linha(efet ? 'Preço sem CBS/IBS' : 'Preço de venda', function (r) { return r.preco; }, formar && !efet ? 'cp-forte' : '');
    if (S.icms > 0) {
      t += linha('Débito de ICMS (' + pin(S.icms) + '%)', function (r) { return r.deb; }, 'cp-sub');
      t += linha('(−) Crédito de ICMS da compra', function (r) { return brl(r.credI) + ' <span class="small">(' + pin(r.aliq) + '%)</span>'; }, 'cp-sub');
      t += linha('ICMS a recolher', function (r) { return r.icmsRec; }, 'cp-forte');
      t += linha('Carga na guia sobre a venda', function (r) { return pct(r.carga); }, 'cp-sub');
    }
    if (temPis) t += linha(S.regime === 'simples' ? 'DAS sobre a venda' : 'PIS/COFINS a recolher', function (r) { return r.pisRec; }, 'cp-sub');
    if (S.desp > 0) t += linha('Despesas variáveis (' + pin(S.desp) + '%)', function (r) { return r.desp; }, 'cp-sub');
    if (efet) {
      t += linha('(+) CBS ' + pin(S.cbs) + '% e IBS ' + pin(S.ibs) + '% na venda', function (r) { return r.debC; }, 'cp-sub');
      t += linha('(−) Crédito de CBS/IBS da compra', function (r) { return r.credC; }, 'cp-sub');
      t += linha('CBS/IBS a recolher', function (r) { return r.debC - r.credC; }, 'cp-forte');
      t += linha('Preço final ao cliente', function (r) { return r.final; }, 'cp-forte');
    } else if (R[0].infoC > 0) t += linha('CBS e IBS destacados na nota (' + pin(S.cbs + S.ibs) + '%), sem efeito no lucro', function (r) { return r.infoC; }, 'cp-sub');
    t += '<tr class="cp-gap"><td colspan="' + (R.length + 1) + '"></td></tr>';
    t += linha('Preço de compra', function (r) { return r.f.compra; }, 'cp-sub');
    if (temFrete) t += linha('Frete e outros custos', function (r) { return r.f.frete; }, 'cp-sub');
    t += linha('Lucro bruto', function (r) { return r.lucro; }, 'cp-forte');
    t += linha('Margem bruta', function (r) { return pct(r.margem); }, formar ? '' : 'cp-forte');
    T.innerHTML = t + '</tbody></table>';
    F.textContent = formar ? 'Preço = (compra + frete − créditos) ÷ (1 − tributos e despesas sobre a venda − ' + pin(S.margem) + '% de margem)' + (efet ? ', mais CBS e IBS cobrados por fora.' : '.') : 'Lucro bruto = venda − compra − frete − tributos a recolher − despesas variáveis.';
  }
  function bind() {
    el.addEventListener('input', function (e) {
      var i = e.target; if (!i.dataset || !i.dataset.ck || i.tagName !== 'INPUT') return;
      setv(i, i.classList.contains('num') ? Math.max(0, num(i.value)) : i.value); salvar(); render();
    });
    el.addEventListener('focusout', function (e) { var i = e.target; if (i.dataset && i.dataset.ck && i.dataset.ct) mostra(i); });
    el.addEventListener('change', function (e) {
      var i = e.target;
      if (i.id === 'cp-regime') { S.regime = i.value; aplicar(); preencher(); }
      else if (i.id === 'cp-cenario') { S.cenario = i.value; aplicar(); preencher(); }
      else if (i.id === 'cp-uf') { S.uf = i.value; if (S.regime !== 'simples' && S.cenario !== '2033') S.icms = UF[S.uf]; preencher(); }
      else if (i.tagName === 'SELECT' && i.dataset.cf) setv(i, i.value);
      else return;
      salvar(); render();
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.cmodo) { S.modo = b.dataset.cmodo; salvar(); render(); }
      else if (b.dataset.cdel) { S.forn = S.forn.filter(function (f) { return String(f.id) !== b.dataset.cdel; }); renderForns(); salvar(); render(); }
      else if (b.dataset.cact === 'add') {
        S.seq = (S.seq || S.forn.length) + 1;
        S.forn.push({ id: S.seq, nome: 'Fornecedor ' + (S.forn.length + 1), uf: S.uf, compra: 0, cred: 'auto', frete: 0 });
        renderForns(); salvar(); render(); var n = $('cpf' + S.seq + '-nome'); if (n) { n.focus(); n.select(); }
      } else if (b.dataset.cact === 'reset') { S = exemplo(); aplicar(); preencher(); renderForns(); salvar(); render(); }
    });
  }
  function montar(alvo) {
    el = alvo; if (!el) return;
    if (!S) carregar();
    el.innerHTML = esqueleto(); preencher(); renderForns(); render(); bind();
  }
  return { montar: montar, calc: function (st, f) { var s0 = S; S = st; var r = calc(f); S = s0; return r; } };
})();
