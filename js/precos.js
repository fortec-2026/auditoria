/* Formação do preço de venda a partir da última compra de cada produto.
   Fórmula (preço "por dentro"): preço = custo líquido ÷ (1 − tributos sobre a venda − despesas − margem).
   - Custo: valor do item − desconto + frete/seguro/outras + IPI + ICMS-ST da compra.
   - Créditos: ICMS destacado (fora do Simples e fora da ST), limitado à carga da venda; PIS/COFINS no Lucro Real
     (9,25% sobre o custo sem o ICMS, Lei 14.592/2023), só quando a revenda é tributada.
   - 2026: CBS 0,9% e IBS 0,1% são só de teste (compensados com PIS/COFINS) e não mudam o preço.
   - 2027: PIS/COFINS extintos; CBS 10,4% e IBS 0,1% (0,05% estadual + 0,05% municipal) cobrados por fora,
     sobre o preço sem ICMS (Resolução do Senado nº 61/2026: referência de 10,5% menos 0,1 ponto); ICMS pela regra de 2027.
   - Simples Nacional: DAS sobre o preço; sem crédito de ICMS nem de PIS/COFINS; em 2027 a CBS continua dentro do DAS. */
var Precos = (function () {
  var ALIQ_UF = { SP: 18, PR: 19.5 };
  var IRCS_PRESUMIDO = 2.28;   // IRPJ 15% × 8% + CSLL 9% × 12% (comércio), sem o adicional
  var PC = { real: 9.25, presumido: 3.65 };
  var DAS_PC = 0.155, DAS_ICMS = 0.34; // repartição do DAS na 1ª faixa do Anexo I (PIS+COFINS e ICMS)
  var CBS27 = 10.4, IBS27 = 0.1;
  var CST_ST = ['10', '30', '60', '70', '201', '202', '203', '500'];
  function r2(v) { return Math.round(v * 100) / 100; }
  function r4(v) { return Math.round(v * 10000) / 10000; }

  /* ICMS da venda (% sobre o preço) a partir da classificação do portal */
  function icmsVenda(c, ufEmp, st) {
    if (st) return { p: 0, t: 'ST: sem ICMS na venda' };
    if (ufEmp !== 'SP') return { p: ALIQ_UF[ufEmp] || 18, t: 'Alíquota interna de ' + String(ALIQ_UF[ufEmp] || 18).replace('.', ',') + '%' };
    var i = c && c.icms ? c.icms : null;
    if (!i) return { p: 18, t: 'Tributado a 18%' };
    if (i.cst === '60' || i.cst === '500') return { p: 0, t: 'ST: sem ICMS na venda', st: true };
    if (i.cst === '40' || i.cst === '103') return { p: 0, t: 'Isento', isento: true };
    var p = (i.carga || 18) + (/FECOEP/.test(i.titulo || '') ? 2 : 0);
    return { p: p, t: i.titulo, venc: !!i.vencido };
  }
  /* PIS/COFINS na venda e no crédito da compra (regime não cumulativo) */
  function pcDe(c, regime) {
    var trat = c && c.pc ? c.pc.trat : 'normal';
    if (regime === 'simples') return { trat: trat, venda: 0, cred: 0 };
    var base = PC[regime] || 9.25, f = trat === 'normal' ? 1 : trat === 'zero' && c.pc.lc224 ? 0.1 : 0;
    return { trat: trat, venda: base * f, cred: regime === 'real' ? 9.25 * f : 0 };
  }
  function cbsDe(c) { var red = c && c.cbs ? (c.cbs.reducao || 0) : 0; return { red: red, cbs: CBS27 * (1 - red / 100), ibs: IBS27 * (1 - red / 100) }; }

  /* it: item da última compra; nt: { dt, uf, crt }; o: { regime, uf, destino, mg, desp, das, c26, c27 } */
  function calcular(it, nt, o) {
    var q = it.q > 0 ? it.q : 0, div = q || 1;
    var simples = o.regime === 'simples';
    var bruto = it.vp - (it.vd || 0), outros = it.vf || 0, ipi = it.vIPI || 0, st = (it.vst || 0) + (o.stEntrada || 0);
    var compraST = st > 0 || CST_ST.indexOf(it.cst) >= 0 || !!o.stForca;
    var custo = bruto + outros + ipi + st;
    var icmsCompra = it.v || 0, csn = it.cSN || 0;
    var r = { q: q, u: it.u || '', semQtd: !q, custoU: custo / div, valorU: bruto / div, outrosU: outros / div, ipiU: ipi / div, stU: st / div,
      icmsCompraU: (icmsCompra || csn) / div, stEntradaU: (o.stEntrada || 0) / div, pIcmsCompra: it.p || 0, compraST: compraST, ano: {} };
    [['2026', o.c26], ['2027', o.c27]].forEach(function (a) {
      var ano = a[0], c = a[1], e27 = ano === '2027';
      var iv = icmsVenda(c, o.uf, compraST);
      var st2 = compraST || iv.st;
      var pc = pcDe(c, o.regime), mg = o.mg / 100, desp = o.desp / 100;
      var x = { ano: ano, icmsT: iv.t, icmsP: iv.p, venc: iv.venc, pcTrat: pc.trat, notas: [] };
      // créditos
      var credI = 0;
      if (!simples && !st2 && !iv.isento) {
        credI = (icmsCompra || csn) / div;
        var lim = (bruto + outros + ipi) / div * iv.p / 100;   // crédito limitado à carga da venda
        if (credI > lim + 0.005) { x.notas.push('Crédito de ICMS limitado à carga da venda (' + String(iv.p).replace('.', ',') + '%).'); credI = lim; }
      }
      if (iv.isento && (icmsCompra || csn)) x.notas.push('Venda isenta: o crédito de ICMS da compra é estornado.');
      var credPC = 0;
      if (!e27 && pc.cred) credPC = Math.max(0, (custo - icmsCompra) / div) * pc.cred / 100;
      x.credIcms = credI; x.credPC = credPC;
      x.custoLiq = custo / div - credI - credPC;
      // tributos sobre o preço (por dentro)
      var tI = iv.p / 100, tPC = 0, tIR = 0, tDAS = 0;
      if (simples) {
        var das = o.das / 100, fat = 1;
        if (pc.trat === 'mono') fat -= DAS_PC;
        if (st2) fat -= DAS_ICMS;
        tDAS = das * fat; tI = 0;
        x.notas.push('DAS de ' + String(o.das).replace('.', ',') + '%' + (fat < 1 ? ', sem a parte de ' + [pc.trat === 'mono' ? 'PIS/COFINS (monofásico)' : '', st2 ? 'ICMS (ST)' : ''].filter(Boolean).join(' e ') + ' (repartição da 1ª faixa do Anexo I)' : '') + '.');
        if (e27) x.notas.push('Em 2027 a CBS fica dentro do DAS: o preço não muda, salvo opção pelo regime regular de IBS/CBS.');
      } else {
        if (!e27) tPC = pc.venda / 100 * (1 - tI);                 // PIS/COFINS sem o ICMS na base (Tema 69)
        if (o.regime === 'presumido') tIR = IRCS_PRESUMIDO / 100;
      }
      var den = 1 - tI - tPC - tIR - tDAS - desp - mg;
      x.den = den; x.tIcms = tI; x.tPC = tPC; x.tIR = tIR; x.tDAS = tDAS;
      if (den <= 0.05) { x.erro = 'Tributos, despesas e margem passam de 95% do preço.'; r.ano[ano] = x; return; }
      var P = x.custoLiq / den;
      x.preco = P; x.icmsV = P * tI; x.pcV = P * tPC; x.irV = P * tIR; x.dasV = P * tDAS; x.despV = P * desp; x.lucroV = P * mg;
      x.cbsV = 0; x.ibsV = 0;
      if (e27 && !simples) {
        var cb = cbsDe(c), baseC = P - x.icmsV;
        x.cbsRed = cb.red; x.cbsP = cb.cbs; x.ibsP = cb.ibs;
        x.cbsV = baseC * cb.cbs / 100; x.ibsV = baseC * cb.ibs / 100;
        x.notas.push('CBS ' + String(r2(cb.cbs)).replace('.', ',') + '% e IBS ' + String(r4(cb.ibs)).replace('.', ',') + '% por fora, sobre o preço sem ICMS' + (cb.red ? ' (redução de ' + cb.red + '% do NCM)' : '') + '. O crédito de CBS/IBS da compra não entra no custo.');
      } else if (!e27 && !simples) x.notas.push('CBS 0,9% e IBS 0,1% de 2026 são de teste: saem compensados com PIS/COFINS e não mudam o preço.');
      if (pc.trat === 'mono' && !simples && !e27) x.notas.push('Monofásico: sem PIS/COFINS na revenda e sem crédito na compra.');
      if (pc.trat === 'mono' && e27) x.notas.push('Em 2027 o monofásico de PIS/COFINS deixa de existir: a CBS incide normalmente.');
      if (iv.venc) x.notas.push('Considera o fim do benefício de ICMS em 31/12/2026 (sem prorrogação publicada até agora).');
      x.final = P + x.cbsV + x.ibsV;
      r.ano[ano] = x;
    });
    if (r.ano['2026'].final && r.ano['2027'].final) r.varia = r.ano['2027'].final / r.ano['2026'].final - 1;
    return r;
  }
  /* "Testar um preço": margem que sobra com um preço de venda informado (sem CBS/IBS) */
  function margemCom(x, preco) {
    if (!x || x.erro || !(preco > 0)) return null;
    var sobra = 1 - x.tIcms - x.tPC - x.tIR - x.tDAS - (x.despV / x.preco);
    return (preco * sobra - x.custoLiq) / preco;
  }
  return { calcular: calcular, margemCom: margemCom, CBS27: CBS27, IBS27: IBS27, IRCS_PRESUMIDO: IRCS_PRESUMIDO };
})();
