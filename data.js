// 七十二候よみの問題を作る（ブラウザと node の両方で使う）。
// 中身は、国立天文台 暦計算室「暦Wiki／季節／七十二候」に書いてあることだけ（2026-12-07 に読んだ。宝暦暦以降の名称とよみ）。
// 七十二候は二十四節気を3つに分けたもので、1つの節気の中を初候・次候・末候と呼ぶ。「東風解凍」は表では「東風解凍(氷)」と書かれ、ここでは「東風解凍」とする。
// 日付（新暦）は出さない（年で1日ずれるため）。意味の説明はページに無いので、名前とよみ・節気・順番・ページの説明（宝暦暦・腐草為蛍・半夏生）だけを問う。
// 1問は、候の名前・よみから節気（24）を選ぶ（正解したら2段目「節気の何番目の候？」）か、節気の並び・候の並び・七十二候の決まりの問いに答える。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる（選ぶ範囲が変わるため）。公開したあとは変えず、変えるときは qa/run.mjs の PINS を作り直して PR に理由を書く。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    nao: ["国立天文台 暦計算室「暦Wiki／七十二候」", "https://eco.mtk.nao.ac.jp/koyomi/wiki/B5A8C0E12FBCB7BDBDC6F3B8F5.html"],
  };

  // 1段目の答えになる二十四節気（表の順。立春から大寒）
  const TERMS = ["立春", "雨水", "啓蟄", "春分", "清明", "穀雨", "立夏", "小満", "芒種", "夏至", "小暑", "大暑", "立秋", "処暑", "白露", "秋分", "寒露", "霜降", "立冬", "小雪", "大雪", "冬至", "小寒", "大寒"];
  // 七十二候（名前, よみ）。節気ごとに初候・次候・末候の順。i 番目は 節気 floor(i/3)・位置 i%3
  const KO = [["東風解凍", "はるかぜこおりをとく"], ["黄鶯睍睆", "うぐいすなく"], ["魚上氷", "うおこおりをいずる"], ["土脉潤起", "つちのしょううるおいおこる"], ["霞始靆", "かすみはじめてたなびく"], ["草木萌動", "そうもくめばえいずる"], ["蟄虫啓戸", "すごもりむしとをひらく"], ["桃始笑", "ももはじめてさく"], ["菜虫化蝶", "なむしちょうとなる"], ["雀始巣", "すずめはじめてすくう"], ["桜始開", "さくらはじめてひらく"], ["雷乃発声", "かみなりすなわちこえをはっす"], ["玄鳥至", "つばめきたる"], ["鴻雁北", "こうがんかえる"], ["虹始見", "にじはじめてあらわる"], ["葭始生", "あしはじめてしょうず"], ["霜止出苗", "しもやんでなえいずる"], ["牡丹華", "ぼたんはなさく"], ["蛙始鳴", "かわずはじめてなく"], ["蚯蚓出", "みみずいずる"], ["竹笋生", "たけのこしょうず"], ["蚕起食桑", "かいこおきてくわをはむ"], ["紅花栄", "べにばなさかう"], ["麦秋至", "むぎのときいたる"], ["蟷螂生", "かまきりしょうず"], ["腐草為蛍", "くされたるくさほたるとなる"], ["梅子黄", "うめのみきばむ"], ["乃東枯", "なつかれくさかるる"], ["菖蒲華", "あやめはなさく"], ["半夏生", "はんげしょうず"], ["温風至", "あつかぜいたる"], ["蓮始開", "はすはじめてひらく"], ["鷹乃学習", "たかすなわちわざをならう"], ["桐始結花", "きりはじめてはなをむすぶ"], ["土潤溽暑", "つちうるおうてむしあつし"], ["大雨時行", "たいうときどきにふる"], ["涼風至", "すずかぜいたる"], ["寒蝉鳴", "ひぐらしなく"], ["蒙霧升降", "ふかききりまとう"], ["綿柎開", "わたのはなしべひらく"], ["天地始粛", "てんちはじめてさむし"], ["禾乃登", "こくものすなわちみのる"], ["草露白", "くさのつゆしろし"], ["鶺鴒鳴", "せきれいなく"], ["玄鳥去", "つばめさる"], ["雷乃収声", "かみなりすなわちこえをおさむ"], ["蟄虫坏戸", "むしかくれてとをふさぐ"], ["水始涸", "みずはじめてかるる"], ["鴻雁来", "こうがんきたる"], ["菊花開", "きくのはなひらく"], ["蟋蟀在戸", "きりぎりすとにあり"], ["霜始降", "しもはじめてふる"], ["霎時施", "こさめときどきふる"], ["楓蔦黄", "もみじつたきばむ"], ["山茶始開", "つばきはじめてひらく"], ["地始凍", "ちはじめてこおる"], ["金盞香", "きんせんかさく"], ["虹蔵不見", "にじかくれてみえず"], ["朔風払葉", "きたかぜこのはをはらう"], ["橘始黄", "たちばなはじめてきばむ"], ["閉塞成冬", "そらさむくふゆとなる"], ["熊蟄穴", "くまあなにこもる"], ["鱖魚群", "さけのうおむらがる"], ["乃東生", "なつかれくさしょうず"], ["麋角解", "さわしかのつのおつる"], ["雪下出麦", "ゆきくだりてむぎのびる"], ["芹乃栄", "せりすなわちさかう"], ["水泉動", "しみずあたたかをふくむ"], ["雉始雊", "きじはじめてなく"], ["款冬華", "ふきのはなさく"], ["水沢腹堅", "さわみずこおりつめる"], ["鶏始乳", "にわとりはじめてとやにつく"]];
  const POS = ["初候", "次候", "末候"];
  const NTH = ["1つめ", "2つめ", "3つめ"];
  const N = TERMS.length, M = KO.length;
  const NEXT = (a) => (a + 1) % N;
  const PREV = (a) => (a + N - 1) % N;
  const nm = (i) => `${KO[i][0]}（${KO[i][1]}）`;

  // 2段目「節気の何番目の候？」の3つ。名前と sub に1段目の答えの言葉を書かない
  const GROUPS = {
    s0: { name: "初候", sub: "3つのうちの1つめ" },
    s1: { name: "次候", sub: "3つのうちの2つめ" },
    s2: { name: "末候", sub: "3つのうちの3つめ" },
  };
  const GRP_WHY = {};
  for (const g of Object.keys(GROUPS)) GRP_WHY[g] = "節気を3つに分けた順に、初候・次候・末候と呼びます。";
  const GSRC = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, ["nao"]]));
  const GK = Object.keys(GROUPS);

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = { ko: "候の名前", yomi: "候のよみ", narabi: "節気の並び", fact: "七十二候の決まり", sho: "節気と候" };

  // 節気の選び肢：やさしいは3つ、ふつう・むずかしいは4つ。むずかしいはまぎらわしい相手 p を必ず入れる
  function distract(R, a, lv, p, ex = -1) {
    const all = TERMS.map((_, i) => i).filter((i) => i !== a && i !== ex);
    if (lv === 0) return pickN(R, all, 2);
    if (lv === 2) return [p, ...pickN(R, all.filter((i) => i !== p), 2)];
    return pickN(R, all, 3);
  }
  // 候の名前・よみから節気を選ぶ問題（正解したら2段目：節気の何番目の候か）。sit：問いの言い方
  function koQ(col, sit) {
    return (R, lv) => {
      const i = ri(R, 0, M - 1), a = Math.floor(i / 3), pos = i % 3, si = ri(R, 0, sit.length - 1), ds = distract(R, a, lv, NEXT(a));
      return { type: "act", media: MEDIA[col], q: sit[si](KO[i][0], KO[i][1]), opts: shuffle(R, [a, ...ds]).map((x) => TERMS[x]), ans: TERMS[a], i,
        why: `${KO[i][0]}（${KO[i][1]}）は${TERMS[a]}の${POS[pos]}です。`, grp: GK[pos], gwhy: `${TERMS[a]}を3つに分けた${NTH[pos]}なので、${POS[pos]}です。`, rev: false, v: `${i}:${si}:${ds.join(".")}` };
    };
  }
  // 節気の並びを選ぶ問題。pick(R)：{ a：答えの番号, q：問い, p：まぎらわしい相手, ex：選び肢に入れない番号 }
  function nameQ(pick) {
    return (R, lv) => {
      const x = pick(R), ds = distract(R, x.a, lv, x.p, x.ex);
      return { type: "act", media: MEDIA.narabi, q: x.q, opts: shuffle(R, [x.a, ...ds]).map((i) => TERMS[i]), ans: TERMS[x.a], rev: false, v: `${x.v}:${ds.join(".")}` };
    };
  }
  // 決まりの問題。ans：答え、ws：まちがいの選び肢の候補（やさしいは2つ、ほかは3つ使う）、sit：問いの言い方
  function fact(sit, ans, ws, media = MEDIA.fact) {
    return (R, lv) => {
      const si = ri(R, 0, sit.length - 1), ds = pickN(R, ws, lv === 0 ? 2 : 3);
      return { type: "fact", media, q: sit[si], opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${ds.map((d) => ws.indexOf(d)).join(".")}` };
    };
  }
  // A：節気を答える問題（答えは問題ごとに決まる）。F：決まりの問題
  const A = (id, lv, col, name, look, key, why, make) => ({ id, lv, a: 0, ans: null, grp: null, col, name, look, key, why, src: ["nao"], make });
  const F = (id, lv, name, look, key, why, make) => ({ id, lv, a: -1, ans: null, grp: null, col: "fact", name, look, key, why, src: ["nao"], make });
  const NL = "国立天文台「暦Wiki」の七十二候の表では、";
  const HOW = "名前の言葉（花・虫・鳥・風・雷など）から季節を思い浮かべます。";
  const KEY = "言葉が表す季節から、節気の見当をつけます。";

  const KINDS = [
    // ---- やさしい ----
    A("ko1", 0, "ko", "候の名前（漢字とよみ）", HOW, KEY,
      NL + "二十四節気を3つに分けた候に、名前とよみがあります。",
      koQ("ko", [(n, y) => `「${n}」（${y}）は、どの節気のころ？`, (n, y) => `候の名前「${n}」（${y}）。どの節気の候？`, (n, y) => `「${n}」（${y}）は、どの節気にある候？`])),
    A("yomi1", 0, "yomi", "候のよみ", "よみの言葉から、季節を思い浮かべます。", "言葉が表す季節から、節気の見当をつけます。",
      NL + "候の名前に、ひらがなのよみが付いています。",
      koQ("yomi", [(n, y) => `「${y}」という候は、どの節気のころ？`, (n, y) => `よみが「${y}」の候は、どの節気？`, (n, y) => `「${y}」。どの節気にある候？`])),
    F("sou", 0, "候は全部でいくつ", "二十四節気に、3つずつです。", "24の節気を3つずつに分けるので、24×3＝72です。",
      NL + "七十二候は二十四節気を3つに分けたものとしています。",
      fact(["二十四節気を3つずつに分けると、候は全部でいくつ？", "節気24個の1つずつを3つに分けた候は、合わせていくつ？", "二十四節気×3つ。候は全部でいくつ？"], "72", ["24", "36", "48", "96", "60"])),
    // ---- ふつう ----
    A("ko2", 1, "ko", "候の名前から節気", HOW, KEY,
      NL + "二十四節気を3つに分けた候に、名前とよみがあります。",
      koQ("ko", [(n, y) => `「${n}」は、どの節気の候？`, (n, y) => `「${n}」（${y}）がある節気は？`, (n, y) => `候「${n}」は、どの節気のころ？`])),
    A("jun", 1, "narabi", "節気の並び（次）", "表の並びは、立春から大寒まで順です。", "表では、立春・雨水・啓蟄・春分・清明・穀雨…の順に並びます。",
      NL + "二十四節気を立春から大寒まで順に並べています。",
      nameQ((R) => { const x = ri(R, 0, N - 2), s = ri(R, 0, 2), a = NEXT(x); return { a, ex: x, p: NEXT(a), q: [`表の並びで、${TERMS[x]}の次の節気は？`, `${TERMS[x]}の次にくる節気は？`, `${TERMS[x]}のすぐ後の節気は？`][s], v: `${x}.${s}` }; })),
    A("mae", 1, "narabi", "節気の並び（前）", "表の並びは、立春から大寒まで順です。", "1つ前にもどります。立春の前は、表にはありません。",
      NL + "二十四節気を立春から大寒まで順に並べています。",
      nameQ((R) => { const x = ri(R, 1, N - 1), s = ri(R, 0, 2), a = PREV(x); return { a, ex: x, p: PREV(a), q: [`表の並びで、${TERMS[x]}の前の節気は？`, `${TERMS[x]}のすぐ前の節気は？`, `${TERMS[x]}の1つ前にある節気は？`][s], v: `${x}.${s}` }; })),
    // ---- むずかしい ----
    A("ko3", 2, "ko", "名前だけから節気", HOW, KEY,
      NL + "二十四節気を3つに分けた候に、名前とよみがあります。",
      koQ("ko", [(n, y) => `「${n}」は、どの節気のころ？`, (n, y) => `候「${n}」。どの節気の候？`, (n, y) => `「${n}」が入る節気は？`])),
    F("sho", 2, "節気の中の候", "節気の中に、3つの候が順にあります。", "初候・次候・末候の順に、表の同じ行に並びます。",
      NL + "1つの節気に、初候・次候・末候の3つの候を並べています。",
      (R, lv) => { const i = ri(R, 0, M - 1), a = Math.floor(i / 3), pos = i % 3, si = ri(R, 0, 2), sib = [0, 1, 2].map((p) => a * 3 + p).filter((x) => x !== i), rest = KO.map((_, x) => x).filter((x) => Math.floor(x / 3) !== a), ds = [...sib, ...pickN(R, rest, 1)];
        return { type: "fact", media: MEDIA.sho, q: [`${TERMS[a]}の${POS[pos]}は？`, `${TERMS[a]}の${NTH[pos]}の候（${POS[pos]}）は？`, `節気「${TERMS[a]}」の${POS[pos]}にあたる候は？`][si], opts: shuffle(R, [i, ...ds]).map(nm), ans: nm(i), rev: false, v: `${i}:${si}:${ds.join(".")}` }; }),
    F("tsugi", 2, "候の並び（次）", "表の並びは、初候・次候・末候と節気を順に進みます。", "節気の末候の次は、次の節気の初候です。",
      NL + "候を節気の順、初候・次候・末候の順に並べています。",
      (R, lv) => { const i = ri(R, 0, M - 2), si = ri(R, 0, 2), ws = KO.map((_, x) => x).filter((x) => x !== i && x !== i + 1), ds = pickN(R, ws, 3);
        return { type: "fact", media: MEDIA.narabi, q: [`表の並びで、「${KO[i][0]}」の次の候は？`, `「${KO[i][0]}」のすぐ後の候は？`, `候「${KO[i][0]}」（${KO[i][1]}）の次にくる候は？`][si], opts: shuffle(R, [i + 1, ...ds]).map(nm), ans: nm(i + 1), rev: false, v: `${i}:${si}:${ds.join(".")}` }; }),
    F("hange", 2, "いまも残る候", "雑節にもなっている候があります。", "半夏生は、いまも雑節として残っている例外的な候です。",
      NL + "半夏生は、いまも雑節として残っている例外的な候としています。",
      fact(["七十二候のうち、いまも雑節として残っている例外的な候は？", "雑節としていまも残っている候は？", "候であり、いまも雑節にもなっているのは？"], "半夏生", ["乃東枯", "菖蒲華", "蟷螂生", "腐草為蛍", "梅子黄", "温風至"])),
    F("kusare", 2, "最後まで残った候", "宝暦暦で、非科学的な内容はほぼなくなりました。", "宝暦暦では概ね非科学的な内容がなくなりましたが、腐草為蛍は最後まで残りました。",
      NL + "宝暦暦で概ね非科学的な内容がなくなったものの、腐草為蛍は最後まで残ったとしています。",
      fact(["宝暦暦のあとも、最後まで残った非科学的な内容の候は？", "非科学的な内容の候のうち、最後まで残ったのは？", "宝暦暦で概ねなくなった中で、最後まで残った候は？"], "腐草為蛍", ["蚯蚓出", "雉始雊", "鶏始乳", "熊蟄穴", "鷹乃学習", "蟷螂生"])),
    F("matsu", 2, "候の呼び名", "初候・次候の、次の呼び名です。", "1つの節気の候は、初候・次候・末候と呼びます。",
      NL + "節気の3つの候を、初候・次候・末候と呼んでいます。",
      fact(["節気の初候・次候のあとの、3つめの候の呼び名は？", "初候・次候と続く、3つめの候は何と呼ぶ？", "節気の3つめの候を、表では何と呼ぶ？"], "末候", ["三候", "終候", "後候", "尾候"])),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end
  // 1問を作る。tag は「種類|種」（例 "ko2|2026-12-07:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv), grp = p.grp || null;
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, ...p, grp, gwhy: grp ? p.gwhy || GRP_WHY[grp] : "", src: [...new Set([...k.src, ...(grp ? GSRC[grp] : [])])].map((s) => SRC[s]) };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // 上級が前の日の上級と同じ種類にならないようにする（2026-12-22 ブラッシュアップ。上級の38〜56%が前の日と同じ種類だった）。
  // HARD_FROM 以降の日だけ：今日のむずかしい1問を「前の日の上級に出た種類」から選び（上級から外れる）、上級3問は前の日の上級に出ていない種類から先に選ぶ。
  // HARD_FROM より前の日は、これまでの選び方のまま（過去の日の問題を変えない）。前の日の上級は HARD_FROM から順に求めて覚える
  const HARD_FROM = "2026-12-26", hardMemo = new Map();
  const isNew = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= HARD_FROM;
  const dayBefore = (date) => new Date(Date.parse(date) - 864e5).toISOString().slice(0, 10);
  function oldDaily(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function oldHard(date) {
    const dh = oldDaily(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h;
  }
  // 今日のむずかしい1問（前の日の上級の種類から）と、今日の上級3問（前の日の上級に出ていない種類から先に）
  const newDh = (date, pv) => pickN(rng(seedOf("dh:" + date)), pv, 1)[0];
  const newHard = (date, pv, dh) => {
    const R = rng(seedOf("hard:" + date)), pool = kindsOf(2).filter((x) => x !== dh);
    return [...pickN(R, pool.filter((x) => !pv.includes(x)), 3), ...pickN(R, pool.filter((x) => pv.includes(x)), 3)].slice(0, 3);
  };
  // 上級の種類（前の日から順に求める。深い再帰にしないよう、まだ覚えていない日を HARD_FROM の側へたどってから順に進める）
  function hardKinds(date) {
    if (!isNew(date)) return oldHard(date);
    if (!hardMemo.has(date)) {
      const todo = []; let d = date;
      while (isNew(d) && !hardMemo.has(d)) { todo.push(d); d = dayBefore(d); }
      let pv = isNew(d) ? hardMemo.get(d) : oldHard(d);
      for (let i = todo.length - 1; i >= 0; i--) { pv = newHard(todo[i], pv, newDh(todo[i], pv)); hardMemo.set(todo[i], pv); }
    }
    return hardMemo.get(date);
  }
  function dailyTags(date) {
    if (!isNew(date)) return oldDaily(date);
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), pv = hardKinds(dayBefore(date));
    return [...e, ...n, newDh(date, pv)].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) { return hardKinds(date).map((id, i) => `${id}|${date}:h${i}`); }

  const NNK = { KINDS, BY, GROUPS, GRP_WHY, GSRC, LV, SRC, TERMS, ORGS: TERMS, KO, POS, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = NNK; else root.NNK = NNK;
})(typeof self !== "undefined" ? self : this);
