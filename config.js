const CONFIG = {
    // ===== Google Fonts =====
    // 使用するフォントを変えた場合はこのURLも合わせて更新する
    // （Google Fonts: https://fonts.google.com/ でURLを取得）
    GOOGLE_FONTS_URL: 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Kaisei+HarunoUmi&family=UoqMunThenKhung&family=Yuji+Mai&family=Inconsolata:wght@400;700&display=swap',

    // ===== 表示 =====
    NUM_COLS: 10,             // スコアボードに表示するイニング列数（延長はこの列数でループ）
    AUTO_SPEED_MS: 400,       // 自動表示モードで1イニング表示するごとの待機時間（ミリ秒）
    HISTORY_INNING_COUNT: 3,  // 勝ち上がり履歴でイニング詳細テーブルを表示する直近試合数
    MAX_TEAM_NAME_LEN: 4,     // スコアボード・イニングテーブルで使う略称の最大文字数

    // ===== スコアボード =====
    SB_COL_INNING_W: 88,      // 各イニング列の幅（px）
    SB_COL_R_W: 120,          // 合計得点（R）列の幅（px）
    FONT_SIZE_TEAM: '4.5rem', // スコアボードのチーム名フォントサイズ
    FONT_SIZE_SCORE: '5rem',  // スコアボードの得点フォントサイズ

    // ===== × マーカー（逆転サヨナラ勝ち表示） =====
    WX_FONT_SIZE:    '1.2em',  // イニングテーブル内の × のフォントサイズ（親要素比）
    WX_TOP:          '0.15em', // イニングテーブル内の × の縦位置調整（下げる方向が正）
    WX_SB_FONT_SIZE: '0.75em', // スコアボード内の × のフォントサイズ（親要素比）
    WX_SB_TOP:       '0.2em',  // スコアボード内の × の縦位置調整

    // ===== シミュレーション =====
    CALC_PROB_BASE: 71,   // 得点確率の計算基準値（(基準値 - 能力差) / 100 が得点確率）
    CALC_PROB_MAX: 0.999, // 得点確率の上限（1.0 にならないようにするためのキャップ）

    // ===== フォント =====
    FONT_UI:        "'Yu Mincho','Orbitron', 'Courier New', monospace",    // UIベース（ボタン・ラベル等）
    FONT_TEAM_NAME: "'Yuji Mai', sans-serif",                  // スコアボードのチーム名
    FONT_SCORE:     "'UoqMunThenKhung', monospace",            // スコアボードの得点数字
    FONT_INNING:    "'Yu Mincho','Inconsolata', 'Courier New', monospace", // イニングテーブルの数字
    FONT_RESULT:    "'Yu Mincho','Inconsolata', sans-serif",               // 試合結果行のテキスト
    FONT_BULK:      "'Courier New', monospace",                // 一括入力テキストエリア

    // ===== カラー：背景 =====
    COLOR_BG_BODY:       '#191818', // ページ全体の背景色
    COLOR_BG_SCOREBOARD: '#0d0d0d', // スコアボードパネルの背景色
    COLOR_BG_PANEL:      '#161616', // 設定・結果パネルの背景色

    // ===== カラー：勝敗バッジ・ブロック =====
    COLOR_WIN_BG:      '#1a3d2a', // 勝利バッジの背景色
    COLOR_WIN_TEXT:    '#4a8',    // 勝利バッジの文字色
    COLOR_WIN_BORDER:  '#4a8',    // 勝利試合ブロックの左ボーダー色
    COLOR_LOSE_BG:     '#3d1a1a', // 敗北バッジの背景色
    COLOR_LOSE_TEXT:   '#a44',    // 敗北バッジの文字色
    COLOR_LOSE_BORDER: '#a44',    // 敗北試合ブロックの左ボーダー色
    COLOR_DRAW_BG:     '#2a2a2a', // 引き分けバッジの背景色
    COLOR_DRAW_TEXT:   '#999',    // 引き分けバッジの文字色
    COLOR_DRAW_BORDER: '#777',    // 引き分け試合ブロックの左ボーダー色
};

// 上記の設定値を CSS 変数として <html> 要素に適用し、Google Fonts を動的に読み込む
(function() {
    // Google Fonts を動的に読み込む（フォントを変えた場合は GOOGLE_FONTS_URL を更新）
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = CONFIG.GOOGLE_FONTS_URL;
    document.head.appendChild(link);

    const r = document.documentElement;
    r.style.setProperty('--font-ui',        CONFIG.FONT_UI);
    r.style.setProperty('--font-team-name', CONFIG.FONT_TEAM_NAME);
    r.style.setProperty('--font-score',     CONFIG.FONT_SCORE);
    r.style.setProperty('--font-inning',    CONFIG.FONT_INNING);
    r.style.setProperty('--font-result',    CONFIG.FONT_RESULT);
    r.style.setProperty('--font-bulk',      CONFIG.FONT_BULK);

    r.style.setProperty('--font-size-team',  CONFIG.FONT_SIZE_TEAM);
    r.style.setProperty('--font-size-score', CONFIG.FONT_SIZE_SCORE);

    r.style.setProperty('--wx-font-size',    CONFIG.WX_FONT_SIZE);
    r.style.setProperty('--wx-top',          CONFIG.WX_TOP);
    r.style.setProperty('--wx-sb-font-size', CONFIG.WX_SB_FONT_SIZE);
    r.style.setProperty('--wx-sb-top',       CONFIG.WX_SB_TOP);

    r.style.setProperty('--color-bg-body',       CONFIG.COLOR_BG_BODY);
    r.style.setProperty('--color-bg-scoreboard', CONFIG.COLOR_BG_SCOREBOARD);
    r.style.setProperty('--color-bg-panel',      CONFIG.COLOR_BG_PANEL);

    r.style.setProperty('--color-win-bg',      CONFIG.COLOR_WIN_BG);
    r.style.setProperty('--color-win-text',    CONFIG.COLOR_WIN_TEXT);
    r.style.setProperty('--color-win-border',  CONFIG.COLOR_WIN_BORDER);
    r.style.setProperty('--color-lose-bg',     CONFIG.COLOR_LOSE_BG);
    r.style.setProperty('--color-lose-text',   CONFIG.COLOR_LOSE_TEXT);
    r.style.setProperty('--color-lose-border', CONFIG.COLOR_LOSE_BORDER);
    r.style.setProperty('--color-draw-bg',     CONFIG.COLOR_DRAW_BG);
    r.style.setProperty('--color-draw-text',   CONFIG.COLOR_DRAW_TEXT);
    r.style.setProperty('--color-draw-border', CONFIG.COLOR_DRAW_BORDER);
})();
