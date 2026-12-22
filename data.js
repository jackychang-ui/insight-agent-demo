/* 示範資料。報告內容、公司、專案、論文與節目全部虛構。 */
const TODAY = '2026-12-22';

const STATUS = {
  QUEUED: ['等待中', 'gray', '○'], RUNNING: ['執行中', 'blue', '◐'], COMPLETED: ['完成', 'green', '✓'],
  PARTIAL_SUCCESS: ['部分完成', 'yellow', '!'], FAILED: ['失敗', 'red', '✕'], CANCELLED: ['已取消', 'gray', '–'],
  TIMEOUT: ['逾時', 'orange', '!'], BUDGET_EXCEEDED: ['超過預算', 'orange', '!'],
};

const WEIGHTS = { innovation: ['技術創新', 20], impact: ['市場影響', 20], relevance: ['主題相關', 20], practical: ['應用價值', 10], recency: ['時效', 15], trust: ['來源可信度', 15] };

const PROVIDERS = [
  { id: 'p1', name: '正式 AI 服務', url: 'https://api.openai.com/v1', note: '', key: '••••••••3f9a', active: true, tested: '12/22 08:40',
    caps: { 一般生成: 'ok', 'Structured Output': 'ok', 'Function Calling': 'ok' },
    models: [['示範分析模型', '0.10', '0.50'], ['示範報告模型', '0.75', '4.50']] },
  { id: 'p2', name: 'Sub2API（僅測試）', url: 'https://gateway.example.com/v1', note: '只用於測試', key: '••••••••71c2', active: false, tested: '12/20 16:12',
    caps: { 一般生成: 'ok', 'Structured Output': 'no', 'Function Calling': 'unknown' },
    models: [['自訂模型 A', null, null]] },
];

/* 各類型的專屬設定，全部可在網頁修改。頻道與節目皆為虛構。 */
const SOURCE_DEFAULTS = { rankBy: 'growth', topics: [], lang: '不限', cats: ['cs.AI'], authors: '', ytMode: 'channel', channels: [], order: '發布時間', podMode: 'follow', shows: [], genres: ['科技', '商業'] };
const SOURCE_OPTIONS = {
  s7: { topics: ['ai-agents', 'llm', 'marketing-automation'] }, s8: { rankBy: 'trending' }, s9: { cats: ['cs.AI', 'cs.CL'] },
  s10: { channels: ['@demo-ai-lab', '@demo-marketing-tech', '@demo-builders'] }, s11: { podMode: 'chart' },
};
const PODCASTS = [['示範科技節目', '科技'], ['示範商業節目', '商業'], ['示範行銷節目', '商業'], ['示範 AI 週報', '科技'], ['示範創業對談', '商業']];

const SOURCES = [
  ['OpenAI News', 'RSS', '新聞', 'https://openai.com/news/rss.xml', '每 2 小時', 20, 'ok', '08:00'],
  ['Anthropic News', '靜態 HTML', '新聞', 'https://www.anthropic.com/news', '每 2 小時', 20, 'off', '—', '', '條款待確認'],
  ['Google AI Blog', 'RSS', '新聞', 'https://blog.google/innovation-and-ai/technology/ai/rss/', '每 2 小時', 20, 'ok', '08:00'],
  ['Hugging Face Blog', 'RSS', '新聞', 'https://huggingface.co/blog/feed.xml', '每 2 小時', 20, 'ok', '08:00'],
  ['TechCrunch AI', 'RSS', '新聞', 'https://techcrunch.com/category/artificial-intelligence/feed/', '每 2 小時', 20, 'ok', '08:00', '', '條款待確認'],
  ['Hacker News', 'REST API', '新聞', 'https://hn.algolia.com/api/v1/search_by_date', '每 2 小時', 20, 'ok', '08:00'],
  ['GitHub 前十大：AI 專案', 'GitHub', 'GitHub', 'https://api.github.com/search/repositories', '每 6 小時', 10, 'ok', '06:00'],
  ['GitHub Trending', 'GitHub', 'GitHub', 'https://github.com/trending', '每 6 小時', 10, 'off', '—', '', '條款待確認'],
  ['arXiv：cs.AI、cs.CL', 'arXiv', '論文', 'https://export.arxiv.org/api/query', '每 12 小時', 50, 'ok', '06:00'],
  ['YouTube 追蹤頻道', 'YouTube', '影音', 'https://www.youtube.com/feeds/videos.xml', '每 6 小時', 15, 'ok', '06:00'],
  ['熱門 Podcast：台灣節目榜', 'Podcast', '影音', 'https://rss.marketingtools.apple.com/api/v2/tw/podcasts/top/100/podcasts.json', '每日', 100, 'ok', '06:00'],
  ['示範產業網站', '靜態 HTML', '新聞', 'https://news.example.com/ai', '每 2 小時', 20, 'bad', '昨天 22:00', '取得網頁成功，但解析到 0 筆。網站版面可能已改變，請檢查解析設定。'],
].map((s, i) => ({ id: 's' + (i + 1), name: s[0], type: s[1], group: s[2], url: s[3], freq: s[4], limit: s[5], health: s[6], last: s[7], error: s[8] || '', flag: s[9] || '', keywords: '', ...SOURCE_DEFAULTS, ...(SOURCE_OPTIONS['s' + (i + 1)] || {}) }));

