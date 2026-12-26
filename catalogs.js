"use strict";

module.exports = [
  {
    slug: "bad-foods",
    tab: "ハズレ飯",
    lead: "一口で伝わる",
    title: "ハズレ飯図鑑",
    intro: "試して後悔した、食材の組み合わせを集めました。",
    name: "combination", note: "comment", rating: "regret",
    fields: { combination: "食材の組み合わせ", regret: "後悔度", comment: "食べた感想" },
    examples: [
      { combination: "プリン＋しょうゆ", regret: 4, comment: "カラメルだと思って口に入れたらしょっぱかった。" },
      { combination: "納豆＋バニラアイス", regret: 5, comment: "糸を引くアイス。スプーンをどこで離せばいいのか分からない。" },
      { combination: "みかん＋牛乳", regret: 2, comment: "一口目はフルーツ牛乳。あとから酸っぱさだけが残った。" },
      { combination: "ポテトチップス＋あんこ", regret: 3, comment: "甘じょっぱさを期待したけど、あんこの水分でパリパリ感が消えた。" },
      { combination: "白ごはん＋ラムネ", regret: 5, comment: "口の中でごはんがシュワシュワする。お茶漬けには戻れない。" },
      { combination: "ヨーグルト＋わさび", regret: 4, comment: "まろやかになると思ったのに、つんと鼻にくる瞬間が遅れただけだった。" }
    ]
  },
  {
    slug: "challenges",
    tab: "縛りプレイ",
    lead: "ゲームの",
    title: "縛りプレイ図鑑",
    intro: "いつものゲームに、ひとつだけ新しいルールを。",
    name: "game", note: "rule", rating: "difficulty",
    fields: { game: "ゲーム名", rule: "縛りルール", difficulty: "難易度" },
    examples: [
      { game: "マインクラフト", rule: "食料は釣った魚だけで3日間過ごす。", difficulty: 3 },
      { game: "将棋", rule: "相手から取った駒を一度も打たずに勝つ。", difficulty: 5 },
      { game: "テトリス", rule: "ブロックを一度も回転させずに10列消す。", difficulty: 4 },
      { game: "しりとり", rule: "食べ物の名前だけで20回続ける。", difficulty: 2 },
      { game: "どうぶつの森", rule: "釣りだけで家のローンを1回分返す。", difficulty: 3 },
      { game: "トランプの神経衰弱", rule: "カードをめくるたびに、前にめくったカードの数字を声に出す。", difficulty: 1 }
    ]
  },
  {
    slug: "inventions",
    tab: "ボツ発明",
    lead: "アイデアはよかった？",
    title: "ボツになった発明展",
    intro: "世に出なかった発明の仕組みと、惜しかった理由。",
    name: "name", note: "mechanism",
    fields: { name: "発明名", mechanism: "仕組み", rejectionReason: "ボツになった理由" },
    examples: [
      { name: "布団を巻き取る目覚まし", mechanism: "アラームを止めないと布団を巻き取る。", rejectionReason: "冬は寒すぎて試作品の電源を切られた。" },
      { name: "全自動わりばし割り機", mechanism: "カメラで割れ目を見つけ、左右均等に引っ張る。", rejectionReason: "起動に3分かかり、カップ麺が先にできた。" },
      { name: "先回りする傘", mechanism: "雨雲の方向に自動で傘が傾く。", rejectionReason: "風向きが変わると持ち主だけがぬれる。" },
      { name: "しゃべる消しゴム", mechanism: "文字を消すと正しい答えを読み上げる。", rejectionReason: "試験会場に持ち込めなかった。" },
      { name: "迷子防止スリッパ", mechanism: "片方をたたくと、もう片方が大きな音を出す。", rejectionReason: "たいてい両方なくしていた。" },
      { name: "充電式の砂時計", mechanism: "砂が落ちきるとモーターで上下が反転する。", rejectionReason: "いつ時間が来たのか誰も気づかなかった。" }
    ]
  }
];
