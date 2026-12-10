/* Base de regras de classificação fiscal por NCM (SP + federal), revisada em out/2026.
   Cada regra: p = prefixos de NCM (sem pontos), x = prefixos excluídos, d = descrição, l = base legal, n = observação.
   A regra de prefixo mais longo vence. É orientação: o escritório revisa antes de valer para o cliente. */
var Regras = (function () {
  // Data da última revisão das regras pela legislação vigente (atualizar a cada revisão aprovada)
  var REVISAO = '10/12/2026';
  function R(o) { return o; }

  /* ---------- PIS/COFINS (revenda pelo comércio, Lucro Real ou Presumido) ---------- */
  var PC = [
    // Monofásicos: alíquota zero na revenda
    R({ t: 'mono', p: ['2201', '2202', '2203', '21069010'], x: ['220299'], d: 'Bebidas frias (água, refrigerante, chá pronto, energético, isotônico, cerveja)', l: 'Lei 13.097/2015, arts. 14 e 28', n: 'Bebidas à base de leite, soja ou cacau e néctares de frutas ficam fora. Na revenda, alíquota zero; há quem use CST 06.' }),
    R({ t: 'mono', p: ['220299'], d: 'Outras bebidas não alcoólicas', l: 'Lei 13.097/2015, art. 14', n: 'Monofásico só para energéticos, isotônicos, chás e refrescos prontos. Bebida láctea, de soja ou de cacau e néctar seguem a tributação normal (bebida/composto lácteo tem alíquota zero: Lei 10.925, art. 1º, XI).', cond: true }),
    R({ t: 'mono', p: ['3001', '3003', '3004', '300215', '300610'], d: 'Produtos farmacêuticos', l: 'Lei 10.147/2000, art. 1º, I, "a", e art. 2º', n: 'Confira se o medicamento está na lista positiva, negativa ou neutra.' }),
    R({ t: 'mono', p: ['3303', '3304', '3305', '3307', '34011190', '34012010', '96032100'], d: 'Perfumaria, toucador e higiene pessoal', l: 'Lei 10.147/2000, art. 1º, I, "b", e art. 2º', n: 'A posição 33.06 (higiene bucal) está fora. No 3401.11.90, o Ex 01 também está fora.' }),
    // Regra geral, sem monofásico: vestuário, calçados e acessórios (comércio varejista de moda)
    R({ t: 'normal', p: ['61', '62', '64', '4202', '4203', '6504', '6505', '7113', '7117', '9101', '9102', '9113', '9503', '9506'], d: 'Vestuário, calçados, bolsas, artigos de viagem, chapéus e bonés, bijuterias, relógios, brinquedos e artigos esportivos', l: 'Leis 10.637/2002 e 10.833/2003 (Lucro Real) ou Lei 9.718/1998 (Lucro Presumido)', n: 'Esses produtos não são monofásicos: a venda é tributada (CST 01) e, no Lucro Real, a compra para revenda gera crédito (sem o ICMS destacado na base, Lei 14.592/2023).' }),
    R({ t: 'mono', p: ['271019', '2711'], d: 'Lubrificantes e GLP', l: 'Lei 9.990/2000 e Lei 10.865/2004', cond: true, n: 'Só lubrificantes (2710.19.3) e GLP; outros derivados conferir.' }),
    R({ t: 'mono', p: ['4011', '4013'], d: 'Pneus e câmaras de ar', l: 'Lei 10.485/2002, art. 5º' }),
    // Substituição tributária de PIS/COFINS
    R({ t: 'st', p: ['2402'], d: 'Cigarros', l: 'Lei 9.532/1997, art. 53; Lei 9.715/1998, art. 5º' }),
    // Alíquota zero
    R({ t: 'zero', p: ['0201', '0202', '0203', '0204', '020610', '02062', '020630', '02064', '020680', '0207', '0209', '02101', '021020', '02109900'], d: 'Carnes e miudezas', l: 'Lei 10.925/2004, art. 1º, XIX' }),
    R({ t: 'zero', p: ['0302', '0303', '0304'], x: ['03029'], d: 'Peixes', l: 'Lei 10.925/2004, art. 1º, XX' }),
    R({ t: 'zero', p: ['0401', '04021', '04022', '0403', '190110'], d: 'Leite, leite em pó, leite fermentado e fórmulas infantis', l: 'Lei 10.925/2004, art. 1º, XI', n: 'Leite condensado e creme de leite ficam fora.' }),
    R({ t: 'zero', p: ['0406'], d: 'Queijos', l: 'Lei 10.925/2004, art. 1º, XII', cond: true, n: 'Só mussarela, minas, prato, coalho, ricota, requeijão, provolone, parmesão, fresco não maturado e do reino.' }),
    R({ t: 'zero', p: ['04051000'], d: 'Manteiga', l: 'Lei 10.925/2004, art. 1º, XXIV' }),
    R({ t: 'zero', p: ['15171000'], d: 'Margarina', l: 'Lei 10.925/2004, art. 1º, XXV' }),
    R({ t: 'zero', p: ['0407', '07', '08'], d: 'Ovos, hortícolas e frutas', l: 'Lei 10.865/2004, art. 28, III', n: 'Ovos da posição 04.07 e produtos dos capítulos 7 e 8. Há quem exclua as posições 07.14 e 08.14.' }),
    R({ t: 'zero', p: ['071333', '100620', '100630', '110620'], d: 'Feijão, arroz e farinha de mandioca', l: 'Lei 10.925/2004, art. 1º, V' }),
    R({ t: 'zero', p: ['110220', '110313', '110419'], d: 'Farinha, fubá, sêmola e flocos de milho', l: 'Lei 10.925/2004, art. 1º, IX' }),
    R({ t: 'zero', p: ['11010010'], d: 'Farinha de trigo', l: 'Lei 10.925/2004, art. 1º, XIV' }),
    R({ t: 'zero', p: ['1001'], d: 'Trigo', l: 'Lei 10.925/2004, art. 1º, XV' }),
    R({ t: 'zero', p: ['19012000', '19059090'], d: 'Pré-mistura e pão comum', l: 'Lei 10.925/2004, art. 1º, XVI', cond: true, n: 'Só a pré-mistura para pão comum (Ex 01) e o pão comum (francês ou de sal). Bolos, pães especiais e outros do 1905.90.90 são tributados.' }),
    R({ t: 'zero', p: ['1902'], d: 'Massas alimentícias', l: 'Lei 10.925/2004, art. 1º, XVIII', n: 'Toda a posição 19.02, inclusive macarrão instantâneo e massas recheadas.' }),
    R({ t: 'zero', p: ['0901', '21011'], d: 'Café (inclusive solúvel)', l: 'Lei 10.925/2004, art. 1º, XXI' }),
    R({ t: 'zero', p: ['17011400', '17019900'], d: 'Açúcar', l: 'Lei 10.925/2004, art. 1º, XXII' }),
    R({ t: 'zero', p: ['1507', '1508', '1509', '1510', '1511', '1512', '1513', '1514'], d: 'Óleos vegetais (inclusive azeite)', l: 'Lei 10.925/2004, art. 1º, XXIII' }),
    R({ t: 'zero', monoTb: true, p: ['34011190'], d: 'Sabonete', l: 'Lei 10.925/2004, art. 1º, XXVI (também monofásico pela Lei 10.147/2000)', cond: true, n: 'Só o Ex 01 (sabões de toucador).' }),
    R({ t: 'zero', monoTb: true, p: ['3306'], d: 'Higiene bucal (creme dental, fio dental, enxaguante)', l: 'Lei 10.925/2004, art. 1º, XXVII (também monofásico pela Lei 10.147/2000)' }),
    R({ t: 'zero', p: ['48181000'], d: 'Papel higiênico', l: 'Lei 10.925/2004, art. 1º, XXVIII' })
  ];

  /* ---------- CBS/IBS (LC 214/2025) ---------- */
  var CBS = [
    R({ r: 100, p: ['10062010', '10062020', '10063011', '10063019', '10063021', '10063029', '10064000', '04011010', '04011090', '04012010', '04012090', '04014010', '04015010', '04021010', '04021090', '04022110', '04022120', '04022910', '04022920', '19011010', '19011090', '04051000', '15171000', '07133319', '07133329', '07133399', '07133590', '0901', '21011', '15132120', '11062000', '19030000', '11022000', '11031300', '11041900', '11042300', '11010010', '17011400', '17019900', '19021100', '19021900', '19012010', '19012090', '19059090', '11041200', '11042200', '11029000', '0201', '0202', '0203', '0204', '0206', '0207', '0209', '0210', '0302', '0303', '0304', '04061010', '04061090', '04062000', '04069010', '04069020', '04069030', '25010020', '25010090', '090300'],
      x: ['020743', '020753'], d: 'Cesta Básica Nacional de Alimentos', l: 'LC 214/2025, art. 125 e Anexo I', ct: '200003', n: 'Carnes e peixes têm exceções (foie gras, salmonídeos, atuns, bacalhau, ovas). Pão francês e queijos só nos tipos listados.' }),
    R({ r: 100, p: ['040721', '040729', '0701', '0702', '0703', '0704', '0705', '0706', '0707', '0708', '0709', '0710', '0714', '08011', '0803', '0804', '0805', '0806', '0807', '0808', '0809', '0810', '0811', '06'], x: ['07095', '07108000'], d: 'Hortícolas, frutas e ovos', l: 'LC 214/2025, art. 148 e Anexo XV', ct: '200014', n: 'Frutas frescas, refrigeradas ou congeladas, sem açúcar. Cogumelos ficam com redução de 60%.' }),
    R({ r: 60, p: ['0306', '0307', '04032000', '04039000', '04090000', '11010020', '11051000', '11052000', '11061000', '11063000', '1208', '11031100', '11031900', '11042900', '11081200', '1507', '1508', '1511', '1512', '1513', '1514', '1515', '19022000', '19023000', '2009', '2008', '19059010', '20029000', '07095', '07108000', '0712', '0713', '0801', '0802', '0813', '10', '12', '20021000', '2004', '2005', '22029900'],
      x: ['030631', '030632', '0306219'], d: 'Alimentos destinados ao consumo humano', l: 'LC 214/2025, art. 135 e Anexo VII', ct: '200034', n: 'Lagostas e lagostins ficam fora. Sucos e polpas só sem açúcar ou conservantes. Itens da Cesta Básica Nacional têm alíquota zero.' }),
    R({ r: 60, p: ['34011190', '33061000', '96032100', '48181000', '38089419', '34011900', '96190000'], d: 'Higiene pessoal e limpeza essenciais', l: 'LC 214/2025, art. 136 e Anexo VIII', ct: '200035' }),
    R({ r: 60, p: ['3003', '3004'], d: 'Medicamentos', l: 'LC 214/2025, arts. 133 e 146 (Anexos VI e XIV)', cond: true, n: 'Redução de 60% ou alíquota zero conforme a lista do medicamento.' })
  ];
  var SELETIVO = ['2203', '2204', '2205', '2206', '2208', '24', '220210'];

  /* Alíquota da CBS por ano (sem redução). A de referência sai de resolução do Senado (TCU calculou 11,3% para 2027);
     em 2027 e 2028 a CBS é a de referência menos 0,1 ponto. Preencher quando a resolução sair, ex.: CBS_ALIQ['2027'] = 11.2. */
  var CBS_ALIQ = { '2027': 10.4 }; /* PRS 76/2026, aprovado pelo Senado em 09/12/2026: referência 10,5% − 0,1 ponto = 10,4% */
  /* ---------- Vigência dos benefícios do RICMS/SP ----------
     Quase todos vencem em 31/12/2026. Até 08/12/2026 SP não publicou decreto de prorrogação
     (o Convênio ICMS 131/2026 autoriza até 31/12/2028). Quando o decreto sair, troque só a data "ate" aqui. */
  var VIG_SP = {
    cesta: { ate: '2026-12-31', d: 'cesta básica (Anexo II, art. 3º)' },
    carnes: { ate: '2026-12-31', d: 'carnes (Anexo II, art. 74)' },
    hortifruti: { ate: '2026-12-31', d: 'hortifrutigranjeiros e ovos (Anexo I, art. 36)' },
    arroz: { ate: '2026-12-31', d: 'arroz (Anexo I, art. 168)' },
    feijao: { ate: '2026-12-31', d: 'feijão (Anexo I, art. 169)' },
    leite: { ate: '2026-12-31', d: 'leite pasteurizado (Anexo I, art. 103)' },
    agro: { ate: '2026-12-31', d: 'máquinas e implementos agrícolas (Anexo II, art. 12)' },
    reboques: { ate: '2026-12-31', d: 'reboques e suas partes (Anexo II, art. 65)' },
    pneusFab: { ate: '2026-12-31', d: 'pneus e câmaras do fabricante (Anexo II, art. 75)' }
  };
  /* Código de benefício fiscal (cBenef) de SP para cada benefício (tabela da SEFAZ/SP, versão 01/09/2026).
     SP é obrigatório para os CST com benefício; "SEM CBENEF" não é aceito desde 01/07/2026. SP099999 só para CST 41 e 90 sem benefício. */
  var CBENEF_SP = { cesta: 'SP020030', carnes: 'SP020740', hortifruti: 'SP010360', leite: 'SP011030', agro: 'SP020120', reboques: 'SP020650', pneusFab: 'SP020750',
    arroz: { cf: 'SP011680', rev: 'SP020030' }, feijao: { cf: 'SP011690', rev: 'SP020030' } };
  function cbenefDe(k, cf) { var c = CBENEF_SP[k]; if (!c) return ''; return typeof c === 'string' ? c : (cf ? c.cf : c.rev); }
  function vigente(k, dt) { var v = VIG_SP[k]; if (!v) return true; var d = dt ? String(dt).slice(0, 10) : new Date().toISOString().slice(0, 10); return d <= v.ate; }
  function vencidos(dt) { return Object.keys(VIG_SP).filter(function (k) { return !vigente(k, dt); }).map(function (k) { return VIG_SP[k]; }); }
  function brDt(s) { return s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }

  /* ---------- ICMS/SP: tratamento nas saídas internas ---------- */
  var ICMS = [
    R({ vig: 'hortifruti', t: 'isento', p: ['0701', '0702', '0703', '0704', '0705', '0706', '0707', '0708', '0709', '0714', '0803', '0804', '0805', '0806', '0807', '0809', '0810', '040721', '040729'], x: ['08062', '0709599'], d: 'Hortifrutigranjeiros em estado natural e ovos', l: 'RICMS/SP, Anexo I, art. 36; Lei 16.887/2018', cst: '40', n: 'Vale para o produto em estado natural ou minimamente processado, sem cozimento nem adição de outros produtos. Congelados, secos e industrializados são tributados.' }),
    R({ vig: 'arroz', t: 'isentoCF', p: ['1006'], d: 'Arroz', l: 'RICMS/SP, Anexo I, art. 168 (até 31/12/2026); para revenda, Anexo II, art. 3º, XXVI', cst: '40', red: 7 }),
    R({ vig: 'feijao', t: 'isentoCF', p: ['071333', '071335'], d: 'Feijão', l: 'RICMS/SP, Anexo I, art. 169 (até 31/12/2026); para revenda, Anexo II, art. 3º, XXVII', cst: '40', red: 7 }),
    R({ vig: 'carnes', t: 'red', red: 7, redCF: 11, p: ['0201', '0202', '0203', '0204', '0206', '0207', '0208', '0209', '0210'], d: 'Carnes e produtos comestíveis do abate (frescos, resfriados, congelados, salgados, secos ou temperados)', l: 'RICMS/SP, Anexo II, art. 74 (até 31/12/2026)', txt: 'Redução da base de cálculo: carga de 11% na venda a consumidor final e de 7% nas demais saídas internas (RICMS/SP, Anexo II, art. 74), válida até 31/12/2026.', n: 'Carne defumada ou industrializada fica fora da redução (SEFAZ/SP, RC 32410/2025: a lista é interpretada literalmente).' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['04021', '04022'], d: 'Leite em pó', l: 'RICMS/SP, Anexo II, art. 3º, II' }),
    R({ vig: 'leite', t: 'isento', p: ['04011090', '04012090'], d: 'Leite cru, pasteurizado ou reidratado', l: 'RICMS/SP, Anexo I, art. 103 (até 31/12/2026)', cst: '40', cond: true, n: 'Leite fermentado, longa vida (UHT) e outros lácteos ficam fora.' }),
    R({ t: 'aliq', a: 18, p: ['04011010', '04012010'], d: 'Leite longa vida (UHT)', l: 'RICMS/SP, art. 52, I; Anexo II, art. 3º, II, hoje só alcança o leite em pó', cond: true, n: 'O leite longa vida saiu da cesta básica do art. 3º, II. Na venda a consumidor final segue a alíquota de 18%. O fabricante tem crédito outorgado (Anexo III, art. 32) e o fabricante ou atacadista pode vender a contribuinte com carga de 12% (Anexo II, art. 39): compras a 12% são corretas.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['09012'], d: 'Café torrado e moído', l: 'RICMS/SP, Anexo II, art. 3º, III' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['1507', '1508', '1510', '1511', '1512', '1513', '1514', '1515'], d: 'Óleos vegetais comestíveis', l: 'RICMS/SP, Anexo II, art. 3º, IV', n: 'Azeite de oliva fica fora.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['170114', '170199'], d: 'Açúcar cristal ou refinado', l: 'RICMS/SP, Anexo II, art. 3º, V' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['110220', '110313', '110419', '110423'], d: 'Fubá e farinha de milho', l: 'RICMS/SP, Anexo II, art. 3º, VII' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['0302', '0303', '0304'], d: 'Peixes', l: 'RICMS/SP, Anexo II, art. 3º, VIII' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['040510', '151710', '151790'], d: 'Manteiga, margarina e creme vegetal', l: 'RICMS/SP, Anexo II, art. 3º, IX', cond: true, n: 'O NCM 1517.90 também tem outros produtos, que seguem 18%.' }),
    R({ t: 'aliq', a: 18, p: ['0406'], d: 'Queijos', l: 'RICMS/SP, art. 52, I (Anexo II, art. 51, revogado desde 01/04/2021)', n: 'A redução para mussarela, prato e minas acabou em 01/04/2021. Compras de fabricante ou atacadista com carga de 12% são corretas (Anexo II, art. 39), mas a venda a consumidor final é a 18%.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['070320'], d: 'Alho', l: 'RICMS/SP, Anexo II, art. 3º, VI', n: 'O alho não está na isenção dos hortifrutigranjeiros (Anexo I, art. 36).' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['190531'], d: 'Biscoitos e bolachas de trigo sem cacau, recheio, cobertura ou manteiga (cream cracker, água e sal, maria e similares)', l: 'RICMS/SP, Anexo II, art. 3º, XX', cond: true, n: 'Biscoitos recheados, com cobertura, chocolate ou manteiga seguem 18%.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['160241', '160249'], d: 'Apresuntado', l: 'RICMS/SP, Anexo II, art. 3º, X', cond: true, n: 'Presunto e outras preparações de carne do mesmo NCM seguem 18%.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['220110'], d: 'Água mineral em garrafão retornável de 10 ou 20 litros', l: 'RICMS/SP, Anexo II, art. 3º, XXV', cond: true, n: 'Outras embalagens de água seguem 18%.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['0808'], d: 'Maçãs e peras', l: 'RICMS/SP, Anexo II, art. 3º, XI' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['190590'], d: 'Pão francês, de forma e bisnaga', l: 'RICMS/SP, Anexo II, art. 3º, XIV e XXI', cond: true, n: 'Bolos e outros produtos de padaria do mesmo NCM: 18%.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['1001', '110100', '190120', '190211', '190219'], d: 'Trigo, farinha de trigo, pré-misturas e massas não cozidas', l: 'RICMS/SP, Anexo II, art. 3º, XVI a XX', n: 'Na compra interestadual, o crédito fica limitado a 7%.' }),
    R({ vig: 'cesta', t: 'red', red: 7, p: ['110620', '2501', '021020', '1601', '160413', '2209'], d: 'Farinha de mandioca, sal, charque, embutidos (linguiça, salsicha, mortadela), sardinha em lata e vinagre', l: 'RICMS/SP, Anexo II, art. 3º, XXII e XXIII' }),
    R({ vig: 'reboques', t: 'red', red: 12, p: ['8716'], d: 'Reboques, semirreboques, outros veículos não autopropulsados e suas partes', l: 'RICMS/SP, Anexo II, art. 65, III (até 31/12/2026)', cond: true, txt: 'Alíquota de 18% com redução da base de cálculo para carga de 12% (base de 66,67% do valor), válida até 31/12/2026, também na venda do revendedor (SEFAZ/SP, RC 32023/2025). Não exige estorno do crédito da compra (art. 65, § 1º).', n: 'Confirme se o produto está corretamente classificado no NCM 8716; reboque agrícola (8716.20) tem carga de 5,6% pelo art. 12 do Anexo II.' }),
    R({ vig: 'agro', semBenef: 12, t: 'red', red: 5.6, p: ['8201', '8432', '8433', '8436', '870191', '870192', '870193', '870194', '870195', '871620'], d: 'Máquinas e implementos agrícolas e suas partes e peças (Convênio ICMS 52/91, Anexo II)', l: 'RICMS/SP, art. 54, V, e Anexo II, art. 12, IV (até 31/12/2026)', cond: true, txt: 'Alíquota de 12% com redução da base de cálculo para carga de 5,6% (base de 46,67% do valor), válida até 31/12/2026. Posição da SEFAZ/SP: na venda a consumidor final, contribuinte ou não, vale a redução (RC 29618/2024); a lista é taxativa, só para os produtos descritos e classificados no convênio (RC 19194/2019). Na venda a estabelecimento rural contribuinte (produtor rural), cabe o diferimento do Decreto 51.608/2007, que prevalece sobre a redução (CST 51).', n: 'Confirme se o produto corresponde à descrição do Anexo II do Convênio ICMS 52/91; fora dele, 18%.' }),
    R({ t: 'aliq', a: 12, p: ['330610', '96032100'], d: 'Creme dental e escova de dente', l: 'RICMS/SP, art. 54, XVIII' }),
    R({ t: 'aliq', a: 20, fecoep: 2, p: ['2203'], d: 'Cerveja e chope', l: 'RICMS/SP, art. 54-A; adicional de 2% (FECOEP), art. 56-C' }),
    R({ t: 'aliq', a: 25, p: ['2204', '2205', '2208'], d: 'Vinhos e destilados', l: 'RICMS/SP, art. 55, II' }),
    R({ t: 'aliq', a: 25, p: ['3303', '3304', '3305', '3307'], x: ['330510', '330720', '33049990'], d: 'Perfumes e cosméticos', l: 'RICMS/SP, art. 55, IV', n: 'Xampus (3305.10) e desodorantes (3307.20) ficam fora e seguem 18%.' }),
    R({ t: 'aliq', a: 25, p: ['33049990'], d: 'Outros produtos de beleza e cuidados da pele', l: 'RICMS/SP, art. 55, IV', cond: true, n: 'Protetores solares e bronzeadores, que também usam esse NCM, ficam fora e seguem 18%.' }),
    R({ t: 'aliq', a: 12, p: ['8471', '847330', '844331', '844332', '852852', '852862'], d: 'Produtos da indústria de processamento eletrônico de dados (informática)', l: 'RICMS/SP, art. 54, V; Resolução SF 31/2008', cond: true, n: '12% só para os produtos da relação da Resolução SF 31/2008; fora dela, 18%. O complemento de 1,3% (art. 54, § 7º) foi revogado em 15/01/2023.' }),
    R({ t: 'aliq', a: 25, p: ['4303'], d: 'Peleteria e suas obras (artigos de pele)', l: 'RICMS/SP, art. 55, V' }),
    R({ t: 'aliq', a: 25, p: ['950631', '950632', '950651', '950661'], d: 'Tacos e bolas de golfe, raquetes e bolas de tênis', l: 'RICMS/SP, art. 55, XIX, XX, XXII e XXIII' }),
    R({ t: 'aliq', a: 30, fecoep: 2, p: ['24'], d: 'Fumo e cigarros', l: 'RICMS/SP, art. 55-A; adicional de 2% (FECOEP), art. 56-C' })
  ];

  /* ---------- ICMS-ST em SP (situação em out/2026) ---------- */
  var ST = [
    R({ st: 'sim', p: ['2202', '2203', '21069010'], d: 'Cerveja, chope, refrigerante, energético e outras bebidas', l: 'Portaria CAT 68/2019, Anexo III', n: 'As águas saíram da ST em 01/07/2026 (Portaria SRE 9/2026).' }),
    R({ st: 'sim', p: ['2402', '2403'], d: 'Cigarros e fumo', l: 'Portaria CAT 68/2019' }),
    R({ st: 'nao', p: ['2201'], desde: '01/07/2026', d: 'Água mineral e potável', l: 'Portaria SRE 9/2026' }),
    R({ st: 'nao', p: ['2204', '2205', '2206', '2207', '2208'], desde: '01/01/2026', d: 'Bebidas alcoólicas, exceto cerveja e chope', l: 'Portaria SRE 64/2025' }),
    R({ st: 'nao', p: ['2105'], desde: '01/07/2026', d: 'Sorvetes', l: 'Portaria SRE 9/2026' }),
    R({ st: 'nao', p: ['3303', '3304', '3305', '3306', '3307', '3401', '96032', '9619', '4818'], desde: '01/04/2026', d: 'Higiene pessoal e perfumaria', l: 'Portaria SRE 9/2026' }),
    R({ st: 'nao', p: ['3402', '3405', '3808', '2828', '3809', '3824'], desde: '01/08/2026', d: 'Produtos de limpeza', l: 'Portaria SRE 20/2026' }),
    R({ st: 'nao', p: ['2309'], desde: '01/08/2026', d: 'Rações para animais domésticos', l: 'Portaria SRE 20/2026' }),
    R({ st: 'nao', p: ['3003', '3004'], desde: '01/01/2026', d: 'Medicamentos', l: 'Portaria SRE 64/2025' }),
    R({ st: 'nao', p: ['8539'], desde: '01/01/2026', d: 'Lâmpadas', l: 'Portaria SRE 82/2025' }),
    R({ st: 'nao', p: ['4011', '401290', '4013'], desde: '01/10/2026', d: 'Pneus, câmaras de ar e protetores (antigo Anexo VII da Portaria CAT 68/2019)', l: 'Portaria SRE 34/2026, art. 1º, I' }),
    /* Eletrônicos, eletroeletrônicos e eletrodomésticos (Portaria CAT 68/2019, Anexo XXII, art. 313-Z19 do RICMS/SP).
       A ST depende da descrição do produto (CEST 21.xxx), não só do NCM: com CEST 21 é ST; com outro CEST, não. */
    R({ st: 'cest', seg: '21', p: ['844331', '844332', '84439', '847130', '84714', '84715010', '8471605', '84716090', '847170', '847190', '847330', '85043', '85044010', '85044040', '85171100', '851712', '85171891', '85171899', '8517625', '8518', '8519', '8522', '85271', '85219090', '85235110', '85235200', '8525802', '85279', '85284929', '85285920', '852869', '85286200', '852852', '85287', '900659', '90064000', '90189050', '90191000', '90328911', '95045000', '8517621', '85176222', '85176239', '8517624', '85176262', '8517629', '85177021', '84145', '841510', '84158', '84159010', '84159020', '8527', '84796000', '84159090', '85258019', '8540', '8517', '8529', '8531', '853400', '85414011', '85414021', '85414022', '85437092', '90303', '903089', '910700', '9405'], d: 'Eletrônicos, informática, telefonia, som, ar-condicionado e iluminação (Anexo XXII)', l: 'Portaria CAT 68/2019, Anexo XXII', n: 'Segue na ST quando o produto corresponde à descrição do item (CEST 21.xxx), por exemplo impressoras, mouses e teclados, monitores, celulares, caixas de som e luminárias. Sem o CEST, confira a descrição.' }),
    R({ st: 'sim', ate: '31/01/2027', cests: [], p: ['73211100', '73218100', '73219000', '845090', '85165000', '821490', '8510', '84212100', '85163100', '85163200'], d: 'Fogões, micro-ondas, partes de lavadoras, barbeadores, purificadores de água e secadores de cabelo (Anexo XXII)', l: 'Portaria CAT 68/2019, Anexo XXII', n: 'Na ST até 31/01/2027; saem em 01/02/2027 (Portaria SRE 52/2026).' }),
    R({ st: 'nao', p: ['84181000', '84182100', '84182900', '84183000', '84184000', '841850', '8418699', '84189900', '84221100', '84229010'], desde: '01/10/2026', d: 'Refrigeradores, freezers, adegas e lava-louças (Anexo XXII)', l: 'Portaria SRE 34/2026' }),
    R({ st: 'nao', p: ['842112', '84211990', '84186931', '84501100', '84501200', '84501900', '845020', '84512100', '84512990', '845190', '84521000', '8508', '8509', '85161000', '85164000', '85166000', '85167100', '85167200', '851679', '85169000', '84146000', '84149020', '84243010', '84243090', '84672100', '85162', '84231000'], desde: '01/08/2026', d: 'Lavadoras e secadoras, aspiradores, eletroportáteis, fornos elétricos, ferros, coifas, lavadoras de pressão, furadeiras e balanças domésticas (Anexo XXII)', l: 'Portaria SRE 19/2026' }),
    R({ st: 'nao', p: ['38151210', '38151290', '3917', '39181000', '39233000', '39263000', '40103', '59100000', '40169300', '4823909', '40161010', '40169990', '57050000', '59039000', '59090000', '63061', '65061000', '6813', '70091000', '70140000', '73110000', '7320', '7325', '780600', '80070090', '830120', '830160', '830170', '83021000', '83023000', '831000', '84073', '840820', '84099', '84122', '841330', '84141000', '8414801', '8414802', '84139190', '84149010', '8414903', '841520', '84212300', '84212990', '84219', '84241000', '84213100', '84213920', '84254200', '84311010', '8431492', '84339090', '84811000', '84812', '84818092', '8482', '8483', '8484', '850520', '850710', '8511', '851220', '851240', '85129000', '85171213', '8518', '851981', '8525501', '85256010', '85272100', '85272900', '85219090', '85291090', '853400', '853530', '853650', '85361000', '85362000', '85364', '8538', '853910', '85392', '85442000', '85443000', '8707', '8708', '87141', '87169090', '902610', '902620', '9029', '90303321', '90318040', '9032892', '91040000', '94012000', '94019090', '96138000', '4009', '45049000', '68129910', '48234000', '39191000', '39199000', '84123110', '84131900', '84135090', '84138100', '84136019', '84137010', '84145910', '84145990', '84213990', '85011019', '85013110', '85045000', '850720', '850730', '85123000', '9032898', '9032899', '90271000', '40081100', '56012219', '57032000', '57033000', '59119000', '69039099', '70072900', '73151100', '84189900', '841950', '84249090', '84254910', '84314100', '85016100', '85311090', '90141000', '90251990', '90259010', '902690', '90321010', '90321090', '90322000'], desde: '01/10/2026', d: 'Autopeças (antigo Anexo XIV da Portaria CAT 68/2019), quando destinadas a veículos', l: 'Portaria SRE 34/2026, art. 1º, I' }),
    R({ st: 'nao', p: ['70071100', '70072100'], desde: '01/01/2026', d: 'Vidros para veículos (Anexo XIV, item 15)', l: 'Portaria SRE 64/2025' }),
    R({ st: 'nao', p: ['8507', '3208', '3209', '3210', '8205', '8536', '8544'], desde: '01/10/2026', d: 'Baterias, tintas, ferramentas e materiais elétricos', l: 'Portaria SRE 34/2026' }),
    // Saem da ST em 01/02/2027 (Portaria SRE 52/2026, art. 1º, I, "a"); até 31/01/2027 seguem na ST
    R({ st: 'sim', ate: '31/01/2027', cests: ['1702600', '1702700', '1702702'], p: ['151710', '151790'], d: 'Margarina e creme vegetal (Anexo XVI, itens 25 a 27)', l: 'Portaria CAT 68/2019, Anexo XVI, itens 25, 26 e 27', n: 'Só em recipiente de até 1 kg, exceto embalagem individual de até 10 g (CEST 17.026.00, 17.027.00 ou 17.027.02). Sai da ST em 01/02/2027 (Portaria SRE 52/2026).' }),
    R({ st: 'sim', ate: '31/01/2027', cests: ['1704000'], p: ['2002'], d: 'Tomates preparados ou conservados (Anexo XVI, item 39)', l: 'Portaria CAT 68/2019, Anexo XVI, item 39', n: 'Exceto em vinagre ou ácido acético, em embalagem de até 1 kg (CEST 17.040.00). Sai da ST em 01/02/2027 (Portaria SRE 52/2026).' }),
    R({ st: 'cest', p: ['1704', '1806', '1901', '1904', '1905', '2103', '2104', '2106', '0402', '1602', '2007', '2008', '2001', '2005'], d: 'Produtos alimentícios', l: 'Portaria CAT 68/2019 (alimentícios) e Portaria SRE 74/2025', n: 'Parte dos alimentícios saiu da ST em 01/01/2026. Depende do CEST do produto.' })
  ];
  // CESTs de alimentícios que saíram da ST em 01/01/2026 (Portaria SRE 74/2025)
  var CEST_ALIM_FORA = ['0701000', '1701100', '1703000', '1703100', '1703101', '1703200', '1703300', '1704200', '1704300', '1706500', '1706600', '1706700', '1706800', '1706900', '1706901', '1707000', '1707100', '1707200', '1707300', '1707400', '1708800', '1708900', '1709000', '1709100', '1709200', '1709300', '1709400', '1709500', '1709600', '1709604', '1709605', '1709700', '1709800', '1709900', '1710100', '1710300', '1710600', '1710700', '1710701', '1710800', '1710801', '1710900', '1711000', '1711100', '1711200', '1711300', '1711400', '1711500'];

  function so(n) { return String(n || '').replace(/\D/g, ''); }
  function acha(lista, ncm) {
    var melhor = null, tam = -1;
    lista.forEach(function (r) {
      if ((r.x || []).some(function (x) { return ncm.indexOf(x) === 0; })) return;
      r.p.forEach(function (p) { if (ncm.indexOf(p) === 0 && p.length > tam) { melhor = r; tam = p.length; } });
    });
    return melhor;
  }
  var INTER7 = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'PA', 'PB', 'PE', 'PI', 'RN', 'RO', 'RR', 'SE', 'TO'];
  var CST_PC = { normal: '01', mono: '04', st: '05', zero: '06' };

  /* o = { ncm, cest, destino: 'cf'|'revenda', uf: 'SP'|UF, contribuinte: bool, regime: 'real'|'presumido'|'simples', importado: bool, mono: fn(ncm)->bool (lista da empresa) } */
  function classificar(o) {
    var ncm = so(o.ncm), cest = so(o.cest), regime = o.regime || 'real', simples = regime === 'simples';
    var interna = !o.uf || o.uf === 'SP', cf = o.destino === 'cf';
    var res = { ncm: ncm, revisao: REVISAO, alertas: [] };
    if (ncm.length !== 8) { res.erro = 'Informe o NCM com 8 dígitos.'; return res; }

    /* PIS/COFINS */
    var rpc = acha(PC, ncm);
    var mE = o.mono ? o.mono(ncm) : '';
    if (mE && (!rpc || rpc.t !== 'zero')) rpc = mE === 'cond' ? { t: 'mono', cond: true, d: 'Monofásico conforme a destinação', l: 'Lei 10.485/2002, art. 3º, II, e Anexo II', n: 'Só é monofásico quando a peça é própria para as máquinas e veículos indicados no item do Anexo II; se não for, a venda é tributada (CST 01).' } : { t: 'mono', d: 'Monofásico pela lista da empresa', l: 'Lei 10.485/2002 (art. 5º e Anexo I)' };
    var tpc = rpc ? rpc.t : 'normal';
    var pc = { trat: tpc, cst: CST_PC[tpc], regra: rpc, cond: !!(rpc && rpc.cond) };
    /* LC 224/2025, art. 4º, § 4º, I: desde 01/04/2026 a alíquota zero de PIS/COFINS vira 10% da alíquota padrão, exceto para a Cesta Básica Nacional
       (Anexo I da LC 214/2025) e os hortícolas, frutas e ovos (Anexo XV), que mantêm a alíquota zero (art. 4º, § 8º, III). */
    if (tpc === 'zero') { var rcx = acha(CBS, ncm); pc.lc224 = !(rpc && rpc.monoTb) && !(rcx && rcx.r === 100 && (rcx.ct === '200003' || rcx.ct === '200014')); }
    var dLC = o.data ? new Date(o.data) : new Date(), lc224Vig = dLC >= new Date(2026, 3, 1);
    if (simples) {
      pc.titulo = tpc === 'mono' ? 'Monofásico: segregar no PGDAS-D' : tpc === 'st' ? 'Substituição tributária: segregar no PGDAS-D' : 'Tributado no DAS';
      pc.texto = tpc === 'mono' || tpc === 'st' ? 'Informe a receita como tributação concentrada (monofásica) ou ST no PGDAS-D; o PIS e a COFINS saem da guia.' : tpc === 'zero' ? 'No Simples Nacional a alíquota zero da cesta básica não reduz o DAS: a receita é tributada normalmente.' : 'Receita tributada normalmente no DAS.';
      pc.cst = tpc === 'mono' ? '04' : tpc === 'st' ? '05' : '49';
    } else {
      var aliq = regime === 'presumido' ? '0,65% e 3%' : '1,65% e 7,6%';
      pc.titulo = { mono: 'Monofásico: alíquota zero na revenda', st: 'Substituição tributária: sem débito na revenda', zero: pc.lc224 && lc224Vig ? 'Alíquota zero reduzida pela LC 224 (10% da alíquota)' : 'Alíquota zero', normal: 'Tributado (' + aliq + ')' }[tpc];
      pc.texto = tpc === 'normal' ? 'PIS ' + aliq.split(' e ')[0] + ' e COFINS ' + aliq.split(' e ')[1] + ' sobre a receita, sem o ICMS na base (Tema 69).' + (regime === 'real' ? ' Na compra para revenda gera crédito.' : '') :
        tpc === 'zero' ? (pc.lc224 && lc224Vig ? 'Desde 01/04/2026 a alíquota zero deste produto foi reduzida pela LC 224/2025 (art. 4º, § 4º, I): recolhe 10% da alíquota padrão, ou seja, PIS ' + (regime === 'presumido' ? '0,065% e COFINS 0,30%' : '0,165% e COFINS 0,76%') + ' sobre a receita. Na nota o CST continua 06; o valor é informado como ajuste na EFD-Contribuições (registros M220 e M620, Nota Técnica 012/2026). Só a Cesta Básica Nacional (Anexo I da LC 214/2025) e hortícolas, frutas e ovos (Anexo XV) mantêm a alíquota zero integral.' :
          'Sem PIS e COFINS na venda.' + (pc.lc224 === false ? ' Produto da Cesta Básica Nacional ou dos hortícolas, frutas e ovos da LC 214/2025: a alíquota zero continua integral (LC 224/2025, art. 4º, § 8º, III).' : '')) + (regime === 'real' ? ' A compra também não gera crédito.' : '') :
        'Sem PIS e COFINS na revenda; a compra não gera crédito.';
    }

    /* ICMS */
    var ri = acha(ICMS, ncm), rst = acha(ST, ncm), icms = { regra: ri, cond: !!(ri && ri.cond) };
    if (ri && ri.vig && !vigente(ri.vig, o.data)) {
      var vv = VIG_SP[ri.vig];
      icms.vencido = 'O benefício de ' + vv.d + ' valia até ' + brDt(vv.ate) + ' e não há decreto de prorrogação registrado no portal. Sem ele, vale a tributação normal' + (ri.semBenef ? ' (alíquota de ' + ri.semBenef + '%, RICMS/SP, art. 54, V)' : '') + '. Se o decreto já saiu, avise a RG Fiscal para atualizar a regra.';
      ri = ri.semBenef ? { t: 'aliq', a: ri.semBenef, d: ri.d, l: 'RICMS/SP, art. 54, V (benefício do Anexo II, art. 12, vencido)' } : null;
      icms.regra = ri; icms.cond = true;
    }
    var st = { regra: rst, st: rst ? rst.st : 'nao' };
    var hoje = o.data ? new Date(o.data) : new Date(), fimSRE52 = new Date(2027, 1, 1);
    if (rst && rst.ate) {
      if (hoje >= fimSRE52) { st.st = 'nao'; st.regra = { st: 'nao', desde: '01/02/2027', d: rst.d, l: 'Portaria SRE 52/2026, art. 1º, I, "a"' }; }
      else if (cest && rst.cests && rst.cests.length && rst.cests.indexOf(cest) < 0) { st.st = 'nao'; st.regra = { st: 'nao', d: rst.d + ': CEST fora dos itens da ST (embalagem acima de 1 kg ou individual de até 10 g)', l: rst.l }; }
    }
    if (st.st === 'cest') {
      var segC = (rst && rst.seg) || '17';
      if (segC === '17' && /^17/.test(cest)) st.st = CEST_ALIM_FORA.indexOf(cest) >= 0 ? 'nao' : 'sim';
      else if (segC !== '17' && cest && cest.indexOf(segC) === 0) st.st = 'sim';
      else if (cest) st.st = 'nao';
    }
    if (/^10/.test(cest) && st.st === 'nao' && !rst) {
      if (hoje < fimSRE52) { st.st = 'sim'; st.regra = { d: 'Materiais de construção', l: 'Portaria CAT 68/2019, Anexo XVII', n: 'Na ST até 31/01/2027; sai em 01/02/2027 (Portaria SRE 52/2026). O estoque segue a Portaria CAT 28/2020.' }; }
      else st.regra = { st: 'nao', desde: '01/02/2027', d: 'Materiais de construção (antigo Anexo XVII da Portaria CAT 68/2019)', l: 'Portaria SRE 52/2026, art. 1º, I, "b"' };
    }
    var vigK = ri && ri.vig && !icms.vencido ? ri.vig : '';
    if (interna) {
      if (st.st === 'sim') {
        icms.titulo = 'Substituição tributária: ICMS já recolhido na compra';
        icms.cst = simples ? '500' : '60';
        icms.texto = 'Na venda, sem destaque de ICMS (CFOP 5.405). Alíquota usada pelo fornecedor no cálculo da ST: ' + (ri && ri.t === 'aliq' ? ri.a + '%' + (ri.fecoep ? ' + 2% FECOEP' : '') : '18%') + '.';
      } else if (ri && (ri.t === 'isento' || (ri.t === 'isentoCF' && cf))) {
        icms.titulo = 'Isento'; icms.cst = simples ? '103' : '40';
        icms.texto = ri.t === 'isentoCF' ? 'Isento na venda a consumidor final em SP. O crédito da compra pode ser mantido até 7%.' : 'Isento nas saídas internas.';
      } else if (ri && (ri.t === 'red' || ri.t === 'isentoCF')) {
        var cRed = cf && ri.redCF ? ri.redCF : (ri.red || 7);
        icms.titulo = 'Base reduzida: carga de ' + String(cRed).replace('.', ',') + '%'; icms.cst = simples ? '102' : '20'; icms.carga = cRed;
        icms.texto = ri.txt || ('Redução da base de cálculo para que a carga fique em 7% (cesta básica, Convênio ICMS 128/94), válida até 31/12/2026.' + (ri.t === 'isentoCF' ? ' Para consumidor final o produto é isento.' : ''));
      } else {
        var a = ri && ri.t === 'aliq' ? ri.a : 18;
        icms.titulo = 'Tributado a ' + a + '%' + (ri && ri.fecoep && cf ? ' + 2% FECOEP' : ''); icms.cst = simples ? '102' : '00'; icms.carga = a;
        icms.texto = (icms.vencido ? icms.vencido + ' ' : '') + 'Alíquota interna de ' + a + '%' + (ri && ri.fecoep ? '; na venda a consumidor final soma o adicional de 2% do FECOEP' : '') + '.' + (st.regra && st.st === 'nao' && st.regra.desde ? ' Produto fora da ST desde ' + st.regra.desde + ': a venda destaca o ICMS próprio e a compra gera crédito.' : '');
      }
      if (vigK && st.st !== 'sim') { icms.cBenef = cbenefDe(vigK, cf); }
    } else {
      var inter = o.importado ? 4 : (INTER7.indexOf(o.uf) >= 0 ? 7 : 12);
      icms.titulo = 'Interestadual: ' + inter + '%'; icms.cst = simples ? '102' : '00'; icms.carga = inter;
      icms.texto = (o.contribuinte ? 'Venda a contribuinte de ' + o.uf + ': alíquota interestadual de ' + inter + '%.' : 'Venda a não contribuinte de ' + o.uf + ': destaca ' + inter + '% e recolhe o DIFAL (alíquota interna de ' + o.uf + ' menos ' + inter + '%) para o estado de destino.') +
        ' Isenções e reduções de SP não se aplicam fora do estado.' + (st.st === 'sim' ? ' Confira se há protocolo de ST entre SP e ' + o.uf + ' para este produto.' : '');
    }
    if (simples) icms.texto += ' No Simples Nacional, use o CSOSN; a receita com ST é segregada no PGDAS-D.';

    /* IPI */
    var ipi = { titulo: 'Não incide na revenda', texto: 'O comércio varejista e atacadista não é contribuinte do IPI (não equiparado a industrial). O IPI pago na compra entra no custo' + (regime === 'real' ? ' e na base do crédito de PIS/COFINS.' : '.') };

    if (o.data && String(o.data).slice(0, 10) >= '2027-01-01') {
      pc.extinto = true; pc.titulo = 'Extintos desde 01/01/2027'; pc.cst = '';
      pc.texto = 'PIS e COFINS foram extintos em 01/01/2027 (LC 214/2025) e substituídos pela CBS. Notas de 2027 não destacam PIS/COFINS' + (simples ? '; no Simples Nacional a CBS entra no DAS no lugar deles.' : '; o débito e o crédito passam a ser de CBS.') + (tpc !== 'normal' ? ' O tratamento anterior (' + (tpc === 'mono' ? 'monofásico' : tpc === 'st' ? 'ST' : 'alíquota zero') + ') não passa para a CBS: vale o que a LC 214/2025 diz para o NCM.' : '');
    }
    /* CBS/IBS */
    var rc = acha(CBS, ncm), red = rc ? rc.r : 0;
    var cbs = { regra: rc, reducao: red, cond: !!(rc && rc.cond) };
    cbs.titulo = red === 100 ? 'Alíquota zero' : red === 60 ? 'Redução de 60%' : 'Alíquota padrão';
    cbs.cst = red === 100 ? '200' : red === 60 ? '200' : '000';
    cbs.cClassTrib = rc ? rc.ct || '' : '000001';
    var f = (100 - red) / 100;
    var anoC = o.data ? String(o.data).slice(0, 4) : String(new Date().getFullYear());
    if (anoC >= '2027' && anoC <= '2028') {
      var aR = CBS_ALIQ[anoC];
      cbs.texto = 'Em ' + anoC + ': CBS cobrada ' + (aR ? 'a ' + fmt(aR * f) + '%' + (red ? ' (' + fmt(aR) + '% com a redução de ' + red + '%)' : '') : 'pela alíquota de referência fixada pelo Senado (menos 0,1 ponto)' + (red ? ', com ' + (red === 100 ? 'alíquota zero' : 'redução de ' + red + '%') : '')) +
        '; IBS de ' + fmt(0.05 * f) + '% estadual e ' + fmt(0.05 * f) + '% municipal. PIS e COFINS extintos.';
      cbs.titulo = (red === 100 ? 'Alíquota zero' : red === 60 ? 'Redução de 60%' : 'Alíquota padrão') + ' · CBS cobrada';
    } else cbs.texto = 'Em 2026 (ano de teste): CBS ' + fmt(0.9 * f) + '% e IBS ' + fmt(0.1 * f) + '%, só destacados na nota. A partir de 2027 a CBS passa a ser cobrada' + (red ? ' com o mesmo benefício' : '') + '.';
    if (SELETIVO.some(function (p) { return ncm.indexOf(p) === 0; })) cbs.texto += ' Sujeito também ao Imposto Seletivo a partir de 2027.';

    res.pc = pc; res.icms = icms; res.st = st; res.ipi = ipi; res.cbs = cbs;
    return res;
  }
  function fmt(v) { return (Math.round(v * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }

  /* ---------- DIFAL ----------
     Alíquota interna modal (padrão) de cada UF em vigor em nov/2026 e o FCP geral, quando existe.
     Produtos específicos podem ter alíquota ou FCP diferente na UF de destino: por isso tudo é editável na tela. */
  var DIFAL_UF = {
    AC: [19, 0], AL: [20.5, 0, 'Lei AL 9.776/2025, a partir de 01/04/2026'], AM: [20, 0], AP: [18, 0], BA: [20.5, 0], CE: [20, 0], DF: [20, 0], ES: [17, 0],
    GO: [19, 0], MA: [23, 0], MG: [18, 0], MS: [17, 0], MT: [17, 0], PA: [19, 0], PB: [20, 0], PE: [20.5, 0], PI: [22.5, 0], PR: [19.5, 0],
    RJ: [20, 2, '20% + 2% de FECP (Lei RJ 2.657/1996)'], RN: [20, 0], RO: [19.5, 0], RR: [20, 0], RS: [17, 0], SC: [17, 0], SE: [19, 1, '19% + 1% de FECOEP'], SP: [18, 0], TO: [20, 0]
  };
  var SUL_SUDESTE = ['MG', 'PR', 'RJ', 'RS', 'SC', 'SP'];
  // alíquota interestadual de SP para a UF de destino (Resolução do Senado 22/1989 e 13/2012)
  function interDeSP(uf, origem) { if (/^[1238]$/.test(String(origem || ''))) return 4; return SUL_SUDESTE.indexOf(uf) >= 0 ? 12 : 7; }
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  /* Saída para consumidor final não contribuinte de outra UF (EC 87/2015; LC 87/1996, art. 4º, § 2º, II, b, e art. 13, IX, na redação da LC 190/2022; Convênio ICMS 236/2021).
     base 'unica': DIFAL = V × (interna − inter).  base 'dupla' (exigida por algumas UFs em lei própria): BC = V × (1 − inter) / (1 − interna); DIFAL = BC × interna − V × inter. FCP = base × %FCP. */
  function difalSaida(v, interna, inter, fcp, base) {
    if (!(v > 0) || interna <= inter) return { bc: v, difal: 0, fcp: r2(v * (fcp || 0) / 100), total: r2(v * (fcp || 0) / 100) };
    var bc = base === 'dupla' ? v * (1 - inter / 100) / (1 - (interna + (fcp || 0)) / 100) : v;
    var dif = base === 'dupla' ? bc * interna / 100 - v * inter / 100 : v * (interna - inter) / 100;
    var f = bc * (fcp || 0) / 100;
    return { bc: r2(bc), difal: r2(dif), fcp: r2(f), total: r2(dif + f) };
  }
  /* Entrada em SP de mercadoria de outra UF.
     Regime normal, uso e consumo ou ativo: base dupla (RICMS/SP, art. 2º, XIV, e art. 37, VI e § 11, Decreto 66.559/2022): BC = (V − ICMS da origem) / (1 − interna); DIFAL = BC × interna − ICMS da origem.
     Simples Nacional, qualquer destinação (revenda, industrialização, uso e consumo ou ativo), sem ST: V × (interna − inter) (RICMS/SP, art. 115, XV-A, a, e § 8º; LC 123/2006, art. 13, § 1º, XIII, h). */
  function difalEntrada(v, interna, inter, simples, icmsOrig) {
    if (!(v > 0) || interna <= inter) return { bc: v, difal: 0 };
    if (simples) return { bc: r2(v), difal: r2(v * (interna - inter) / 100) };
    var io = icmsOrig != null && icmsOrig > 0 ? icmsOrig : v * inter / 100;
    var bc = (v - io) / (1 - interna / 100);
    return { bc: r2(bc), difal: r2(bc * interna / 100 - io) };
  }
  return { vigente: vigente, CBS_ALIQ: CBS_ALIQ, cbenefDe: cbenefDe, CBENEF_SP: CBENEF_SP, vencidos: vencidos, VIG_SP: VIG_SP, classificar: classificar, REVISAO: REVISAO, CST_PC: CST_PC, DIFAL_UF: DIFAL_UF, interDeSP: interDeSP, difalSaida: difalSaida, difalEntrada: difalEntrada };
})();