const allSrc = SOURCES.filter(s => s.health !== 'off').map(s => s.id);
const mkAgent = (id, name, desc, prompt, sources, schedule, next, active) => ({
  id, name, desc, prompt, sources, schedule, next, active, model: '示範分析模型', reportModel: '示範報告模型', marketing: true,
  mode: 'Workflow', recipients: 'marketing@example.com', tokenTask: 300000, tokenDay: 600000, costMonth: 10, calls: 30, timeout: 900,
  caps: { news: 8, github: 10, paper: 5, youtube: 3, podcast: 5 },
  weights: Object.fromEntries(Object.entries(WEIGHTS).map(([k, v]) => [k, v[1]])),
});
const AGENTS = [
  mkAgent('a1', '每日 AI 綜合情報', '彙整所有來源，提供行銷與產品團隊每日重點。', '關注生成式 AI、AI Agent、模型發布、開發工具與企業應用。\n優先選擇能用於行銷內容、客戶溝通或競品觀察的資訊。\n降低融資傳聞、人事異動與純觀點文章的分數。', allSrc, '每日 09:00', '12/23（三）09:00', true),
  mkAgent('a2', 'GitHub 熱門專案', '每週整理值得介紹的開源 AI 專案。', '找出適合製作教學文章或社群貼文的開源 AI 專案。', ['s7'], '每週一 09:30', '12/28（一）09:30', true),
  mkAgent('a3', 'AI 新聞監測', '只追蹤新聞，適合需要午間更新的團隊。', '關注主要 AI 廠商的產品與價格變化。', ['s1', 's3', 's4', 's5', 's6', 's12'], '平日 13:00', '—', false),
  mkAgent('a4', 'arXiv 論文研究', '每週挑選有實作價值的論文。', '優先選擇有開源程式碼與明確應用的論文。', ['s9'], '每週一 10:00', '—', false),
];

const item = (section, title, summary, fields, marketing, source, date, sc, extra = {}) => ({ section, title, summary, fields, marketing, source, date, scores: sc && Object.fromEntries(Object.keys(WEIGHTS).map((k, i) => [k, sc[i]])), ...extra });
const REPORT_ITEMS = [
  item('news', '示範公司甲推出可自行規劃行銷活動的 AI Agent', '產品可依預算與目標客群提出活動企劃、文案與排程，並由人員逐步核准後執行。目前開放企業客戶試用，正式價格尚未公布。',
    [['為什麼重要', 'AI 工具從產生文案，延伸到規劃整個活動流程。'], ['潛在影響', '行銷團隊的工作重心可能轉向審核與策略。']],
    '可製作「AI 企劃與人工企劃怎麼分工」比較文，主打人員核准機制。', '示範新聞來源 A', '2026-12-22', [82, 86, 95, 84, 100, 90], { more: 3, updated: true }),
  item('news', '示範公司乙調降小型模型價格，並延長可處理的內容長度', '小型模型的輸入價格調降，同時可一次讀取更長的文件。官方表示適合大量摘要與客服分類。',
    [['為什麼重要', '大量文字處理的成本門檻降低。'], ['潛在影響', '客服、內容分類等低單價應用更容易導入。']],
    '以「同樣預算能多處理多少內容」為題，製作成本試算圖。', '示範新聞來源 B', '2026-12-21', [60, 84, 88, 90, 85, 90], { more: 1 }),
  item('news', '調查：企業導入 AI 時最在意資料是否外流', '受訪企業將資料安全列為首要考量，其次是準確度與成本。報導未提供完整問卷與抽樣方式。',
    [['為什麼重要', '反映企業客戶採購前的主要疑慮。'], ['潛在影響', '資安說明可能成為銷售流程的必要文件。']],
    '把資料保存與權限說明移到產品頁前段，回應採購疑慮。', '示範新聞來源 C', '2026-12-21', [35, 74, 86, 80, 85, 70]),
  item('news', '示範平台丙開始標示 AI 產生的廣告素材', '平台將在廣告資訊中顯示素材是否由 AI 產生，廣告主需在上傳時自行申報。',
    [['為什麼重要', '廣告素材的製作與審查流程需要調整。'], ['潛在影響', null]],
    '提前盤點現有素材，整理一份內部申報檢查表。', '示範新聞來源 A', '2026-12-20', [30, 78, 84, 78, 60, 70]),
  item('github', 'demo-org/campaign-agent', '以可審核的步驟產生行銷活動企劃，支援自訂品牌語氣與核准流程。',
    [['功能', '活動企劃、文案草稿、核准紀錄'], ['技術堆疊', 'TypeScript'], ['熱門原因', null], ['實際應用', '可作為內部企劃工具的參考架構。']],
    '適合寫成「開源工具實測」系列文章。', 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [72, 66, 94, 88, 85, 90], { rank: 1, stars: 4820, gain: 1260, lang: 'TypeScript', isNew: true }),
  item('github', 'demo-labs/doc-reader', '將長文件整理成附出處的摘要，每段結論都能連回原文位置。',
    [['功能', '文件摘要、出處標示'], ['技術堆疊', 'Python'], ['熱門原因', null], ['實際應用', '整理競品白皮書與研究報告。']],
    null, 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [68, 58, 80, 86, 60, 90], { rank: 2, stars: 2316, gain: 940, lang: 'Python', isNew: true }),
  item('github', 'demo-org/agent-kit', '建立 AI Agent 的小型框架，內建步數與費用上限。',
    [['功能', '工具呼叫、費用控管'], ['技術堆疊', 'TypeScript'], ['熱門原因', null], ['實際應用', '內部自動化工具的基礎。']],
    '說明「如何控制 AI 費用」時可作為實例。', 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [70, 64, 90, 82, 60, 90], { rank: 3, stars: 12840, gain: 815, lang: 'TypeScript', isNew: false }),
  item('github', 'demo-studio/ad-copy-eval', '比較多個模型的廣告文案品質，輸出評分表。',
    [['功能', '文案評比、批次測試'], ['技術堆疊', 'Python'], ['熱門原因', null], ['實際應用', '挑選文案模型前的測試。']],
    '以同一商品測試各模型，公開比較結果。', 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [60, 58, 92, 84, 85, 90], { rank: 4, stars: 1190, gain: 702, lang: 'Python', isNew: true }),
  item('github', 'demo-labs/zh-tw-corpus-tools', '繁體中文語料清理與用語轉換工具。',
    [['功能', '用語轉換、文字清理'], ['技術堆疊', 'Python'], ['熱門原因', null], ['實際應用', '檢查文案是否混入非台灣用語。']],
    '可作為在地化內容的檢查工具介紹。', 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [52, 54, 84, 80, 60, 90], { rank: 5, stars: 3075, gain: 566, lang: 'Python', isNew: false }),
  item('github', 'demo-org/prompt-registry', '集中管理提示詞版本，並記錄每次修改的效果。',
    [['功能', '版本管理、效果比較'], ['技術堆疊', 'Go'], ['熱門原因', null], ['實際應用', '團隊共用提示詞。']],
    null, 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [55, 52, 82, 80, 60, 90], { rank: 6, stars: 2688, gain: 498, lang: 'Go', isNew: false }),
  item('github', 'demo-studio/slide-maker', '從大綱產生可編輯的簡報檔。',
    [['功能', '簡報產生、版型套用'], ['技術堆疊', 'TypeScript'], ['熱門原因', null], ['實際應用', '快速製作提案初稿。']],
    '製作「十分鐘完成提案簡報」教學。', 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [54, 60, 80, 82, 60, 90], { rank: 7, stars: 5410, gain: 455, lang: 'TypeScript', isNew: false }),
  item('github', 'demo-labs/voice-notes', '在本機將會議錄音轉成重點摘要。',
    [['功能', '語音轉文字、摘要'], ['技術堆疊', 'Rust'], ['熱門原因', null], ['實際應用', '整理訪談與會議內容。']],
    null, 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [62, 56, 70, 80, 60, 90], { rank: 8, stars: 7922, gain: 431, lang: 'Rust', isNew: false }),
  item('github', 'demo-org/local-gateway', '以單一介面連接多家 AI 服務，並記錄用量。',
    [['功能', '用量統計、服務切換'], ['技術堆疊', 'Go'], ['熱門原因', null], ['實際應用', '集中管理 AI 費用。']],
    null, 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [50, 58, 74, 78, 60, 90], { rank: 9, stars: 9034, gain: 388, lang: 'Go', isNew: false }),
  item('github', 'demo-studio/trend-board', '將多個 RSS 來源整理成趨勢看板。',
    [['功能', 'RSS 彙整、看板'], ['技術堆疊', 'TypeScript'], ['熱門原因', null], ['實際應用', '競品與產業動態追蹤。']],
    '可與本平台的做法比較，寫成選型文章。', 'GitHub・近 7 天 Star 增長榜', '2026-12-22', [48, 50, 88, 76, 60, 90], { rank: 10, stars: 1544, gain: 342, lang: 'TypeScript', isNew: true }),
  item('paper', '讓語言模型在回答前先檢查引用來源（示範論文）', '論文提出先驗證來源再產生答案的流程，並在作者自建的測試集上減少錯誤引用。',
    [['研究重點', '降低錯誤引用'], ['主要創新', '將來源檢查獨立為產生前的步驟'], ['實作價值', '可用於內容查核流程'], ['推薦程度', '推薦']],
    '可延伸為「AI 文案如何查證」的知識型內容。', 'arXiv 示範資料', '2026-12-21', [84, 60, 82, 76, 85, 90]),
  item('paper', '以少量樣本調整品牌語氣的方法比較（示範論文）', '比較三種讓模型模仿指定寫作風格的方法。摘要未說明中文表現。',
    [['研究重點', '寫作風格控制'], ['主要創新', '以相同條件比較三種方法'], ['實作價值', '可作為品牌語氣設定的參考'], ['推薦程度', '選讀']],
    '用自家品牌文案做小型測試，分享前後對照。', 'arXiv 示範資料', '2026-12-19', [66, 50, 88, 74, 60, 90]),
  item('media', '小型團隊如何安排 AI 內容流程（示範影片）', '影片描述列出選題、草稿、查證與發布四個階段，並附上各段時間標記。', [], '可參考四階段架構規劃自家教學影片。', 'YouTube・示範頻道', '2026-12-21', null, { basis: '僅根據影片標題及描述分析' }),
  item('media', '與行銷主管談 AI 導入（示範單集）', '節目描述提到導入順序、團隊訓練與成效衡量三個主題，未提供逐字稿。', [], '整理成「導入 AI 的三個順序」圖文。', 'Podcast・示範商業節目', '2026-12-20', [40, 52, 86, 68, 60, 70], { chart: 18, genre: '商業', isNew: true, basis: '僅根據節目描述分析' }),
  item('media', '本週 AI 產品回顧（示範單集）', '節目描述列出五項 AI 產品更新，並附上各段時間標記。', [], null, 'Podcast・示範科技節目', '2026-12-21', [52, 58, 88, 64, 85, 70], { chart: 41, genre: '科技', isNew: true, basis: '僅根據節目描述分析' }),
  item('media', '小品牌如何經營自己的內容（示範單集）', '節目描述提到選題、固定產出與社群互動，沒有說明是否使用 AI。', [], '可延伸討論哪些步驟適合交給 AI。', 'Podcast・示範行銷節目', '2026-12-18', [30, 48, 70, 74, 40, 70], { chart: 63, genre: '商業', isNew: false, basis: '僅根據節目描述分析' }),
].map((x, i) => ({ id: 'i' + (i + 1), ...x }));
const total = (it, w) => it.scores ? Math.round(Object.keys(WEIGHTS).reduce((n, k) => n + it.scores[k] * (w ? w[k] : WEIGHTS[k][1]), 0) / 100) : null;

const HIGHLIGHTS = [
  ['AI 行銷工具開始涵蓋整個活動流程，但仍保留人員核准。', ['i1', 'i5']],
  ['小型模型降價，大量內容處理的成本門檻降低。', ['i2']],
  ['資料安全與 AI 素材標示，成為企業溝通時需要先回答的問題。', ['i3', 'i4']],
];
const TRENDS = [
  ['產業變化', '工具的競爭重點由「產生內容」轉向「可審核的流程」。', ['i1', 'i5']],
  ['值得追蹤', 'AI 廣告素材的標示規則，以及其他平台是否跟進。', ['i4']],
  ['對行銷的影響', '優先準備素材申報流程與資料安全說明。', ['i3', 'i4']],
  ['對產品的影響', '在產生內容的功能旁加入核准與出處。', ['i1', 'i15']],
  ['對研發的影響', '評估以小型模型處理初步分類，降低費用。', ['i2']],
];

/* 最近 30 天用量：每日綜合 Agent 加上每週一的 GitHub Agent。費用依示範單價計算。 */
const DAYS = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 11, 22 - 29 + i)), dow = d.getUTCDay();
  const wob = ((i * 37) % 23) / 23, base = dow === 0 || dow === 6 ? 0.62 : 0.93, f = base + wob * 0.16;
  const mk = (aIn, aOut, bIn, bOut) => ({ input: aIn + bIn, output: aOut + bOut, tokens: aIn + aOut + bIn + bOut, cost: (aIn * .1 + aOut * .5 + bIn * .75 + bOut * 4.5) / 1e6 });
  const daily = mk(Math.round(115000 * f), Math.round(24000 * f), Math.round(35500 * f), Math.round(16000 * f));
  const weekly = dow === 1 ? mk(9000, 1500, 9500, 4200) : null;
  return { date: d.toISOString().slice(0, 10), daily, weekly, tokens: daily.tokens + (weekly ? weekly.tokens : 0), cost: daily.cost + (weekly ? weekly.cost : 0) };
});

const day = n => DAYS[DAYS.length - 1 - n];
const RUNS = [
  { no: 1042, agent: 'a1', status: 'PARTIAL_SUCCESS', trigger: '排程', start: '12/22 09:00', dur: '3 分 12 秒', collected: 214, dedup: 187, scored: 183, kept: 20, calls: 15, use: { ...day(0).daily }, report: 'r1', error: '示範產業網站解析到 0 筆，本次報告未包含此來源。' },
  { no: 1041, agent: 'a2', status: 'COMPLETED', trigger: '排程', start: '12/21 09:30', dur: '41 秒', collected: 10, dedup: 10, scored: 10, kept: 10, calls: 4, use: day(1).weekly, report: 'r2' },
  { no: 1040, agent: 'a1', status: 'COMPLETED', trigger: '排程', start: '12/21 09:00', dur: '3 分 05 秒', collected: 221, dedup: 194, scored: 190, kept: 24, calls: 16, use: day(1).daily, report: 'r3' },
  { no: 1039, agent: 'a1', status: 'COMPLETED', trigger: '排程', start: '12/20 09:00', dur: '2 分 20 秒', collected: 143, dedup: 126, scored: 122, kept: 18, calls: 12, use: day(2).daily, report: 'r4' },
  { no: 1038, agent: 'a1', status: 'COMPLETED', trigger: '手動', start: '12/19 14:22', dur: '0.4 秒', collected: 0, dedup: 0, scored: 0, kept: 0, calls: 0, use: { tokens: 0, input: 0, output: 0, cost: 0 }, noNew: true },
  { no: 1037, agent: 'a1', status: 'COMPLETED', trigger: '排程', start: '12/19 09:00', dur: '2 分 31 秒', collected: 151, dedup: 133, scored: 129, kept: 19, calls: 12, use: day(3).daily, report: 'r5' },
];
const REPORTS = [
  { id: 'r1', run: 1042, agent: 'a1', title: '每日 AI 情報摘要', date: '2026-12-22', count: 20, full: true },
  { id: 'r2', run: 1041, agent: 'a2', title: 'GitHub 熱門專案週報', date: '2026-12-21', count: 10 },
  { id: 'r3', run: 1040, agent: 'a1', title: '每日 AI 情報摘要', date: '2026-12-21', count: 24 },
  { id: 'r4', run: 1039, agent: 'a1', title: '每日 AI 情報摘要', date: '2026-12-20', count: 18 },
  { id: 'r5', run: 1037, agent: 'a1', title: '每日 AI 情報摘要', date: '2026-12-19', count: 19 },
];

const TOOLS = [['search_news', '搜尋已綁定的新聞來源'], ['fetch_rss', '讀取已綁定的 RSS'], ['fetch_article', '讀取已蒐集文章的內容'], ['search_arxiv', '搜尋論文'], ['get_github_trending', '取得 GitHub Trending'], ['search_github_repositories', '搜尋 GitHub 專案'], ['get_github_readme', '讀取專案說明'], ['search_youtube', '搜尋影片'], ['get_youtube_videos', '取得頻道影片'], ['search_podcast', '搜尋 Podcast'], ['get_podcast_episodes', '取得節目單集'], ['search_collected_items', '搜尋已蒐集資料'], ['get_previous_reports', '讀取過去報告']];
const USERS = [['admin', '管理員', true, '12/22 08:35'], ['marketing01', '一般使用者', true, '12/22 09:12'], ['former-user', '一般使用者', false, '11/28 17:40']];
