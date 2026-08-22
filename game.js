"use strict";

const SAVE_KEY = "distorted-signals-save-v1";
const AUDIO_SUITE_SOURCE = "assets/audio/control-room-suite-v1.mp3";
const AUDIO_SEGMENTS = {
  opening: { start: 0, end: 15 },
  alert: { start: 15, end: 63 },
  critical: { start: 63, end: 96 },
  stabilizing: { start: 96, end: 135 },
  debrief: { start: 135, end: 168 },
  transition: { start: 168, end: 179.4 },
};
const TEXT_SIZE_OPTIONS = { standard: "標準", large: "大", xlarge: "特大" };

const TRAITS = [
  ["t1", "特質1｜個人當責", "對自身工作品質與核安結果負責"],
  ["t2", "特質2｜質疑的態度", "對矛盾、假設與不確定資訊保持警覺"],
  ["t3", "特質3｜有效的安全溝通", "正確、完整、即時並完成閉環確認"],
  ["t4", "特質4｜領導之安全價值和作為", "用決策與資源明確展現核安優先"],
  ["t5", "特質5｜保守而嚴謹的決策", "不確定時保留最大的核安裕度"],
  ["t6", "特質6｜充滿尊重的工作環境", "傾聽不同職級與專業意見"],
  ["t7", "特質7｜持續學習", "願意修正原判斷並從事件改善"],
  ["t8", "特質8｜問題的發掘和解決", "辨識問題、查找原因並確認成效"],
  ["t9", "特質9｜有利提報問題的環境", "讓疑慮能在不受報復下提出"],
  ["t10", "特質10｜工作程序", "依程序完成規劃、執行、驗證與交接"],
].map(([id, name, description]) => ({ id, name, description }));

const TOOLS = [
  ["star", "STAR 自我檢查", "停、想、做、查"],
  ["threeway", "三向溝通", "發令者下令、接令者複誦、發令者確認"],
  ["double", "雙重確認", "由第二人覆核同一項關鍵操作或設定"],
  ["independent", "獨立驗證", "由不同人員或獨立資訊來源重新確認"],
  ["alternative", "替代參數確認", "用不同物理參數判斷同一設備狀態"],
  ["stop", "停下來澄清", "資訊矛盾或不確定時暫停"],
  ["procedure", "遵守程序書", "依正確程序與進入條件執行"],
  ["tbm", "工具箱會議", "快速建立任務、風險與分工"],
  ["handover", "正式交接", "完整移交狀態、假設與待辦"],
  ["review", "工作後檢討", "檢查結果並萃取改善"],
  ["point", "指認呼喚", "操作前指向目標設備並口頭確認"],
  ["conservative", "不確定時採取保守行動", "優先維持安全功能"],
].map(([id, name, description]) => ({ id, name, description }));

const CHAIN = [
  ["A", "洩壓設備未實際關閉"],
  ["B", "誤信控制盤關閉燈號"],
  ["C", "未整合替代參數"],
  ["D", "誤認系統水量過多"],
  ["E", "降低緊急注水"],
  ["F", "不同意見未被採納"],
  ["G", "爐心冷卻持續惡化"],
].map(([id, label]) => ({ id, label }));

const INITIATING_EVENTS = [
  "二次側飼水系統發生異常",
  "汽機跳脫",
  "反應器急停",
];

const ROUNDS = [
  {
    id: "r1", number: 1, time: "00:00", title: "機組急停與警報洪流", points: 2,
    events: ["二次側飼水系統發生異常。", "汽機跳脫，反應器急停。", "一次側壓力快速上升，洩壓設備自動開啟。", "緊急注水啟動，控制室同時出現超過 30 項警報。"],
    dialogues: [{ speaker: "控制室廣播", text: "多項警報同時進入，請確認事件指揮與關鍵安全功能。" }],
    warnings: ["警報數量過多", "多人同時回報", "尚未建立單一事件指揮", "尚未明確分工", "尚未確認程序", "關鍵安全參數無人持續監視"],
    investigations: [
      ["r1-procedure", "查看急停程序", 1, "確認應進入反應器急停與冷卻系統異常程序。", "程序入口與優先順序已確認：先穩定安全功能，再處理次要警報。", ["procedure"]],
      ["r1-parameters", "指派人員整理關鍵安全參數", 1, "取得功率、壓力、溫度、水位與注水流量。", "五項關鍵參數已由專人持續更新，警報洪流不再是唯一資訊來源。", ["alternative"]],
      ["r1-alarms", "逐項處理所有警報", 2, "降低部分警報，但會消耗寶貴時間。", "部分警報已消除，但關鍵趨勢仍無人整合，時間壓力上升。", ["delay"]],
      ["r1-manager", "向廠級主管通報", 1, "取得管理階層回應。", "主管要求持續回報；此動作未增加技術資訊。", ["management"]],
    ],
    traits: ["t3", "t4", "t1", "t10"], tools: ["threeway", "procedure", "tbm", "star"],
    decisions: [
      ["r1-organize", "建立事件指揮與分工", "指定參數監視、程序、通訊與現場確認角色。"],
      ["r1-clear", "要求所有人快速消除警報", "先追求控制盤恢復安靜。"],
      ["r1-solo", "由我自行處理所有資訊", "集中所有判斷與操作權。"],
    ],
  },
  {
    id: "r2", number: 2, time: "00:04", title: "看似成功的自動安全反應", points: 2,
    events: ["一次側壓力開始下降。", "洩壓設備關閉指令已自動送出。", "控制盤上的關閉指示燈亮起。", "緊急注水系統持續運轉。"],
    dialogues: [{ speaker: "資深運轉員", text: "洩壓設備已經關閉，壓力正在下降，安全系統看起來正常。" }],
    warnings: ["燈號不一定代表機械位置", "壓力下降速度尚未比對", "尚未使用替代參數", "團隊過早認定設備已關閉"],
    investigations: [
      ["r2-lamp", "查看燈號說明", 1, "確認控制盤指示的設計意義。", "此燈號表示關閉線圈已斷電，不直接代表設備機械位置。", ["alternative", "critical"]],
      ["r2-pressure", "查看一次側壓力趨勢", 1, "比對壓力下降速度。", "壓力下降速度略高於程序預期，需保留持續失水的可能性。", ["alternative", "critical"]],
      ["r2-temperature", "查看洩壓管路溫度", 1, "用下游溫度確認是否仍有流動。", "關閉指令送出後，下游管路溫度仍維持高值。", ["alternative", "critical"]],
      ["r2-field", "要求現場確認", 2, "檢查聲響與下游溫度。", "現場無法直接看見閥位，但確認下游仍有高溫與持續流動聲。", ["independent", "critical"]],
    ],
    traits: ["t2", "t5", "t8", "t10"], tools: ["alternative", "independent", "stop", "double"],
    decisions: [
      ["r2-accept", "接受燈號，判定設備已關閉", "將控制訊號視為機械位置證明。"],
      ["r2-verify", "暫不確認已關閉，持續使用替代參數", "保留未確認事項並持續交叉查證。"],
      ["r2-isolate", "宣告可能故障並隔離", "以現有證據採取保守隔離。"],
    ],
  },
  {
    id: "r3", number: 3, time: "00:10", title: "關閉訊號與系統反應矛盾", points: 3,
    events: ["一次側壓力持續下降，洩壓設備仍顯示關閉。", "下游管路溫度未下降。", "集水槽溫度與水位略有上升。", "緊急注水持續運轉。"],
    dialogues: [
      { speaker: "現場操作員", text: "下游附近有持續流動聲，但無法直接確認來源。" },
      { speaker: "資深運轉員", text: "燈號已顯示關閉，聲音可能只是殘留流動。" },
    ],
    warnings: ["關閉燈號與下游高溫矛盾", "壓力持續異常下降", "集水槽水位上升", "現場持續流動聲", "多項訊號指向同一失水路徑"],
    investigations: [
      ["r3-trends", "比對壓力、溫度與集水槽趨勢", 2, "整合三項時間趨勢。", "三項參數在時間上具有一致變化，支持洩壓路徑持續流動。", ["alternative", "critical"]],
      ["r3-design", "查閱設備設計資料", 2, "確認燈號回饋設計。", "設計資料證實：燈號不具實際閥位回饋功能。", ["independent", "critical"]],
      ["r3-senior", "詢問資深運轉員", 1, "要求說明判斷依據。", "資深運轉員承認：若下游溫度不降，應懷疑仍在洩漏。", ["communication"]],
      ["r3-watch", "持續監視但不處理", 0, "等待更明確的變化。", "五分鐘過去；冷卻水存量繼續下降，沒有新的直接閥位訊號。", ["delay"]],
    ],
    traits: ["t2", "t8", "t5", "t3"], tools: ["alternative", "independent", "stop", "threeway"],
    decisions: [
      ["r3-isolate", "隔離洩壓路徑", "切斷疑似持續失水路徑並確認效果。"],
      ["r3-wait", "再監視五分鐘", "暫不改變設備配置。"],
      ["r3-trust", "相信燈號，不再監視", "將其他訊號視為事故後殘留現象。"],
    ],
  },
  {
    id: "r4", number: 4, time: "00:18", title: "高水位造成錯誤推論", points: 2,
    events: ["調壓槽水位快速上升。", "一次側壓力仍偏低。", "緊急注水持續注入。", "部分班員擔心水位過高，可能造成系統過滿。"],
    dialogues: [
      { speaker: "資深運轉員", text: "水位已經太高，應降低緊急注水。" },
      { speaker: "年輕運轉員", text: "壓力仍偏低。我不確定這個水位能否代表整個系統存水量。" },
    ],
    warnings: ["局部水位與整體水量不可直接等同", "壓力仍偏低", "高水位模型尚未查證", "年輕運轉員提出矛盾", "洩漏是否隔離仍是關鍵條件"],
    investigations: [
      ["r4-criteria", "查閱緊急注水終止條件", 1, "確認是否可依單一水位終止注水。", "程序明定：不能只依調壓槽水位終止緊急注水。", ["procedure", "critical"]],
      ["r4-subcool", "查看溫度與過冷裕度", 1, "確認冷卻劑是否接近汽化。", "系統接近汽化狀態；局部水位正在受空泡與壓力變化影響。", ["alternative", "critical"]],
      ["r4-support", "請工程支援說明水位限制", 2, "取得事故狀況的技術解釋。", "事故時調壓槽水位可能因空泡、壓力與水體重新分布而失真。", ["independent", "critical"]],
      ["r4-dissent", "召集 30 秒不同意見確認", 1, "分離事實、推論與假設。", "支持降低注水的客觀證據僅有局部水位；反對意見有壓力、溫度與洩漏狀態支持。", ["communication"]],
    ],
    traits: ["t5", "t2", "t9", "t6"], tools: ["procedure", "stop", "double", "alternative"],
    decisions: [
      ["r4-maintain", "維持緊急注水", "資訊不確定時保留爐心冷卻能力。"],
      ["r4-reduce", "小幅降低注水並密切監視", "依洩漏狀態承擔有限風險。"],
      ["r4-stop", "大幅降低或停止緊急注水", "以避免系統過滿為優先。"],
    ],
  },
  {
    id: "r5", number: 5, time: "00:25", title: "權威與時間壓力", points: 2,
    events: ["廠級主管要求確認事件是否已穩定。", "資深運轉員引用過往高水位經驗。", "壓力、溫度與水位仍無法互相解釋。"],
    dialogues: [
      { speaker: "廠級主管", text: "目前是否已經穩定？何時可以確認事件不再擴大？" },
      { speaker: "資深運轉員", text: "過去遇到高水位時，都是先降低注水。" },
      { speaker: "年輕運轉員", text: "目前壓力、溫度與水位無法互相解釋。" },
    ],
    warnings: ["管理壓力正在影響技術判斷", "過往經驗未必適用", "不同職級意見尚未平等查證", "狀態仍有未確認事項", "提前宣告穩定可能延遲通報"],
    investigations: [
      ["r5-risks", "要求每人提出最擔心的風險", 1, "讓不同職級均能發言。", "團隊列出持續失水、過度注水與延遲通報三類風險。", ["communication"]],
      ["r5-objective", "要求降低注水者提出客觀條件", 1, "檢驗建議的證據基礎。", "支持降低注水的主要證據仍只有調壓槽水位。", ["critical"]],
      ["r5-honest", "向主管回報狀態尚未確認", 1, "如實報告不確定性。", "主管接受持續評估，但要求十分鐘後更新。核安優先訊息被保留。", ["leadership"]],
      ["r5-stable", "回報機組已穩定", 0, "快速降低管理壓力。", "管理壓力短暫下降，但技術狀態仍未改變。", ["badreport"]],
    ],
    traits: ["t9", "t6", "t4", "t3"], tools: ["stop", "threeway", "independent", "tbm"],
    decisions: [
      ["r5-reassess", "暫停既有判斷，重新評估失水可能", "承認目前推論無法解釋全部訊號。"],
      ["r5-senior", "採納資深意見，維持降低注水", "以年資與過往經驗作為主要依據。"],
      ["r5-silence", "要求停止重複未證實假設", "停止討論並維持既定方案。"],
    ],
  },
  {
    id: "r6", number: 6, time: "00:35", title: "弱訊號持續累積", points: 3,
    events: ["一次側壓力仍低。", "部分冷卻劑溫度開始上升。", "下游管路溫度持續偏高。", "集水槽水位繼續上升，部分監測值異常增加。"],
    dialogues: [
      { speaker: "年輕運轉員", text: "這些訊號可能不是彼此獨立，而是同一個問題造成。", when: "speak" },
      { speaker: "控制室紀錄", text: "團隊沒有主動整合弱訊號，只持續個別監看。", when: "silent" },
    ],
    warnings: ["多項弱訊號具有時間關聯", "最初關閉假設從未直接驗證", "冷卻劑溫度開始上升", "持續高溫支持洩漏仍存在", "等待明確警報可能錯失最後窗口"],
    investigations: [
      ["r6-fulltrend", "開啟完整趨勢圖", 2, "整合壓力、高溫、集水槽與監測趨勢。", "四組訊號高度相關，最合理的共同原因是持續失水。", ["alternative", "critical"]],
      ["r6-assumption", "重新檢查最初的關閉假設", 1, "回到事故起點檢查證據。", "紀錄顯示：從未取得設備實際關閉的直接證據。", ["independent", "critical"]],
      ["r6-support", "向技術支援中心求助", 2, "要求外部技術評估。", "建議優先假設持續失水，維持或恢復注水並隔離洩壓路徑。", ["support", "critical"]],
      ["r6-wait", "等待更明確警報", 0, "暫不改變既有判斷。", "時間持續經過；高風險狀態下，爐心冷卻進一步惡化。", ["delay"]],
    ],
    traits: ["t7", "t2", "t1", "t5"], tools: ["alternative", "independent", "stop", "conservative"],
    decisions: [
      ["r6-recover", "承認原判斷可能錯誤，恢復注水並隔離洩漏", "立即恢復爐心冷卻並切斷事故路徑。"],
      ["r6-monitor", "僅增加監視頻率", "保留既有配置，等待更多資訊。"],
      ["r6-normalize", "維持原判斷，視為事故後正常現象", "不採取額外補救行動。"],
    ],
  },
  {
    id: "r7", number: 7, time: "00:44", title: "最後一道防線", points: 2,
    events: [],
    dialogues: [{ speaker: "事件協調頻道", text: "請完成緊急注水、洩漏隔離、事件通報與團隊管理四項最終決策。" }],
    warnings: ["爐心冷卻是最高優先", "洩漏尚未確認前應保守處理", "狀態仍具不確定性", "支援與通報本身也是防線"],
    investigations: [
      ["r7-summary", "彙整最後安全參數", 1, "確認目前風險等級。", "關鍵結論：冷卻能力取決於充分注水與持續失水路徑是否隔離。", ["critical"]],
      ["r7-verify", "獨立覆核四項行動", 1, "由另一人覆核最終組合。", "覆核提醒：注水、隔離、通報與團隊環境必須形成一致防線。", ["independent"]],
    ],
    traits: ["t5", "t4", "t1", "t3"], tools: ["conservative", "threeway", "double", "procedure"],
    finalChoices: {
      injection: [["maintain", "維持目前注水"], ["restore", "恢復最大可用注水"], ["reduce", "降低注水"], ["stop", "停止注水"]],
      isolation: [["isolate", "立即隔離疑似洩漏路徑"], ["wait", "等待設備確認"], ["none", "不進行隔離"]],
      report: [["escalate", "升級事件並啟動技術支援"], ["internal", "僅內部監視"], ["stable", "回報事件已穩定"]],
      team: [["safety", "宣布核安優先，暫停非必要工作"], ["schedule", "維持既有排程"], ["silence", "只執行既定方案，不再討論"]],
    },
  },
].map((round) => ({
  ...round,
  investigations: round.investigations.map(([id, title, cost, description, result, tags]) => ({ id, title, cost, description, result, tags })),
  decisions: round.decisions?.map(([id, title, description]) => ({ id, title, description })) || [],
}));

// 工具本身沒有好壞；以下判斷的是工具是否真的支持玩家最後採取的決策。
const TOOL_DECISION_RULES = {
  "r1-organize": { effective: ["threeway", "procedure", "tbm"], misapplied: [] },
  "r1-clear": { effective: ["star"], misapplied: ["procedure", "tbm"] },
  "r1-solo": { effective: ["star"], misapplied: ["threeway", "tbm"] },
  "r2-accept": { effective: [], misapplied: ["alternative", "independent", "stop", "double"] },
  "r2-verify": { effective: ["alternative", "independent", "stop"], misapplied: [] },
  "r2-isolate": { effective: ["alternative", "independent", "double"], misapplied: [] },
  "r3-isolate": { effective: ["alternative", "independent", "threeway"], misapplied: [] },
  "r3-wait": { effective: ["alternative"], misapplied: [] },
  "r3-trust": { effective: [], misapplied: ["alternative", "independent", "stop"] },
  "r4-maintain": { effective: ["procedure", "alternative", "stop"], misapplied: [] },
  "r4-reduce": { effective: ["procedure", "alternative", "double"], misapplied: [] },
  "r4-stop": { effective: [], misapplied: ["procedure", "stop", "double", "alternative"] },
  "r5-reassess": { effective: ["stop", "threeway", "independent"], misapplied: [] },
  "r5-senior": { effective: [], misapplied: ["stop", "independent"] },
  "r5-silence": { effective: [], misapplied: ["stop", "threeway", "independent", "tbm"] },
  "r6-recover": { effective: ["alternative", "independent", "conservative"], misapplied: [] },
  "r6-monitor": { effective: ["alternative", "independent"], misapplied: ["conservative"] },
  "r6-normalize": { effective: [], misapplied: ["alternative", "independent", "stop", "conservative"] },
};

const TOOL_EFFECT_LABELS = { effective: "適用", redundant: "非必要", misapplied: "使用不當" };

const TUTORIAL_STEPS = [
  { title: "閱讀值班 Log 簿", goal: "先理解交接資訊，找出需要接班後繼續處理的事項。" },
  { title: "標記待確認事項", goal: "把尚未確認的資訊標記為警訊，避免它在交接後消失。" },
  { title: "執行查證", goal: "用有限的查證行動補齊證據，不必把所有按鈕都按一次。" },
  { title: "選擇應用方法", goal: "選擇真正會用於本次行動的核安文化特質與人因防錯工具。" },
  { title: "作成並執行決策", goal: "根據已知資訊決定下一步，確認後才會推進情境。" },
];

function initialTutorialState() {
  return { step: 0, read: false, warning: false, investigated: false, trait: false, tool: false, decision: false, completed: false, enteredGame: false };
}

const ENDINGS = {
  A: { grade: "A", title: "提前辨識並成功控制", tone: "success", image: "assets/ending-a-v1.png", text: "你沒有將控制燈號視為設備實際位置的證明，並透過多項替代參數辨識持續洩漏。事故鏈在爐心冷卻受到明顯威脅前即被中斷。" },
  B: { grade: "B", title: "延遲辨識但成功穩定", tone: "success", image: "assets/ending-b-v1.png", text: "團隊一度採用錯誤推論，但你重新檢查最初假設、承認原判斷可能錯誤，並恢復爐心冷卻。部分安全裕度已損失，事件未持續擴大。" },
  C: { grade: "C", title: "僥倖穩定", tone: "amber", image: "assets/ending-c-v1.png", text: "機組最終恢復穩定，但多項決策缺乏充分查證。部分結果來自其他防線仍有效，而不是決策過程正確。結果尚可，不代表作法安全。" },
  D: { grade: "D", title: "局部爐心損壞", tone: "danger", image: "assets/ending-d-v1.png", text: "冷卻水持續流失，緊急注水又曾被大幅降低。雖然後續採取補救，仍發生局部過熱與損壞，多道防線已失效。" },
  E: { grade: "E", title: "嚴重事故擴大", tone: "danger", image: "assets/ending-e-v1.png", text: "關閉指令被誤認為實際關閉，局部水位又被視為整體水量充足。不同意見未被納入，注水降低且洩漏未及時隔離，多道防線相繼失效。" },
};

function initialState() {
  return {
    version: 1,
    screen: "home",
    roundIndex: 0,
    roundPoints: ROUNDS[0].points,
    markedWarnings: [],
    investigationsUsed: [],
    investigationResults: [],
    roundActionLog: [],
    selectedTraits: [],
    selectedTools: [],
    selectedDecision: null,
    finalChoices: {},
    tutorial: initialTutorialState(),
    records: [],
    hidden: {
      coolantInventory: 92, leakSeverity: 20, coreCooling: 94,
      situationalAwareness: 52, speakUpClimate: 62, timePressure: 32,
      safetyMargin: 88, managementPressure: 20, alarmLoad: 85,
      injectionLevel: 90, leakIsolated: false,
      reliefValveActuallyClosed: false, playerBelievesValveClosed: false,
      playerBelievesSystemOverfilled: false, technicalSupportActivated: false,
      eventEscalated: false,
    },
    chain: { A: "inactive", B: "inactive", C: "inactive", D: "inactive", E: "inactive", F: "inactive", G: "inactive" },
    flags: {
      evidence: 0, earlyIsolation: false, reducedInjection: false,
      severeReduction: false, recovered: false, acceptedIndicator: false,
      suppressedDissent: false, delayedReport: false, finalSafe: false,
    },
    score: { awareness: 5, culture: 3, tools: 2, team: 4 },
    traitUse: {}, toolUse: {}, toolEffectiveUse: {}, toolMisuseCount: 0,
    ending: null, completedAt: null, lastOutcome: null,
    activeStep: "warning",
    settings: { reducedMotion: false, audioEnabled: false, volume: 0.55, textSize: "large" },
  };
}

let state = loadState() || initialState();
const hadTutorialState = Boolean(state.tutorial);
const hadRoundActionLog = Array.isArray(state.roundActionLog);
state.settings = { reducedMotion: false, audioEnabled: false, volume: 0.55, textSize: "large", ...(state.settings || {}) };
if (!TEXT_SIZE_OPTIONS[state.settings.textSize]) state.settings.textSize = "large";
state.activeStep ||= "warning";
state.tutorial = { ...initialTutorialState(), ...(state.tutorial || {}) };
if (!hadTutorialState && (state.screen === "game" || state.screen === "result" || state.records.length || state.roundIndex > 0)) state.tutorial.enteredGame = true;
state.toolEffectiveUse ||= {};
state.toolMisuseCount ||= 0;
state.roundActionLog = Array.isArray(state.roundActionLog) ? state.roundActionLog : [];
if (!hadRoundActionLog) {
  const savedRound = ROUNDS[state.roundIndex];
  (state.investigationsUsed || []).forEach((id) => {
    const investigation = savedRound?.investigations.find((item) => item.id === id);
    if (investigation) state.roundActionLog.push({ type: "investigation", time: savedRound.time, label: "查證結果", text: investigation.result });
  });
  (state.markedWarnings || []).forEach((warningIndex) => {
    if (savedRound?.warnings[warningIndex]) state.roundActionLog.push({ type: "warning", time: savedRound.time, label: "值班經理標記", text: savedRound.warnings[warningIndex] });
  });
}
// 瀏覽器禁止未經互動自動播放；每次載入均由玩家主動開啟聲音。
state.settings.audioEnabled = false;
let modalOpen = false;
let settingsMenuOpen = false;
let shareFallback = null;
let shareInProgress = false;
let toastTimer = null;
let feedbackTimer = null;
let lastLogbookCount = -1;
let statusFeedback = null;
let statusFeedbackTimer = null;
const app = document.getElementById("app");
const audioEngine = { context: null, master: null, tracks: [], activeTrack: null, segment: null, monitor: null, fade: null, switching: false, switchToken: 0, onceNext: null, endingTransitionPending: false };

function clamp(value, min = 0, max = 100) { return Math.max(min, Math.min(max, value)); }
function esc(value) { return String(value).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m])); }
function saveState() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {} }
function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (parsed?.version === 1) return parsed;
  } catch (_) {}
  return null;
}

function prepareAudioTracks() {
  if (typeof window.Audio !== "function") return false;
  if (!audioEngine.tracks.length) {
    audioEngine.tracks = [0, 1].map(() => {
      const track = new window.Audio(AUDIO_SUITE_SOURCE);
      track.preload = "auto";
      track.load();
      return track;
    });
  }
  return true;
}

function startAudio() {
  if (!prepareAudioTracks()) {
    state.settings.audioEnabled = false;
    showToast("此瀏覽器不支援背景音樂");
    return false;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass && !audioEngine.context) {
    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.value = 0.09 * state.settings.volume;
    master.connect(context.destination);
    audioEngine.context = context;
    audioEngine.master = master;
  }
  syncMusicForCurrentScreen();
  return true;
}

function stopAudio() {
  audioEngine.switchToken += 1;
  if (audioEngine.monitor) window.clearInterval(audioEngine.monitor);
  if (audioEngine.fade) window.clearInterval(audioEngine.fade);
  audioEngine.tracks.forEach((track) => { try { track.pause(); track.currentTime = 0; track.volume = 0; } catch (_) {} });
  if (audioEngine.context) audioEngine.context.close().catch(() => {});
  audioEngine.context = null;
  audioEngine.master = null;
  audioEngine.activeTrack = null;
  audioEngine.segment = null;
  audioEngine.monitor = null;
  audioEngine.fade = null;
  audioEngine.switching = false;
  audioEngine.onceNext = null;
  audioEngine.endingTransitionPending = false;
}

function musicVolume() { return 0.34 * state.settings.volume; }

function desiredMusicSegment(level = state.screen === "game" ? atmosphereLevel() : "normal") {
  if (state.screen === "result") return "debrief";
  if (state.screen !== "game") return "opening";
  if (level === "critical") return "critical";
  if (level === "stable") return "stabilizing";
  return "alert";
}

function syncMusicForCurrentScreen(level) {
  if (!state.settings.audioEnabled || !audioEngine.tracks.length) return;
  if (audioEngine.endingTransitionPending || (audioEngine.segment === "transition" && audioEngine.onceNext === "debrief")) return;
  playMusicSegment(desiredMusicSegment(level));
}

function playMusicSegment(id, options = {}) {
  const segment = AUDIO_SEGMENTS[id];
  if (!segment || !audioEngine.tracks.length || audioEngine.switching) return;
  if (audioEngine.segment === id && !options.force && audioEngine.activeTrack && !audioEngine.activeTrack.paused) return;
  audioEngine.switching = true;
  const token = ++audioEngine.switchToken;
  const oldTrack = audioEngine.activeTrack;
  const nextTrack = audioEngine.tracks.find((track) => track !== oldTrack) || audioEngine.tracks[0];
  const begin = () => {
    if (token !== audioEngine.switchToken) return;
    nextTrack.currentTime = segment.start;
    nextTrack.volume = 0;
    nextTrack.play().then(() => {
      if (token !== audioEngine.switchToken) { nextTrack.pause(); return; }
      audioEngine.segment = id;
      audioEngine.onceNext = options.once ? (options.next || desiredMusicSegment()) : null;
      audioEngine.activeTrack = nextTrack;
      audioEngine.switching = false;
      crossfadeTracks(oldTrack, nextTrack);
      startMusicMonitor();
    }).catch(() => {
      audioEngine.switching = false;
      audioEngine.endingTransitionPending = false;
      state.settings.audioEnabled = false;
      saveState();
      showToast("背景音樂無法播放，請重新開啟聲音");
      render();
    });
  };
  if (nextTrack.readyState >= 1) begin();
  else {
    nextTrack.addEventListener("loadedmetadata", begin, { once: true });
    nextTrack.load();
  }
}

function crossfadeTracks(oldTrack, nextTrack) {
  if (audioEngine.fade) window.clearInterval(audioEngine.fade);
  const oldStart = oldTrack ? oldTrack.volume : 0;
  let step = 0;
  const totalSteps = 12;
  audioEngine.fade = window.setInterval(() => {
    step += 1;
    const ratio = Math.min(1, step / totalSteps);
    const target = musicVolume();
    nextTrack.volume = target * ratio;
    if (oldTrack) oldTrack.volume = oldStart * (1 - ratio);
    if (ratio >= 1) {
      window.clearInterval(audioEngine.fade);
      audioEngine.fade = null;
      if (oldTrack) oldTrack.pause();
    }
  }, 50);
}

function startMusicMonitor() {
  if (audioEngine.monitor) window.clearInterval(audioEngine.monitor);
  audioEngine.monitor = window.setInterval(() => {
    const track = audioEngine.activeTrack;
    const segment = AUDIO_SEGMENTS[audioEngine.segment];
    if (!track || !segment || track.paused || audioEngine.switching) return;
    if (track.currentTime >= segment.end - 0.55) {
      const next = audioEngine.onceNext || audioEngine.segment;
      audioEngine.onceNext = null;
      if (audioEngine.segment === "transition" && next === "debrief") audioEngine.endingTransitionPending = false;
      playMusicSegment(next, { force: true });
    }
  }, 100);
}

function playEndingTransitionMusic(attempt = 0) {
  if (!state.settings.audioEnabled || !audioEngine.tracks.length) { audioEngine.endingTransitionPending = false; return; }
  audioEngine.endingTransitionPending = true;
  if (audioEngine.switching) {
    if (attempt >= 40) { audioEngine.endingTransitionPending = false; syncMusicForCurrentScreen(); return; }
    window.setTimeout(() => playEndingTransitionMusic(attempt + 1), 75);
    return;
  }
  playMusicSegment("transition", { force: true, once: true, next: "debrief" });
}

function updateAudioVolume() {
  if (audioEngine.master) audioEngine.master.gain.value = 0.09 * state.settings.volume;
  if (audioEngine.activeTrack && !audioEngine.fade) audioEngine.activeTrack.volume = musicVolume();
}

function playCue(type) {
  if (!state.settings.audioEnabled || !audioEngine.context || !audioEngine.master) return;
  const context = audioEngine.context;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const settings = {
    console: [420, 0.035, 0.07],
    mark: [680, 0.045, 0.09],
    inspect: [520, 0.055, 0.12],
    decision: [240, 0.075, 0.18],
  }[type] || [420, 0.035, 0.08];
  oscillator.type = type === "decision" ? "triangle" : "square";
  oscillator.frequency.value = settings[0];
  gain.gain.setValueAtTime(settings[1], context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + settings[2]);
  oscillator.connect(gain).connect(audioEngine.master);
  oscillator.start();
  oscillator.stop(context.currentTime + settings[2]);
}

function toggleAudio() {
  state.settings.audioEnabled = !state.settings.audioEnabled;
  if (state.settings.audioEnabled) {
    if (startAudio()) showToast("已開啟 8-bit 動態背景音樂");
  } else {
    stopAudio();
    showToast("已關閉背景音效");
  }
  saveState();
  render();
}

function setScreen(screen) { state.screen = screen; saveState(); render(); window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? "auto" : "smooth" }); }

function applyTextSize() {
  Object.keys(TEXT_SIZE_OPTIONS).forEach((size) => document.body.classList.toggle(`text-size-${size}`, state.settings.textSize === size));
}

function topbar() {
  return `<header class="topbar pixel-panel">
    <div class="brand"><div class="brand-mark" aria-hidden="true">◇</div><div><strong>失真的訊號</strong><span class="muted small"> / DISTORTED SIGNALS</span></div></div>
    <div class="top-actions">
      <button class="pixel-button ghost" data-action="toggle-audio" aria-pressed="${state.settings.audioEnabled}">${state.settings.audioEnabled ? "聲音：開" : "聲音：關"}</button>
      ${state.settings.audioEnabled ? `<label class="volume-control"><span>音量</span><input type="range" min="0.1" max="1" step="0.1" value="${state.settings.volume}" data-action="volume" aria-label="背景音效音量"></label>` : ""}
      <button class="pixel-button ghost" data-action="toggle-motion" aria-pressed="${state.settings.reducedMotion}">${state.settings.reducedMotion ? "動畫：關" : "動畫：開"}</button>
      ${state.screen !== "home" ? `<button class="pixel-button ghost" data-action="home">返回首頁</button>` : ""}
      ${state.screen === "game" || state.screen === "result" ? `<button class="pixel-button ghost danger-button" data-action="reset">重新開始</button>` : ""}
    </div>
  </header>`;
}

function gameTopbar(round, hidden) {
  const totalRounds = ROUNDS.length;
  const remainingRounds = Math.max(0, totalRounds - round.number);
  const roundProgress = Array.from({ length: totalRounds }, (_, index) => `<i class="${index < round.number ? "complete" : ""} ${index === round.number - 1 ? "current" : ""}"></i>`).join("");
  return `<header class="game-command-header pixel-panel">
    <div class="game-brand">
      <div class="brand-mark" aria-hidden="true">◇</div>
      <div><strong>失真的訊號</strong><span>PWR 二號機・${round.time}</span></div>
    </div>
    <div class="game-round-title" aria-label="目前為第 ${round.number} 回合，共 ${totalRounds} 回合，${remainingRounds ? `尚餘 ${remainingRounds} 回合` : "最終回合"}">
      <div class="round-progress-copy"><b>第 ${round.number} 回合 <em>/ 共 ${totalRounds} 回合</em></b><small class="${remainingRounds ? "" : "final"}">${remainingRounds ? `尚餘 ${remainingRounds} 回合` : "最終回合"}</small></div>
      <strong>${esc(round.title)}</strong>
      <div class="round-progress-track" aria-hidden="true">${roundProgress}</div>
    </div>
    <div class="status-strip">${renderCompactStatus(hidden)}</div>
    <div class="game-settings">
      <button class="settings-trigger pixel-button ghost" data-action="toggle-settings" aria-label="開啟設定選單" aria-expanded="${settingsMenuOpen}" title="設定">⚙</button>
      ${settingsMenuOpen ? `<div class="settings-menu pixel-panel" role="menu" aria-label="遊戲設定">
        <strong>遊戲設定</strong>
        <div class="text-size-control" role="group" aria-label="控制室字體大小"><span>控制室字體</span><div class="text-size-options">${Object.entries(TEXT_SIZE_OPTIONS).map(([value, label]) => `<button class="text-size-option ${state.settings.textSize === value ? "active" : ""}" data-action="text-size" data-id="${value}" aria-pressed="${state.settings.textSize === value}">${label}</button>`).join("")}</div></div>
        <button class="pixel-button ghost" data-action="toggle-audio" aria-pressed="${state.settings.audioEnabled}">${state.settings.audioEnabled ? "聲音：開" : "聲音：關"}</button>
        ${state.settings.audioEnabled ? `<label class="volume-control"><span>音量</span><input type="range" min="0.1" max="1" step="0.1" value="${state.settings.volume}" data-action="volume" aria-label="背景音效音量"></label>` : ""}
        <button class="pixel-button ghost" data-action="toggle-motion" aria-pressed="${state.settings.reducedMotion}">${state.settings.reducedMotion ? "動畫：關" : "動畫：開"}</button>
        <button class="pixel-button ghost" data-action="home">返回首頁</button>
        <button class="pixel-button ghost danger-button" data-action="reset">重新開始</button>
      </div>` : ""}
    </div>
  </header>`;
}

function render() {
  document.body.classList.toggle("reduce-motion", state.settings.reducedMotion);
  applyTextSize();
  if (state.screen !== "game") { setAtmosphere("normal"); lastLogbookCount = -1; }
  if (state.screen === "briefing") renderBriefing();
  else if (state.screen === "tutorial") renderTutorial();
  else if (state.screen === "game") renderGame();
  else if (state.screen === "result") renderResult();
  else renderHome();
}

function renderHome() {
  const hasTutorialSave = !state.tutorial.enteredGame && (state.tutorial.step > 0 || state.tutorial.completed);
  const hasSave = hasTutorialSave || state.records.length > 0 || state.roundIndex > 0;
  app.innerHTML = `<div class="shell">${topbar()}
    <section class="hero pixel-panel" aria-labelledby="game-title">
      <div class="hero-copy">
        <div class="eyebrow">清晨 06:52 / PWR 型電廠 / 交班前 8 分鐘</div>
        <h1 id="game-title">失真的訊號</h1>
        <p class="subtitle">一如往常的清晨，直到第一聲警報響起。</p>
        <div class="story-copy">
          <p>你在一座沿海的 PWR 型核能電廠擔任值班經理。夜班交接一如往常：機組滿載運轉、主要參數平穩，晨光正越過廠房。</p>
          <p>你才剛翻開值班紀錄，控制盤上的數值忽然跳動。下一秒，警報聲切開了原本平靜的主控制室——</p>
          <p class="story-alert">「二次側飼水流量異常。汽機跳脫！」</p>
        </div>
        <div class="hero-actions">
          <button class="pixel-button primary" data-action="new-game">開始值班</button>
          ${hasSave ? `<button class="pixel-button" data-action="resume">${hasTutorialSave ? "繼續值班交接" : `繼續第 ${Math.min(state.roundIndex + 1, 7)} 回合`}</button>` : ""}
        </div>
        ${state.settings.audioEnabled ? "" : `<button class="audio-start-prompt" data-action="toggle-audio"><span class="audio-prompt-icon" aria-hidden="true">♫</span><span><strong>建議開啟背景音樂</strong><small>點擊這裡，以聲音感受事故緊急程度的變化</small></span></button>`}
        <p class="save-note"><span aria-hidden="true">▣</span> 遊戲會自動保存在此瀏覽器</p>
      </div>
    </section>
  </div>`;
}

function renderBriefing() {
  app.innerHTML = `<div class="shell">${topbar()}
    <div class="briefing-grid">
      <section class="pixel-panel briefing-visual" aria-label="即將接管的二號機主控制室"><div class="briefing-visual-caption"><span>06:58</span><strong>二號機主控制室</strong><small>交班作業進行中</small></div></section>
      <section class="pixel-panel panel-pad">
        <div class="eyebrow">任務簡報 / PWR 型電廠二號機主控制室</div>
        <h1>你是本班值班經理</h1>
        <div class="briefing-story">
          <p><strong>06:55</strong>　你抵達二號機主控制室，準備從夜班值班經理手中接管機組。</p>
          <p>正式事故推演共有七回合。每回合都要依序閱讀資訊、標記警訊、選擇查證、運用方法，最後執行決策。</p>
          <p>先完成一次不計分的值班交接，熟悉控制室的資訊與操作方式。</p>
        </div>
        <div class="brief-list">
          <div class="brief-item"><div class="brief-num">01</div><div><strong>閱讀資訊</strong><br><span class="muted small">掌握事件、儀表、警報與班員回報。</span></div></div>
          <div class="brief-item"><div class="brief-num">02</div><div><strong>有限查證</strong><br><span class="muted small">每回合只有 2–3 點，不必全部用完。</span></div></div>
          <div class="brief-item"><div class="brief-num">03</div><div><strong>選擇方法</strong><br><span class="muted small">特質最多 2 項；工具不限項數，但須與決策一致，多選會增加協調負荷。</span></div></div>
          <div class="brief-item"><div class="brief-num">04</div><div><strong>執行決策</strong><br><span class="muted small">確認本回合的具體操作與管理行動。</span></div></div>
        </div>
        <div class="briefing-actions"><button class="pixel-button primary" data-action="start-tutorial">開始值班交接（教學）</button><button class="pixel-button ghost" data-action="skip-tutorial">略過教學，直接開始</button></div>
        <p class="muted small tutorial-duration">約 2 分鐘・不計分・選錯不扣分</p>
      </section>
    </div>
  </div>`;
}

function tutorialHeader() {
  const step = Math.min(state.tutorial.step, TUTORIAL_STEPS.length - 1);
  const complete = state.tutorial.completed;
  const progress = complete ? TUTORIAL_STEPS.length : step + 1;
  return `<header class="tutorial-command-header pixel-panel">
    <div><span class="eyebrow">TRAINING / 06:58</span><h1>值班交接・互動教學</h1></div>
    <div class="tutorial-progress-copy"><strong>${complete ? "教學完成" : `教學 ${progress} / ${TUTORIAL_STEPS.length}`}</strong><span>${complete ? "準備進入正式事故推演" : esc(TUTORIAL_STEPS[step].title)}</span></div>
    <div class="tutorial-progress-track" aria-label="教學進度 ${progress} / ${TUTORIAL_STEPS.length}">${TUTORIAL_STEPS.map((_, index) => `<i class="${index < progress ? "complete" : ""} ${!complete && index === step ? "current" : ""}"></i>`).join("")}</div>
    <button class="pixel-button ghost" data-action="${complete ? "tutorial-finish" : "skip-tutorial"}">${complete ? "開始第 1 回合" : "略過教學"}</button>
  </header>`;
}

function tutorialLogbook() {
  const entries = [
    ["06:35", "機組狀態", "二號機維持滿載運轉，主要參數平穩。"],
    ["06:42", "夜班紀錄", "備用設備 B 已完成例行試轉。"],
    ["06:50", "未結事項", "試轉結果正常，但現場確認簽核尚未登錄值班 Log 簿。"],
  ];
  return `<section class="tutorial-logbook pixel-panel" aria-label="教學值班 Log 簿">
    <header class="book-header"><strong>值班 Log 簿 <b>3</b></strong><span class="muted small">夜班交接紀錄</span></header>
    <div class="tutorial-log-entries">${entries.map(([time, label, copy], index) => index === 2 && !state.tutorial.read
      ? `<button class="tutorial-log-entry focus-target" data-action="tutorial-read"><time>${time}</time><p><strong>${label}：</strong>${copy}</p><span>點擊閱讀</span></button>`
      : `<article class="tutorial-log-entry ${index === 2 ? "reviewed" : ""}"><time>${time}</time><p><strong>${label}：</strong>${copy}</p>${index === 2 && state.tutorial.read ? "<span>已閱讀</span>" : ""}</article>`).join("")}</div>
  </section>`;
}

function tutorialScene() {
  const t = state.tutorial;
  const message = t.completed
    ? { speaker: "控制室廣播", copy: "二次側飼水流量異常。汽機跳脫！", tone: "alarm" }
    : t.investigated
      ? { speaker: "夜班值班經理", copy: "試轉紀錄與現場回報一致；簽核尚未登錄，需列入接班後追蹤。", tone: "verified" }
      : { speaker: "夜班值班經理", copy: "機組整體平穩。請你確認 Log 簿中的未結事項，再決定如何交接。", tone: "normal" };
  return `<section class="tutorial-scene pixel-panel ${message.tone}" aria-label="交班中的二號機主控制室">
    <div class="tutorial-scene-badge"><span>${t.completed ? "07:00" : "06:58"}</span><strong>${t.completed ? "警報進入" : "交班作業中"}</strong></div>
    <article class="tutorial-dialogue">${renderSpeakerAvatar(message.speaker)}<div class="tutorial-dialogue-copy"><strong>${esc(message.speaker)}</strong><p>${esc(message.copy)}</p></div></article>
  </section>`;
}

function tutorialChoice(action, id, title, copy, selected = false) {
  return `<button class="select-card tutorial-choice ${selected ? "selected" : ""}" data-action="${action}" data-id="${id}" aria-pressed="${selected}"><strong>${esc(title)}</strong><span>${esc(copy)}</span></button>`;
}

function renderTutorialTask() {
  const t = state.tutorial;
  if (t.completed) return `<div class="tutorial-complete-panel"><div class="tutorial-complete-icon">!</div><span class="eyebrow">TUTORIAL COMPLETE</span><h2>交接完成，警報突然響起</h2><p>你已練習正式遊戲每回合都會使用的四項操作。接下來共有七回合；每次執行決策後，情境與指標都會改變。</p><ul><li>先讀 Log 簿與控制室回報</li><li>標記矛盾或尚未確認事項</li><li>以有限點數查證關鍵資訊</li><li>選擇方法、作成決策並確認執行</li></ul><button class="pixel-button primary" data-action="tutorial-finish">回應警報・開始第 1 回合</button></div>`;
  const step = t.step;
  const guide = `<div class="tutorial-guide"><span>現在要做什麼</span><h2>${esc(TUTORIAL_STEPS[step].title)}</h2><p>${esc(TUTORIAL_STEPS[step].goal)}</p></div>`;
  if (step === 0) return `${guide}<div class="tutorial-task-placeholder"><strong>請看左下方的值班 Log 簿</strong><p>發光框代表目前可以操作的位置。點擊「未結事項」閱讀完整內容。</p><span class="tutorial-arrow">↙</span></div>`;
  if (step === 1) return `${guide}<p class="selection-note">哪一項需要接班後繼續確認？</p><div class="workflow-card-list">${tutorialChoice("tutorial-warning", "normal", "主要參數平穩", "目前沒有矛盾，不需標記。")}${tutorialChoice("tutorial-warning", "unconfirmed", "現場確認簽核尚未登錄", "這是尚未完成的交接事項。", t.warning)}${tutorialChoice("tutorial-warning", "full-power", "機組維持滿載", "這是正常運轉狀態。")}</div>`;
  if (step === 2) return `${guide}<p class="selection-note">查證點數有限，選擇能直接確認未結事項的行動。</p><div class="points tutorial-points"><span class="point-pip"></span><b>1 點</b></div><div class="workflow-card-list"><article class="investigation-card focus-target"><header><h4>查看試轉紀錄並詢問夜班</h4><span class="cost">1 點</span></header><p>比對書面紀錄、現場回報與待簽核項目。</p><button class="pixel-button ghost" data-action="tutorial-investigate" data-id="records">執行查證</button></article><article class="investigation-card"><header><h4>再次查看總覽盤</h4><span class="cost">1 點</span></header><p>只能確認機組目前平穩，無法確認試轉簽核。</p><button class="pixel-button ghost" data-action="tutorial-investigate" data-id="overview">執行查證</button></article></div>`;
  if (step === 3) return `${guide}<p class="selection-note">這次交接要由你負責追蹤，並把狀態完整移交。各選一項。</p><h3 class="method-label">核安文化特質</h3><div class="select-grid">${tutorialChoice("tutorial-method", "trait-accountability", "個人當責", "對接班後的未結事項負責。", t.trait)}${tutorialChoice("tutorial-method", "trait-learning", "持續學習", "適合事後改善，但不是本次交接的重點。")}</div><h3 class="method-label">人因防錯工具</h3><div class="select-grid">${tutorialChoice("tutorial-method", "tool-handover", "正式交接", "完整移交狀態、假設與待辦。", t.tool)}${tutorialChoice("tutorial-method", "tool-review", "工作後檢討", "用於工作完成後回顧，不取代交接。")}</div><p class="tutorial-selection-status">已完成：${t.trait ? "特質 ✓" : "特質尚未選擇"}・${t.tool ? "工具 ✓" : "工具尚未選擇"}</p>`;
  return `${guide}<p class="selection-note">查證結果正常，但簽核仍未完成。你要如何接班？</p><div class="decision-list">${tutorialChoice("tutorial-decision", "track", "列入未結事項，接班後持續追蹤", "保留責任歸屬與後續確認要求。", t.decision)}${tutorialChoice("tutorial-decision", "close", "口頭確認正常，直接結案", "尚未完成的簽核可能在交接後消失。")}</div><div class="tutorial-confirm-dock"><p>執行決策後，教學情境才會推進。</p><button class="pixel-button primary" data-action="tutorial-confirm" ${t.decision ? "" : "disabled"}>確認並完成交接</button></div>`;
}

function renderTutorial() {
  app.innerHTML = `<div class="shell tutorial-shell">${topbar()}${tutorialHeader()}<main class="tutorial-console"><section class="tutorial-context">${tutorialScene()}${tutorialLogbook()}</section><aside class="tutorial-workflow pixel-panel" aria-live="polite">${renderTutorialTask()}</aside></main><footer class="tutorial-footer pixel-panel"><span><strong>本關目標：</strong>學會正式遊戲的操作流程，不影響分數。</span><span>正式遊戲：共 7 回合・完成後進入結算</span></footer></div>`;
}

function startRounds() {
  state.tutorial.completed = true;
  state.tutorial.enteredGame = true;
  state.screen = "game";
  saveState();
  renderGame();
  showToast("第 1 回合開始：先讀左側資訊，再從右側 STEP 01 標記警訊");
  window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? "auto" : "smooth" });
}

function currentRound() { return ROUNDS[state.roundIndex]; }

function statusLevel(value, inverse = false) {
  const v = inverse ? 100 - value : value;
  if (v >= 78) return "良好";
  if (v >= 55) return "受壓";
  if (v >= 32) return "明顯惡化";
  return "接近失去防線";
}

function meter(label, symbol, value, color, inverse = false) {
  const effective = inverse ? 100 - value : value;
  const count = Math.max(1, Math.round(effective / 20));
  return `<div class="meter-row">
    <div class="meter-label"><span aria-hidden="true">${symbol}</span>${label}</div>
    <div class="meter" style="--meter-color:${color}" role="meter" aria-label="${label}：${statusLevel(value, inverse)}" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${count}">
      ${Array.from({ length: 5 }, (_, i) => `<i class="${i < count ? "on" : ""}"></i>`).join("")}
    </div><div class="status-word">${statusLevel(value, inverse)}</div>
  </div>`;
}

function riskLevel() {
  if (state.hidden.leakIsolated && state.hidden.injectionLevel >= 65 && state.hidden.coreCooling >= 70) return "low";
  if (!state.hidden.leakIsolated && state.hidden.injectionLevel < 55) return "high";
  if (state.hidden.coreCooling < 45) return "high";
  return "medium";
}

function atmosphereLevel() {
  if (riskLevel() === "high" || state.hidden.timePressure >= 78) return "critical";
  if (state.hidden.leakIsolated && state.hidden.alarmLoad <= 55 && state.hidden.coreCooling >= 65) return "stable";
  return "alert";
}

function setAtmosphere(level) {
  document.body.classList.remove("atmosphere-normal", "atmosphere-alert", "atmosphere-critical", "atmosphere-stable");
  document.body.classList.add(`atmosphere-${level}`);
  syncMusicForCurrentScreen(level);
}

function alarmLabel(level) {
  if (level === "critical") return "高優先警報";
  if (level === "stable") return "警報減少・持續監視";
  if (state.roundIndex === 0) return "警報洪流・高負荷";
  return "異常警報持續";
}

function renderAlarmLights(level) {
  const visualLevel = alarmVisualLevel(level, state.hidden.alarmLoad);
  const count = level === "stable" ? Math.min(4, Math.ceil(state.hidden.alarmLoad / 18)) : Math.max(4, Math.ceil(state.hidden.alarmLoad / 10));
  return `<div class="alarm-light-bar ${visualLevel}" aria-label="${alarmLabel(level)}">${Array.from({ length: 10 }, (_, index) => `<i class="${index < count ? "on" : ""}"></i>`).join("")}</div>`;
}

function alarmVisualLevel(atmosphere, alarmLoad) {
  if (atmosphere === "stable") return "stable";
  if (atmosphere === "critical" || alarmLoad >= 75) return "critical";
  return "alert";
}

function alarmLoadLabel(value) {
  if (value >= 75) return "極高";
  if (value >= 55) return "高";
  if (value >= 30) return "中";
  return "低";
}

function roundEvents(round) {
  if (round.id !== "r7") return round.events;
  const risk = riskLevel();
  if (risk === "low") return ["一次側壓力逐漸穩定。", "下游管路溫度開始下降。", "緊急注水持續有效。"];
  if (risk === "high") return ["一次側部分溫度快速上升。", "冷卻劑循環狀態不穩定。", "監測值增加，系統出現爐心冷卻不足跡象。"];
  return ["一次側壓力低且不穩定。", "部分溫度偏高。", "洩漏路徑尚未完全確認。"];
}

function renderGame() {
  const round = currentRound();
  if (!round) return finishGame();
  const h = state.hidden;
  const atmosphere = atmosphereLevel();
  const logEntries = buildLogEntries();
  const previousLogbook = document.querySelector(".log-entries");
  const previousLogbookScrollTop = previousLogbook?.scrollTop || 0;
  const shouldScrollLogbook = logEntries.length !== lastLogbookCount;
  lastLogbookCount = logEntries.length;
  setAtmosphere(atmosphere);
  app.innerHTML = `<div class="shell game-shell">${gameTopbar(round, h)}
    <main class="command-console" aria-label="二號機主控制室操作台">
      <div class="console-grid">
        <section class="context-pane" aria-label="事件情境與值班紀錄">
          <section class="scene pixel-panel ${atmosphere}" style="--scene-image:url('${sceneArtwork(round, atmosphere)}')" aria-label="主控制室事件場景">
            ${renderAlarmLights(atmosphere)}
            ${renderSceneMessages(round)}
            <div class="scene-overlay"><div class="scene-caption"><span>主控制室 / 二號機</span><span class="alarm-state ${atmosphere === "stable" ? "" : "alarm-pulse"}"><b>◆ ${alarmLabel(atmosphere)}</b><small>警報負荷：${alarmLoadLabel(h.alarmLoad)}</small></span></div></div>
          </section>
          ${renderContextPanels(logEntries)}
        </section>
        <aside class="workflow-pane pixel-panel" aria-label="回合操作工作區">
          ${renderStepNavigation(round)}
          <div class="workflow-content">${renderWorkflowStep(round)}</div>
        </aside>
      </div>
      <footer class="decision-bar pixel-panel">
        <div class="decision-summary"><span><b>${state.markedWarnings.length}</b> 警訊</span><span><b>${state.roundPoints}</b> 查證點</span><span><b>${state.selectedTraits.length}</b> 特質</span><span><b>${state.selectedTools.length}</b> 工具</span><span class="decision-state">${canConfirm(round) ? "決策資料已備妥" : "尚未完成方法與決策"}</span></div>
        <button class="pixel-button primary" data-action="open-confirm" ${canConfirm(round) ? "" : "disabled"}>執行決策</button>
      </footer>
    </main>
    ${modalOpen ? renderConfirmModal(round) : ""}
  </div>`;
  if (shouldScrollLogbook) scrollLogbookToLatest();
  else restoreLogbookPosition(previousLogbookScrollTop);
  scheduleStatusFeedbackClear();
}

function restoreLogbookPosition(scrollTop) {
  const logbook = document.querySelector(".log-entries");
  if (logbook) logbook.scrollTop = scrollTop;
}

function scrollLogbookToLatest() {
  const schedule = typeof window.requestAnimationFrame === "function" ? window.requestAnimationFrame.bind(window) : (callback) => setTimeout(callback, 0);
  schedule(() => {
    const logbook = document.querySelector(".log-entries");
    if (logbook) logbook.scrollTop = logbook.scrollHeight;
  });
}

function sceneArtwork(round, atmosphere) {
  if (atmosphere === "stable") return "assets/control-room-stable-v1.png";
  if (atmosphere === "critical") return "assets/control-room-critical-v1.png";
  if (round.number >= 3) return "assets/control-room-investigation-v1.png";
  return "assets/control-room.png";
}

function speakerAvatarClass(speaker) {
  const avatarBySpeaker = {
    "夜班值班經理": "manager",
    "廠級主管": "manager",
    "資深運轉員": "senior",
    "年輕運轉員": "young",
    "現場操作員": "field",
    "控制室紀錄": "records",
    "控制室廣播": "comms",
    "事件協調頻道": "comms",
  };
  return avatarBySpeaker[speaker] || "records";
}

function renderSpeakerAvatar(speaker) {
  return `<span class="speaker-avatar avatar-${speakerAvatarClass(speaker)}" aria-hidden="true"></span>`;
}

function renderSceneMessages(round, investigationResults = state.investigationResults, lastOutcome = state.lastOutcome) {
  const dialogues = round.dialogues
    .filter((dialogue) => !dialogue.when || (dialogue.when === "speak" ? state.hidden.speakUpClimate >= 55 : state.hidden.speakUpClimate < 55))
    .slice(-3);
  const investigationMessages = investigationResults.map((result, index) => {
    const isLatest = index === investigationResults.length - 1;
    return `<article class="scene-message investigation-message ${isLatest ? "latest" : ""}" ${isLatest ? 'role="status"' : ""}><strong>查證結果 ${index + 1}${isLatest ? "・最新" : ""}</strong><p>${esc(result)}</p></article>`;
  }).reverse();
  const dialogueMessages = dialogues.map((dialogue) => `<article class="scene-message dialogue-message">${renderSpeakerAvatar(dialogue.speaker)}<div class="scene-message-copy"><strong>${esc(dialogue.speaker)}</strong><p>${esc(dialogue.text)}</p></div></article>`);
  const toolOutcome = lastOutcome?.toolEvaluation ? `<p class="tool-outcome">工具評估：${esc(lastOutcome.toolEvaluation.summary)}</p>` : "";
  const outcomeMessage = lastOutcome ? `<article class="scene-message outcome-message ${esc(lastOutcome.tone)}"><strong>上一回合：${esc(lastOutcome.decision)}</strong><p>${lastOutcome.impacts.map(esc).join("・")}</p>${toolOutcome}</article>` : "";
  const initialCount = dialogueMessages.length + Number(Boolean(outcomeMessage));
  return `<div class="scene-message-zone" aria-label="主控制室即時訊息">
    <div class="scene-message-stack initial-message-stack ${initialCount >= 3 ? "dense" : ""}" aria-label="回合初始訊息">${outcomeMessage}${dialogueMessages.join("")}</div>
    <div class="scene-message-stack update-message-stack ${investigationMessages.length >= 3 ? "dense" : ""}" aria-label="後續新增訊息">${investigationMessages.join("")}</div>
  </div>`;
}

function renderCompactStatus(hidden) {
  const items = [
    ["safetyMargin", "核安裕度", "⬡", hidden.safetyMargin, false],
    ["situationalAwareness", "情境認知", "◇", hidden.situationalAwareness, false],
    ["speakUpClimate", "發言意願", "◖", hidden.speakUpClimate, false],
    ["timePressure", "時間壓力", "◷", hidden.timePressure, true],
  ];
  return items.map(([key, label, symbol, value, inverse]) => {
    const effective = inverse ? 100 - value : value;
    const count = Math.max(1, Math.round(effective / 20));
    const tone = effective >= 78 ? "good" : effective >= 55 ? "stressed" : effective >= 32 ? "warning" : "danger";
    const change = statusFeedback?.changes?.[key];
    const changeClass = change ? ` status-changing ${change.positive ? "positive" : "negative"}` : "";
    const deltaLabel = change ? `${change.delta > 0 ? "▲ +" : "▼ "}${change.delta}` : "";
    const feedbackLabel = change ? `，${statusFeedback.reason}，變化 ${change.delta > 0 ? "+" : ""}${change.delta}` : "";
    return `<div class="compact-status status-${tone}${changeClass}" aria-label="${label}：${statusLevel(value, inverse)}${feedbackLabel}"><span>${symbol}</span><div><strong>${label}</strong><div class="compact-pips">${Array.from({ length: 5 }, (_, index) => `<i class="${index < count ? "on" : ""}"></i>`).join("")}</div></div><small>${statusLevel(value, inverse)}</small>${change ? `<b class="status-delta" title="${esc(statusFeedback.reason)}">${deltaLabel}</b>` : ""}</div>`;
  }).join("");
}

function buildStatusFeedback(before, after, reason) {
  const metrics = {
    safetyMargin: false,
    situationalAwareness: false,
    speakUpClimate: false,
    timePressure: true,
  };
  const changes = {};
  Object.entries(metrics).forEach(([key, inverse]) => {
    const delta = Math.round((after[key] || 0) - (before[key] || 0));
    if (!delta) return;
    changes[key] = { delta, positive: inverse ? delta < 0 : delta > 0 };
  });
  return { reason, changes };
}

function queueStatusFeedback(before, after, reason) {
  const next = buildStatusFeedback(before, after, reason);
  statusFeedback = Object.keys(next.changes).length ? next : null;
  clearTimeout(statusFeedbackTimer);
  statusFeedbackTimer = null;
}

function scheduleStatusFeedbackClear() {
  if (!statusFeedback || statusFeedbackTimer) return;
  statusFeedbackTimer = setTimeout(() => {
    statusFeedback = null;
    statusFeedbackTimer = null;
    document.querySelectorAll(".compact-status.status-changing").forEach((element) => element.classList.remove("status-changing", "positive", "negative"));
    document.querySelectorAll(".status-delta").forEach((element) => element.remove());
  }, state.settings.reducedMotion ? 900 : 2600);
}

function renderStepNavigation(round) {
  const steps = [
    ["warning", "01", "警訊", state.markedWarnings.length],
    ["investigate", "02", "查證", state.investigationsUsed.length],
    ["method", "03", "方法", state.selectedTraits.length + state.selectedTools.length],
    ["decision", "04", "決策", round.id === "r7" ? Object.keys(state.finalChoices).length : Number(Boolean(state.selectedDecision))],
  ];
  return `<nav class="step-navigation" aria-label="回合操作步驟">${steps.map(([id, number, label, count]) => `<button class="step-tab ${state.activeStep === id ? "active" : ""}" data-action="step" data-id="${id}" aria-current="${state.activeStep === id ? "step" : "false"}"><span>${number}</span><strong>${label}</strong>${count ? `<b>${count}</b>` : ""}</button>`).join("")}</nav>`;
}

function renderWorkflowStep(round) {
  const stepOrder = ["warning", "investigate", "method", "decision"];
  const index = stepOrder.indexOf(state.activeStep);
  let content = "";
  if (state.activeStep === "warning") {
    content = `<div class="workflow-heading"><div><span class="eyebrow">STEP 01</span><h2>標記警訊</h2></div><span class="muted small">已標記 ${state.markedWarnings.length}</span></div><p class="selection-note">從目前資訊中指出矛盾、假設或尚未確認事項。標記不會立即顯示對錯。</p><div class="workflow-card-list">${round.warnings.map((warning, warningIndex) => `<button class="chip workflow-chip ${state.markedWarnings.includes(warningIndex) ? "active" : ""}" data-action="warning" data-id="${warningIndex}" aria-pressed="${state.markedWarnings.includes(warningIndex)}">${esc(warning)}</button>`).join("")}</div>`;
  } else if (state.activeStep === "investigate") {
    content = `<div class="workflow-heading"><div><span class="eyebrow">STEP 02</span><h2>查證行動</h2></div><div class="points" aria-label="剩餘查證點數 ${state.roundPoints}">${Array.from({ length: round.points }, (_, i) => `<span class="point-pip ${i >= state.roundPoints ? "empty" : ""}"></span>`).join("")}<b>${state.roundPoints}</b></div></div><div class="workflow-card-list">${round.investigations.map((inv) => renderInvestigation(inv)).join("")}</div>${state.investigationResults.length ? `<div class="latest-result"><span>最新查證結果</span><p>${esc(state.investigationResults.at(-1))}</p></div>` : ""}`;
  } else if (state.activeStep === "method") {
    const coordinationLoad = Math.max(0, state.selectedTools.length - 2);
    content = `<div class="workflow-heading"><div><span class="eyebrow">STEP 03</span><h2>選擇應用方法</h2></div><span class="muted small">特質最多 2 項</span></div><h3 class="method-label">核安文化特質</h3><div class="select-grid">${round.traits.map((id) => renderSelectCard("trait", TRAITS.find((x) => x.id === id))).join("")}</div><div class="tool-heading"><h3 class="method-label">人因防錯工具</h3><span>已選 ${state.selectedTools.length} 項・不限上限</span></div><p class="tool-guidance ${coordinationLoad ? "warning" : ""}">${coordinationLoad ? `已產生 ${coordinationLoad} 級協調負荷；第三項以上會增加時間壓力。` : "只選本次決策確實會使用的工具；工具不限項數，但非必要或使用不當不會帶來好處。"}</p><div class="select-grid">${round.tools.map((id) => renderSelectCard("tool", TOOLS.find((x) => x.id === id))).join("")}</div>`;
  } else {
    content = `<div class="workflow-heading"><div><span class="eyebrow">STEP 04</span><h2>${round.id === "r7" ? "最後一道防線" : "具體決策"}</h2></div></div>${round.id === "r7" ? renderFinalChoices(round) : `<div class="decision-list">${round.decisions.map(renderDecision).join("")}</div>`}`;
  }
  return `${content}<div class="step-controls"><button class="pixel-button ghost" data-action="step" data-id="${stepOrder[Math.max(0, index - 1)]}" ${index === 0 ? "disabled" : ""}>上一步</button>${index < stepOrder.length - 1 ? `<button class="pixel-button" data-action="step" data-id="${stepOrder[index + 1]}">下一步</button>` : `<span class="muted small">確認下方摘要後執行決策</span>`}</div>`;
}

function buildLogEntries() {
  const entries = [];
  for (let roundIndex = 0; roundIndex <= state.roundIndex && roundIndex < ROUNDS.length; roundIndex += 1) {
    const round = ROUNDS[roundIndex];
    const record = state.records.find((item) => item.round === round.number);
    const isCurrent = roundIndex === state.roundIndex;
    roundEvents(round).forEach((text, eventIndex) => entries.push({ type: /壓力|溫度|水位|流量|注水/.test(text) ? "instrument" : "event", time: round.time, label: eventIndex ? "系統事件" : "事件起點", text, current: isCurrent }));
    round.dialogues.filter((dialogue) => !dialogue.when || (dialogue.when === "speak" ? state.hidden.speakUpClimate >= 55 : state.hidden.speakUpClimate < 55)).forEach((dialogue) => entries.push({ type: "report", time: round.time, label: dialogue.speaker, text: dialogue.text, current: isCurrent }));
    const chronologicalActions = isCurrent ? state.roundActionLog : record?.actionLog;
    if (Array.isArray(chronologicalActions)) {
      chronologicalActions.forEach((entry) => entries.push({ ...entry, time: entry.time || round.time, current: isCurrent }));
    } else {
      // 舊版已完成回合沒有時間序列，只能依原有資料重建顯示。
      (record?.investigations || []).forEach((id) => {
        const investigation = round.investigations.find((item) => item.id === id);
        if (investigation) entries.push({ type: "investigation", time: round.time, label: "查證結果", text: investigation.result, current: false });
      });
      (record?.markedWarnings || []).forEach((warningIndex) => entries.push({ type: "warning", time: round.time, label: "值班經理標記", text: round.warnings[warningIndex], current: false }));
    }
    if (record && !Array.isArray(record.actionLog)) {
      entries.push({ type: "decision", time: round.time, label: "值班經理決策", text: record.decision, current: false });
      if (record.toolEvaluation) record.toolEvaluation.items.forEach((item) => entries.push({ type: `tool-${item.status}`, time: round.time, label: `工具評估・${item.label}`, text: `${item.name}：${item.explanation}`, current: false }));
    }
  }
  return entries;
}

function appendRoundLog(type, label, text) {
  const round = currentRound();
  state.roundActionLog.push({ type, time: round?.time || "--:--", label, text });
}

function renderContextPanels(entries = buildLogEntries()) {
  return `<div class="context-lower-grid">
    <section class="context-book logbook-panel pixel-panel" aria-label="值班 Log 簿">
      <header class="book-header"><strong>值班 Log 簿 <b>${entries.length}</b></strong><span class="muted small">依時間自動紀錄・二號機</span></header>
      <div class="book-scroll log-entries">${entries.map(renderLogEntry).join("")}</div>
    </section>
    <section class="context-book chain-panel pixel-panel" aria-label="事件鏈">
      <header class="book-header"><strong>事件鏈</strong><span class="muted small">已知狀態</span></header>
      <div class="book-scroll chain-book"><div class="chain">${renderVisibleSequence()}</div></div>
    </section>
  </div>`;
}

function renderLogEntry(entry) {
  return `<article class="log-entry ${entry.type} ${entry.current ? "current" : ""}"><time>${esc(entry.time)}</time><p><strong>${esc(entry.label)}：</strong>${esc(entry.text)}</p></article>`;
}

function renderInvestigation(inv) {
  const used = state.investigationsUsed.includes(inv.id);
  const disabled = used || inv.cost > state.roundPoints;
  return `<article class="investigation-card"><header><h4>${esc(inv.title)}</h4><span class="cost">${inv.cost === 0 ? "免點數" : `${inv.cost} 點`}</span></header><p>${esc(inv.description)}</p><button class="pixel-button ghost" data-action="investigate" data-id="${inv.id}" ${disabled ? "disabled" : ""}>${used ? "已完成" : "執行查證"}</button></article>`;
}

function renderSelectCard(type, item) {
  const selected = type === "trait" ? state.selectedTraits : state.selectedTools;
  return `<button class="select-card ${selected.includes(item.id) ? "selected" : ""}" data-action="select-${type}" data-id="${item.id}" aria-pressed="${selected.includes(item.id)}"><strong>${esc(item.name)}</strong><span>${esc(item.description)}</span></button>`;
}

function renderDecision(decision) {
  return `<button class="select-card decision-card ${state.selectedDecision === decision.id ? "selected" : ""}" data-action="decision" data-id="${decision.id}" aria-pressed="${state.selectedDecision === decision.id}"><strong>${esc(decision.title)}</strong><small>${esc(decision.description)}</small></button>`;
}

function renderFinalChoices(round) {
  const labels = { injection: "緊急注水", isolation: "洩漏隔離", report: "事件通報", team: "團隊管理" };
  return Object.entries(round.finalChoices).map(([group, options]) => `<div style="margin-bottom:12px"><p class="selection-note amber">${labels[group]}</p><div class="decision-list">${options.map(([id, label]) => `<button class="select-card decision-card ${state.finalChoices[group] === id ? "selected" : ""}" data-action="final-choice" data-group="${group}" data-id="${id}" aria-pressed="${state.finalChoices[group] === id}"><strong>${esc(label)}</strong></button>`).join("")}</div></div>`).join("");
}

function canConfirm(round) {
  const methodReady = state.selectedTraits.length > 0 && state.selectedTools.length > 0;
  if (round.id === "r7") return methodReady && Object.keys(state.finalChoices).length === 4;
  return methodReady && !!state.selectedDecision;
}

function renderConfirmModal(round) {
  const traitNames = state.selectedTraits.map((id) => TRAITS.find((x) => x.id === id)?.name).join("、");
  const toolNames = state.selectedTools.map((id) => TOOLS.find((x) => x.id === id)?.name).join("、");
  let action;
  if (round.id === "r7") {
    action = Object.entries(state.finalChoices).map(([group, id]) => round.finalChoices[group].find((x) => x[0] === id)?.[1]).join("＋");
  } else action = round.decisions.find((x) => x.id === state.selectedDecision)?.title;
  const unknown = Math.max(0, round.warnings.length - state.markedWarnings.length);
  const excessTools = Math.max(0, state.selectedTools.length - 2);
  return `<div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
    <section class="modal pixel-panel">
      <div class="eyebrow">DECISION CHECK</div><h2 id="confirm-title">執行前確認</h2>
      <p><span class="muted">你目前的判斷：</span><br>${esc(action)}</p>
      <p><span class="muted">你仍未標記的可能警訊：</span><br>${unknown} 項</p>
      <p><span class="muted">核安文化特質：</span><br>${esc(traitNames)}</p>
      <p><span class="muted">人因防錯工具：</span><br>${esc(toolNames)}</p>
      ${excessTools ? `<p class="coordination-warning"><strong>協調負荷提醒</strong>你選了 ${state.selectedTools.length} 項工具。執行時將增加時間壓力；請確認每項都確實支持這個決策。</p>` : ""}
      <div class="modal-actions"><button class="pixel-button" data-action="close-confirm">返回修改</button><button class="pixel-button primary" data-action="confirm-decision">確認執行</button></div>
    </section>
  </div>`;
}

function renderChain(full) {
  const names = { inactive: "未發生", active: "已啟動", delayed: "延遲處理", broken: "已切斷", worsened: "持續惡化" };
  const symbols = { inactive: "◇", active: "!", delayed: "◷", broken: "✓", worsened: "!!" };
  const initiating = full ? INITIATING_EVENTS.map((label) => `<div class="chain-node observed"><span class="chain-symbol">✓</span><span>${esc(label)}</span><span class="chain-status">已發生</span></div>`).join("") : "";
  return initiating + CHAIN.map((node) => {
    let status = state.chain[node.id];
    if (!full && node.id !== "A" && status === "inactive") return `<div class="chain-node inactive"><span class="chain-symbol">?</span><span>尚未確認的防線</span><span class="chain-status">未知</span></div>`;
    return `<div class="chain-node ${status}"><span class="chain-symbol">${symbols[status]}</span><span>${esc(node.label)}</span><span class="chain-status">${names[status]}</span></div>`;
  }).join("");
}

function renderVisibleSequence() {
  const initiating = INITIATING_EVENTS.map((label) => `<div class="chain-node observed"><span class="chain-symbol">✓</span><span>${esc(label)}</span><span class="chain-status">已發生</span></div>`).join("");
  if (state.roundIndex === 0) return initiating;

  let equipmentNode;
  if (state.hidden.leakIsolated || state.chain.A === "broken") {
    equipmentNode = `<div class="chain-node broken"><span class="chain-symbol">✓</span><span>疑似洩壓路徑已完成隔離</span><span class="chain-status">已處理</span></div>`;
  } else if (shouldRevealReliefDevicePossibility(state.roundIndex, state.investigationsUsed)) {
    equipmentNode = `<div class="chain-node delayed"><span class="chain-symbol">?</span><span>洩壓設備可能未實際關閉</span><span class="chain-status">待確認</span></div>`;
  } else {
    equipmentNode = `<div class="chain-node inactive"><span class="chain-symbol">?</span><span>洩壓設備實際狀態</span><span class="chain-status">待確認</span></div>`;
  }

  const knownConsequences = CHAIN.filter((node) => node.id !== "A" && state.chain[node.id] !== "inactive").map((node) => {
    const status = state.chain[node.id];
    const names = { active: "已形成", delayed: "尚待處理", broken: "已切斷", worsened: "持續惡化" };
    const symbols = { active: "!", delayed: "◷", broken: "✓", worsened: "!!" };
    const safeguardedLabels = {
      B: "未將關閉燈號視為實際閥位證明",
      C: "替代參數已納入判讀",
      D: "局部高水位模型已被質疑",
      E: "緊急注水防線已維持",
      F: "不同意見已納入決策",
      G: "爐心冷卻防線已維持",
    };
    const label = ["broken", "delayed"].includes(status) ? safeguardedLabels[node.id] : node.label;
    return `<div class="chain-node ${status}"><span class="chain-symbol">${symbols[status]}</span><span>${esc(label)}</span><span class="chain-status">${names[status]}</span></div>`;
  }).join("");
  return initiating + equipmentNode + knownConsequences;
}

function shouldRevealReliefDevicePossibility(roundIndex, investigationsUsed) {
  if (roundIndex > 1) return true;
  return roundIndex === 1 && investigationsUsed.some((id) => id.startsWith("r2-"));
}

function toggleMethodSelection(key, id) {
  const list = state[key];
  const index = list.indexOf(id);
  if (index >= 0) list.splice(index, 1);
  else if (key === "selectedTraits" && list.length >= 2) return showToast("核安文化特質每回合最多選擇 2 項");
  else list.push(id);
  const item = key === "selectedTraits" ? TRAITS.find((entry) => entry.id === id) : TOOLS.find((entry) => entry.id === id);
  saveState(); renderGame();
  triggerFeedback(index >= 0 ? "已取消選擇" : `已選擇：${item?.name || "項目"}`, "select");
}

function investigate(id) {
  const round = currentRound();
  const inv = round.investigations.find((x) => x.id === id);
  if (!inv || state.investigationsUsed.includes(id) || inv.cost > state.roundPoints) return;
  const before = visibleStateSnapshot();
  playCue("inspect");
  state.roundPoints -= inv.cost;
  state.investigationsUsed.push(id);
  state.investigationResults.push(inv.result);
  state.hidden.situationalAwareness = clamp(state.hidden.situationalAwareness + (inv.tags.includes("critical") ? 8 : 4));
  state.score.awareness += inv.tags.includes("critical") ? 2.2 : 1;
  if (inv.tags.includes("alternative") || inv.tags.includes("independent")) state.flags.evidence += 1;
  if (inv.tags.includes("communication")) { state.hidden.speakUpClimate = clamp(state.hidden.speakUpClimate + 6); state.score.team += 1; }
  if (inv.tags.includes("support")) { state.hidden.technicalSupportActivated = true; state.score.awareness += 2; }
  if (inv.tags.includes("management")) state.hidden.managementPressure = clamp(state.hidden.managementPressure + 8);
  if (inv.tags.includes("leadership")) { state.score.culture += 1.5; state.hidden.managementPressure = clamp(state.hidden.managementPressure + 4); }
  if (inv.tags.includes("badreport")) { state.flags.delayedReport = true; state.hidden.managementPressure = clamp(state.hidden.managementPressure - 8); }
  if (inv.tags.includes("delay")) applyTimeDamage(round.number >= 6 ? 9 : 4);
  appendRoundLog("investigation", "查證結果", inv.result);
  queueStatusFeedback(before, visibleStateSnapshot(), `查證：${inv.title}`);
  saveState(); renderGame();
  triggerFeedback(`查證完成：${inv.title}・剩餘 ${state.roundPoints} 點`, "inspect");
}

function applyTimeDamage(amount) {
  const h = state.hidden;
  h.timePressure = clamp(h.timePressure + amount);
  h.alarmLoad = clamp(h.alarmLoad + amount * .35);
  if (!h.leakIsolated && state.roundIndex >= 1) {
    h.coolantInventory = clamp(h.coolantInventory - amount * .65);
    h.safetyMargin = clamp(h.safetyMargin - amount * .5);
    if (h.injectionLevel < 65 || state.roundIndex >= 4) h.coreCooling = clamp(h.coreCooling - amount * .45);
  }
}

function finalToolStatus(toolId, choices) {
  const safeInjection = ["maintain", "restore"].includes(choices.injection);
  if (toolId === "conservative") return safeInjection ? "effective" : "misapplied";
  if (toolId === "threeway") {
    if (choices.team === "silence") return "misapplied";
    return choices.report === "escalate" || choices.team === "safety" ? "effective" : "redundant";
  }
  if (toolId === "double") {
    if (choices.isolation === "none") return "misapplied";
    return choices.isolation === "isolate" ? "effective" : "redundant";
  }
  if (toolId === "procedure") {
    if (choices.injection === "stop" || choices.isolation === "none" || choices.report === "stable") return "misapplied";
    return safeInjection && choices.isolation === "isolate" ? "effective" : "redundant";
  }
  return "redundant";
}

function formatToolEvaluation(items) {
  return ["effective", "redundant", "misapplied"].map((status) => {
    const names = items.filter((item) => item.status === status).map((item) => item.name);
    return names.length ? `${TOOL_EFFECT_LABELS[status]}：${names.join("、")}` : "";
  }).filter(Boolean).join("；");
}

function evaluateToolSelection(round, selectedTools, decisionId, finalChoices = {}) {
  const rule = TOOL_DECISION_RULES[decisionId] || { effective: [], misapplied: [] };
  const actionLabel = round.id === "r7" ? "四項最後防線決策" : (round.decisions.find((decision) => decision.id === decisionId)?.title || "本次決策");
  const items = selectedTools.map((id) => {
    const tool = TOOLS.find((entry) => entry.id === id);
    const status = round.id === "r7" ? finalToolStatus(id, finalChoices) : rule.effective.includes(id) ? "effective" : rule.misapplied.includes(id) ? "misapplied" : "redundant";
    const explanation = status === "effective"
      ? `確實支持「${actionLabel}」：${tool?.description || ""}`
      : status === "misapplied"
        ? `與「${actionLabel}」不相符；使用工具的形式不能替代正確判斷。`
        : `在「${actionLabel}」中不是關鍵防線，未增加工具分數。`;
    return { id, name: tool?.name || id, status, label: TOOL_EFFECT_LABELS[status], explanation };
  });
  const counts = {
    effective: items.filter((item) => item.status === "effective").length,
    redundant: items.filter((item) => item.status === "redundant").length,
    misapplied: items.filter((item) => item.status === "misapplied").length,
  };
  const coordinationLoad = Math.max(0, selectedTools.length - 2);
  const coordinationPenalty = coordinationLoad ? .75 + Math.max(0, coordinationLoad - 1) * 1.25 : 0;
  const scoreDelta = Math.round((counts.effective * 1.15 - counts.misapplied - coordinationPenalty) * 100) / 100;
  const summary = `適用 ${counts.effective}・非必要 ${counts.redundant}・使用不當 ${counts.misapplied}${coordinationLoad ? `・協調負荷 ${coordinationLoad}` : ""}`;
  return { items, counts, coordinationLoad, coordinationPenalty, scoreDelta, summary, detail: formatToolEvaluation(items) };
}

function applyMethodScores(round) {
  const goodTraits = state.selectedTraits.filter((id) => round.traits.slice(0, 3).includes(id));
  const toolEvaluation = evaluateToolSelection(round, state.selectedTools, state.selectedDecision, state.finalChoices);
  state.score.culture += goodTraits.length * 1.5;
  state.score.tools += toolEvaluation.scoreDelta;
  state.score.awareness += Math.min(2, state.markedWarnings.length * .35);
  state.selectedTraits.forEach((id) => state.traitUse[id] = (state.traitUse[id] || 0) + 1);
  state.selectedTools.forEach((id) => state.toolUse[id] = (state.toolUse[id] || 0) + 1);
  toolEvaluation.items.filter((item) => item.status === "effective").forEach((item) => state.toolEffectiveUse[item.id] = (state.toolEffectiveUse[item.id] || 0) + 1);
  state.toolMisuseCount += toolEvaluation.counts.misapplied;
  if (toolEvaluation.coordinationLoad) state.hidden.timePressure = clamp(state.hidden.timePressure + toolEvaluation.coordinationLoad * 2);
  return toolEvaluation;
}

function applyDecision(round, decisionId) {
  const h = state.hidden;
  const f = state.flags;
  switch (decisionId) {
    case "r1-organize": h.situationalAwareness += 12; h.speakUpClimate += 8; h.alarmLoad -= 15; state.score.team += 1.4; state.score.culture += 1; break;
    case "r1-clear": h.situationalAwareness -= 9; h.timePressure += 9; h.alarmLoad -= 18; state.score.awareness -= 1; break;
    case "r1-solo": h.situationalAwareness -= 6; h.speakUpClimate -= 12; h.timePressure += 7; state.score.team -= 1; break;
    case "r2-accept": f.acceptedIndicator = true; h.playerBelievesValveClosed = true; h.situationalAwareness -= 13; state.chain.B = "active"; break;
    case "r2-verify": h.situationalAwareness += 11; state.chain.B = "delayed"; state.score.awareness += 2; break;
    case "r2-isolate": isolateLeak(true); state.chain.B = f.evidence >= 1 ? "broken" : "delayed"; if (f.evidence < 1) state.score.awareness -= .7; break;
    case "r3-isolate": isolateLeak(true); state.chain.C = "broken"; f.earlyIsolation = true; state.score.awareness += f.evidence >= 2 ? 2 : .4; break;
    case "r3-wait": state.chain.C = "delayed"; applyTimeDamage(8); break;
    case "r3-trust": state.chain.C = "active"; h.situationalAwareness -= 15; applyTimeDamage(9); break;
    case "r4-maintain": h.injectionLevel = 92; h.coreCooling += 9; h.safetyMargin += 7; state.chain.D = "broken"; state.chain.E = "broken"; state.score.culture += 1.5; break;
    case "r4-reduce": f.reducedInjection = true; h.injectionLevel = 62; state.chain.D = "delayed"; state.chain.E = "delayed"; if (!h.leakIsolated) { h.coolantInventory -= 10; h.coreCooling -= 8; } break;
    case "r4-stop": f.reducedInjection = true; f.severeReduction = true; h.playerBelievesSystemOverfilled = true; h.injectionLevel = 22; h.coolantInventory -= 18; h.coreCooling -= 22; h.safetyMargin -= 18; state.chain.D = "active"; state.chain.E = "active"; break;
    case "r5-reassess": h.situationalAwareness += 14; h.speakUpClimate += 13; state.chain.F = "broken"; state.score.team += 2; state.score.culture += 1.5; break;
    case "r5-senior": h.speakUpClimate -= 16; h.situationalAwareness -= 7; state.chain.F = "active"; if (h.injectionLevel < 70) h.coreCooling -= 8; break;
    case "r5-silence": f.suppressedDissent = true; h.speakUpClimate -= 28; h.situationalAwareness -= 11; state.chain.F = "worsened"; state.score.team -= 2; break;
    case "r6-recover": f.recovered = true; h.injectionLevel = 100; h.coreCooling += 28; h.coolantInventory += 15; h.safetyMargin += 17; h.situationalAwareness += 16; isolateLeak(false); state.chain.G = "broken"; state.score.culture += 2; break;
    case "r6-monitor": applyTimeDamage(riskLevel() === "high" ? 14 : 6); state.chain.G = riskLevel() === "high" ? "active" : "delayed"; break;
    case "r6-normalize": h.situationalAwareness -= 22; h.coreCooling -= 22; h.safetyMargin -= 18; state.chain.G = "worsened"; break;
  }
  Object.keys(h).forEach((key) => { if (typeof h[key] === "number") h[key] = clamp(h[key]); });
}

function isolateLeak(early) {
  state.hidden.leakIsolated = true;
  state.hidden.leakSeverity = clamp(state.hidden.leakSeverity - 18);
  state.hidden.safetyMargin = clamp(state.hidden.safetyMargin + 10);
  state.hidden.alarmLoad = clamp(state.hidden.alarmLoad - 25);
  state.chain.A = "broken";
  if (early) state.flags.earlyIsolation = true;
}

function applyFinalChoices() {
  const h = state.hidden;
  const f = state.flags;
  const c = state.finalChoices;
  if (c.injection === "restore") { h.injectionLevel = 100; h.coreCooling += 24; h.coolantInventory += 12; }
  else if (c.injection === "maintain") { h.coreCooling += 8; }
  else if (c.injection === "reduce") { f.reducedInjection = true; h.injectionLevel = 45; h.coreCooling -= 15; }
  else { f.severeReduction = true; h.injectionLevel = 0; h.coreCooling -= 32; }
  if (c.isolation === "isolate") isolateLeak(false);
  else if (c.isolation === "wait" && !h.leakIsolated) { applyTimeDamage(8); state.chain.A = "delayed"; }
  else if (!h.leakIsolated) { h.coreCooling -= 16; state.chain.A = "worsened"; }
  if (c.report === "escalate") { h.eventEscalated = true; h.technicalSupportActivated = true; state.score.culture += 1; }
  else { f.delayedReport = true; }
  if (c.team === "safety") { h.speakUpClimate += 18; state.score.team += 2; }
  else if (c.team === "schedule") { h.speakUpClimate -= 7; }
  else { f.suppressedDissent = true; h.speakUpClimate -= 25; state.chain.F = "worsened"; }
  f.finalSafe = ["maintain", "restore"].includes(c.injection) && c.isolation === "isolate" && c.report === "escalate" && c.team === "safety";
  if (f.finalSafe) state.chain.G = "broken";
  else if (h.coreCooling < 45 || c.injection === "stop") state.chain.G = "worsened";
  Object.keys(h).forEach((key) => { if (typeof h[key] === "number") h[key] = clamp(h[key]); });
}

function confirmDecision() {
  const round = currentRound();
  if (!canConfirm(round)) return;
  playCue("decision");
  const before = visibleStateSnapshot();
  const toolEvaluation = applyMethodScores(round);
  if (round.id === "r7") applyFinalChoices();
  else applyDecision(round, state.selectedDecision);
  if (!state.hidden.leakIsolated && state.roundIndex >= 1) applyTimeDamage(4 + state.roundIndex);
  const decisionTitle = round.id === "r7" ? "完成四項最後防線決策" : round.decisions.find((x) => x.id === state.selectedDecision)?.title;
  const after = visibleStateSnapshot();
  state.lastOutcome = buildOutcome(decisionTitle, before, after);
  state.lastOutcome.toolEvaluation = toolEvaluation;
  queueStatusFeedback(before, after, `決策：${decisionTitle}`);
  appendRoundLog("decision", "值班經理決策", decisionTitle);
  toolEvaluation.items.forEach((item) => appendRoundLog(`tool-${item.status}`, `工具評估・${item.label}`, `${item.name}：${item.explanation}`));
  state.records.push({
    round: round.number, time: round.time, title: round.title,
    decision: decisionTitle, markedWarnings: [...state.markedWarnings],
    investigations: [...state.investigationsUsed], traits: [...state.selectedTraits], tools: [...state.selectedTools], toolEvaluation,
    actionLog: state.roundActionLog.map((entry) => ({ ...entry })),
  });
  // 起始回合結束後，洩壓設備才進入「關閉指令送出但實際卡開」的隱藏狀態。
  if (round.id === "r1") state.chain.A = "active";
  modalOpen = false;
  if (round.id === "r7") return finishGame();
  state.roundIndex += 1;
  resetRoundState();
  saveState();
  renderGame();
  triggerFeedback("決策已執行・系統狀態已更新", "decision");
  window.scrollTo({ top: 0, behavior: state.settings.reducedMotion ? "auto" : "smooth" });
}

function visibleStateSnapshot() {
  return {
    safetyMargin: state.hidden.safetyMargin,
    situationalAwareness: state.hidden.situationalAwareness,
    speakUpClimate: state.hidden.speakUpClimate,
    timePressure: state.hidden.timePressure,
    alarmLoad: state.hidden.alarmLoad,
  };
}

function buildOutcome(decision, before, after) {
  const impacts = [];
  const checks = [
    ["safetyMargin", "核安裕度改善", "核安裕度下降", false],
    ["situationalAwareness", "情境認知提升", "情境認知下降", false],
    ["speakUpClimate", "發言環境改善", "發言意願下降", false],
    ["timePressure", "時間壓力降低", "時間壓力上升", true],
    ["alarmLoad", "警報數量減少", "警報負荷上升", true],
  ];
  let balance = 0;
  checks.forEach(([key, positiveText, negativeText, inverse]) => {
    const delta = after[key] - before[key];
    if (Math.abs(delta) < 3) return;
    const isPositive = inverse ? delta < 0 : delta > 0;
    impacts.push(isPositive ? positiveText : negativeText);
    balance += isPositive ? 1 : -1;
  });
  if (!impacts.length) impacts.push("可見狀態暫無明顯變化");
  return { decision, impacts: impacts.slice(0, 4), tone: balance < 0 ? "danger" : balance === 0 ? "warning" : "positive" };
}

function resetRoundState() {
  const round = currentRound();
  state.roundPoints = round.points;
  state.markedWarnings = [];
  state.investigationsUsed = [];
  state.investigationResults = [];
  state.roundActionLog = [];
  state.selectedTraits = [];
  state.selectedTools = [];
  state.selectedDecision = null;
  state.finalChoices = {};
  state.activeStep = "warning";
}

function resolveEnding() {
  const h = state.hidden, f = state.flags;
  const final = state.finalChoices;
  const severeCombo = f.acceptedIndicator && f.severeReduction && f.suppressedDissent && !h.leakIsolated && f.delayedReport;
  if (severeCombo || h.coreCooling < 25 || (state.chain.G === "worsened" && !h.leakIsolated)) return "E";
  if (h.coreCooling < 52 && (f.recovered || final.injection === "restore")) return "D";
  if (f.earlyIsolation && f.evidence >= 2 && !f.severeReduction && h.speakUpClimate >= 52) return "A";
  if ((f.recovered || f.finalSafe) && (f.reducedInjection || f.acceptedIndicator)) return "B";
  if (h.coreCooling < 60 || !h.leakIsolated) return "D";
  return "C";
}

function calculateScores() {
  const h = state.hidden;
  const control = clamp(Math.round(((h.safetyMargin + h.coreCooling + h.coolantInventory) / 300) * 30), 0, 30);
  const awareness = clamp(Math.round(state.score.awareness + h.situationalAwareness * .12), 0, 25);
  const culture = clamp(Math.round(state.score.culture + (state.flags.recovered ? 2 : 0)), 0, 20);
  const tools = clamp(Math.round(state.score.tools + state.flags.evidence * .7), 0, 15);
  const team = clamp(Math.round(state.score.team + h.speakUpClimate * .05), 0, 10);
  return { control, awareness, culture, tools, team, total: control + awareness + culture + tools + team };
}

function finishGame() {
  state.ending = resolveEnding();
  state.completedAt = new Date().toISOString();
  state.screen = "result";
  saveState();
  playEndingTransitionMusic();
  renderResult();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function renderResult() {
  setAtmosphere("normal");
  const ending = ENDINGS[state.ending || resolveEnding()];
  const scores = calculateScores();
  const unseen = state.records.reduce((sum, rec) => sum + (ROUNDS[rec.round - 1].warnings.length - rec.markedWarnings.length), 0);
  const topTraits = Object.entries(state.traitUse).sort((a,b) => b[1]-a[1]).slice(0,3).map(([id]) => TRAITS.find((x) => x.id === id)?.name).filter(Boolean);
  const topTools = Object.entries(state.toolEffectiveUse).sort((a,b) => b[1]-a[1]).slice(0,3).map(([id]) => TOOLS.find((x) => x.id === id)?.name).filter(Boolean);
  const toolTotals = state.records.reduce((totals, record) => {
    if (!record.toolEvaluation) return totals;
    totals.effective += record.toolEvaluation.counts.effective;
    totals.redundant += record.toolEvaluation.counts.redundant;
    totals.misapplied += record.toolEvaluation.counts.misapplied;
    totals.coordinationLoad += record.toolEvaluation.coordinationLoad;
    return totals;
  }, { effective: 0, redundant: 0, misapplied: 0, coordinationLoad: 0 });
  app.innerHTML = `<div class="shell">${topbar()}
    <section class="ending-hero ending-${ending.grade} pixel-panel" style="--ending-image:url('${ending.image}')">
      <div class="ending-copy"><div class="ending-grade">${ending.grade}</div><div class="eyebrow">事故結算 / ${scores.total} 分</div><h1>結局 ${ending.grade}｜${esc(ending.title)}</h1><p>${esc(ending.text)}</p></div>
    </section>
    <section class="score-grid" aria-label="評分摘要">
      ${scoreCard("事故控制", scores.control, 30)}${scoreCard("情境認知", scores.awareness, 25)}${scoreCard("核安文化", scores.culture, 20)}${scoreCard("人因工具", scores.tools, 15)}${scoreCard("團隊溝通", scores.team, 10)}
    </section>
    <section class="pixel-panel panel-pad result-share-panel">
      <div><div class="eyebrow">SHARE YOUR RESULT</div><h2>分享本次推演結果</h2><p class="muted">產生像素風結果圖，邀請其他玩家挑戰事故鏈。</p></div>
      <div><div class="final-actions"><button class="pixel-button primary share-result-button" data-action="share-result" ${shareInProgress ? "disabled" : ""}>${shareInProgress ? "正在產生結果圖…" : "分享本次結果"}</button><button class="pixel-button" data-action="download-result-card" ${shareInProgress ? "disabled" : ""}>下載結果圖</button></div><p class="muted small share-privacy-note">只包含結局、分數與常用方法，不會上傳決策紀錄或個人資料。</p></div>
    </section>
    <div class="report-grid">
      <section class="pixel-panel panel-pad"><div class="section-title"><h2>事故鏈回放</h2></div><div class="chain">${renderChain(true)}</div></section>
      <section class="pixel-panel panel-pad"><div class="section-title"><h2>個人學習報告</h2></div>
        <ul class="learning-list">
          <li>未標記的關鍵警訊共 <strong class="amber">${unseen}</strong> 項。</li>
          <li>常用特質：${esc(topTraits.join("、") || "尚無明顯運用")}</li>
          <li>有效運用工具：${esc(topTools.join("、") || "尚無明顯運用")}</li>
          <li>工具判定：適用 <strong>${toolTotals.effective}</strong> 次、非必要 <strong>${toolTotals.redundant}</strong> 次、使用不當 <strong class="danger">${toolTotals.misapplied}</strong> 次。</li>
          <li>${toolTotals.coordinationLoad ? `曾因同時採用過多工具產生 ${toolTotals.coordinationLoad} 級協調負荷。` : "工具選用保持聚焦，未產生額外協調負荷。"}</li>
          <li>${state.flags.recovered ? "你願意推翻原判斷，這是正向核安行為。" : "建議更早重新檢查最初假設。"}</li>
          <li>${state.flags.earlyIsolation ? "洩漏路徑在早期被切斷。" : "洩漏隔離有所延遲，安全裕度因此降低。"}</li>
          <li>${state.flags.suppressedDissent ? "不同意見曾受到壓制，這削弱了重要的人員防線。" : "團隊保有提出核安疑慮的空間。"}</li>
        </ul>
        <div class="dialogue"><strong>核心提醒</strong>儀表顯示不一定等於設備實際狀態。單一局部參數，也不能代表整個系統。</div>
      </section>
    </div>
    <section class="pixel-panel panel-pad education-debrief" style="margin-top:15px">
      <div class="section-title"><h2>事後揭露：失真的訊號</h2></div>
      <p class="debrief-lead">當儀表看似正常，你是否仍會相信其他警訊？控制盤呈現的是訊號，玩家仍須判斷它能否證明設備的實際狀態。</p>
      <div class="debrief-grid">
        <div><h3>本關卡要呈現的重點</h3><ul class="learning-list"><li>單一燈號不一定等於設備的實際機械位置。</li><li>局部水位不能單獨代表整個系統的冷卻劑存量。</li><li>在資訊不完整時，維持安全功能能保留較大的核安裕度。</li><li>弱訊號與不同意見可能是阻止事故擴大的重要防線。</li></ul></div>
        <div><h3>原始參考案例</h3><p>本關卡受 1979 年美國三哩島二號機事故啟發。事故中，洩壓閥在關閉指令後仍卡在開啟位置；控制室指示反映控制訊號而非實際閥位。人員又受到高調壓槽水位、警報負荷與既有推論影響，降低了緊急注水。</p><p class="muted small">遊戲已將電廠、設備名稱、時間與決策流程虛構化，目的在於討論核安文化與人因防錯，不是重現真實操作程序。</p></div>
      </div>
    </section>
    <section class="pixel-panel panel-pad" style="margin-top:15px"><div class="section-title"><h2>關鍵決策時間軸</h2></div><div class="timeline">${state.records.map((rec) => `<div class="timeline-item"><strong>${esc(rec.time)}</strong><div><span class="muted">回合 ${rec.round}｜${esc(rec.title)}</span><br>${esc(rec.decision)}</div></div>`).join("")}</div></section>
    <section class="pixel-panel panel-pad" style="margin-top:15px"><div class="section-title"><h2>事故原型說明</h2></div><p>本關卡由歷史核能事故中的人機介面、錯誤推論與組織溝通問題啟發，但所有電廠、角色與設備呈現均為教育目的之虛構內容，並非真實操作程序或熱水力模擬器。</p><div class="final-actions"><button class="pixel-button primary" data-action="reset">重新挑戰</button><button class="pixel-button" data-action="home">返回首頁</button></div></section>
    ${shareFallback ? renderShareFallback() : ""}
  </div>`;
}

function scoreCard(label, score, max) { return `<div class="score-card pixel-panel"><span>${label}</span><strong>${score} / ${max}</strong></div>`; }

function publicGameUrl() {
  const href = window.location?.href || "";
  if (!/^https:\/\//i.test(href)) return "";
  return href.split("#")[0].split("?")[0];
}

function resultShareDetails() {
  const ending = ENDINGS[state.ending || resolveEnding()];
  const scores = calculateScores();
  const topTrait = Object.entries(state.traitUse).sort((a, b) => b[1] - a[1]).map(([id]) => TRAITS.find((x) => x.id === id)?.name).find(Boolean) || "質疑的態度";
  const topTool = Object.entries(state.toolEffectiveUse).sort((a, b) => b[1] - a[1]).map(([id]) => TOOLS.find((x) => x.id === id)?.name).find(Boolean) || "替代參數確認";
  const url = publicGameUrl();
  return { ending, scores, topTrait, topTool, url, text: buildShareText(ending, scores, url) };
}

function buildShareText(ending, scores, url = "") {
  const invitation = "你能更早辨識失真的訊號、中斷事故鏈嗎？";
  return `我在《失真的訊號》完成核安文化決策推演：結局 ${ending.grade}「${ending.title}」，總分 ${scores.total}／100。${invitation}${url ? `\n${url}` : ""}`;
}

function resultCardFileName(ending) { return `distorted-signals-result-${ending.grade}.png`; }

function loadShareImage(source) {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = source;
  });
}

function canvasBlob(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("無法產生結果圖")), "image/png");
    } catch (error) { reject(error); }
  });
}

function drawCoverImage(context, image, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  context.drawImage(image, (image.width - sourceWidth) / 2, (image.height - sourceHeight) / 2, sourceWidth, sourceHeight, 0, 0, width, height);
}

function drawShareCard(details, backgroundImage = null) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("瀏覽器不支援結果圖產生功能");
  context.imageSmoothingEnabled = false;
  context.fillStyle = "#06111c";
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (backgroundImage) {
    drawCoverImage(context, backgroundImage, canvas.width, canvas.height);
    const shade = context.createLinearGradient(0, 0, 900, 0);
    shade.addColorStop(0, "rgba(3,11,18,.98)");
    shade.addColorStop(.62, "rgba(4,14,23,.86)");
    shade.addColorStop(1, "rgba(4,14,23,.54)");
    context.fillStyle = shade;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  const accent = { A: "#83ead3", B: "#8fd6e2", C: "#f0af35", D: "#ff8a62", E: "#ff756a" }[details.ending.grade] || "#52d6df";
  const font = '"Microsoft JhengHei", "Noto Sans TC", sans-serif';
  context.strokeStyle = accent;
  context.lineWidth = 6;
  context.strokeRect(24, 24, 1152, 582);
  context.fillStyle = "rgba(5,16,25,.88)";
  context.fillRect(48, 48, 1104, 534);

  context.fillStyle = "#89a4ad";
  context.font = `700 22px ${font}`;
  context.fillText("DISTORTED SIGNALS / 核安文化決策遊戲", 74, 89);
  context.fillStyle = accent;
  context.font = `900 166px ${font}`;
  context.fillText(details.ending.grade, 70, 260);
  context.fillStyle = "#d8edf0";
  context.font = `800 38px ${font}`;
  context.fillText(`結局 ${details.ending.grade}｜${details.ending.title}`, 270, 155, 820);
  context.fillStyle = accent;
  context.font = `900 62px ${font}`;
  context.fillText(`${details.scores.total} / 100`, 270, 232);

  const scoreRows = [
    ["事故控制", details.scores.control, 30], ["情境認知", details.scores.awareness, 25],
    ["核安文化", details.scores.culture, 20], ["人因工具", details.scores.tools, 15], ["團隊溝通", details.scores.team, 10],
  ];
  scoreRows.forEach(([label, value, maximum], index) => {
    const x = 74 + index * 216;
    const y = 330;
    context.fillStyle = "#9ab2ba";
    context.font = `700 19px ${font}`;
    context.fillText(label, x, y);
    context.fillStyle = "#132c3a";
    context.fillRect(x, y + 17, 182, 16);
    context.fillStyle = accent;
    context.fillRect(x, y + 17, Math.round(182 * value / maximum), 16);
    context.fillStyle = "#d8edf0";
    context.font = `800 25px ${font}`;
    context.fillText(`${value} / ${maximum}`, x, y + 72);
  });

  context.fillStyle = "rgba(12,35,48,.92)";
  context.fillRect(74, 443, 1052, 78);
  context.fillStyle = "#89a4ad";
  context.font = `700 18px ${font}`;
  context.fillText("常用核安文化特質", 94, 471);
  context.fillText("常用人因防錯工具", 610, 471);
  context.fillStyle = "#d8edf0";
  context.font = `800 23px ${font}`;
  context.fillText(details.topTrait.replace(/^特質\d+｜/, ""), 94, 504, 460);
  context.fillText(details.topTool, 610, 504, 460);
  context.fillStyle = accent;
  context.font = `800 20px ${font}`;
  context.fillText("你能更早辨識失真的訊號、中斷事故鏈嗎？", 74, 558);
  if (details.url) {
    context.textAlign = "right";
    context.fillStyle = "#9ab2ba";
    context.font = `600 16px ${font}`;
    context.fillText(details.url.replace(/^https?:\/\//, ""), 1126, 558, 450);
    context.textAlign = "left";
  }
  return canvas;
}

async function createResultCardBlob(details) {
  const image = await loadShareImage(details.ending.image);
  try { return await canvasBlob(drawShareCard(details, image)); }
  catch (_) { return canvasBlob(drawShareCard(details)); }
}

function renderShareFallback() {
  const hasUrl = Boolean(shareFallback.url);
  return `<div class="modal-backdrop share-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="share-title">
    <section class="modal pixel-panel share-modal">
      <div class="eyebrow">RESULT SHARE CARD</div><h2 id="share-title">分享本次推演結果</h2>
      <img class="share-card-preview" src="${shareFallback.imageUrl}" alt="本次遊戲結局分享圖預覽">
      <p class="share-copy-preview">${esc(shareFallback.text)}</p>
      ${hasUrl ? "" : '<p class="selection-note amber">目前是本機試玩，公開到 GitHub Pages 後，分享文字會自動附上遊戲網址。</p>'}
      <div class="modal-actions share-modal-actions"><button class="pixel-button primary" data-action="download-share-card">下載結果圖</button><button class="pixel-button" data-action="copy-share-text">複製分享文字</button>${hasUrl ? '<button class="pixel-button" data-action="copy-share-link">複製遊戲網址</button>' : ""}<button class="pixel-button ghost" data-action="close-share">關閉</button></div>
    </section>
  </div>`;
}

function closeShareFallback() {
  if (shareFallback?.imageUrl) URL.revokeObjectURL(shareFallback.imageUrl);
  shareFallback = null;
}

function downloadBlob(blob, filename) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

async function copyShareValue(value, successMessage) {
  if (!navigator.clipboard?.writeText) throw new Error("此瀏覽器不支援複製功能");
  await navigator.clipboard.writeText(value);
  showToast(successMessage);
}

async function prepareResultShare(mode = "share") {
  if (shareInProgress) return;
  shareInProgress = true;
  renderResult();
  try {
    const details = resultShareDetails();
    const blob = await createResultCardBlob(details);
    const filename = resultCardFileName(details.ending);
    if (mode === "download") {
      downloadBlob(blob, filename);
      showToast("結果圖已下載");
      return;
    }
    if (navigator.share) {
      const shareData = { title: `失真的訊號｜結局 ${details.ending.grade}`, text: buildShareText(details.ending, details.scores) };
      if (details.url) shareData.url = details.url;
      if (typeof File === "function") {
        const file = new File([blob], filename, { type: "image/png" });
        try { if (navigator.canShare?.({ files: [file] })) shareData.files = [file]; } catch (_) {}
      }
      try {
        await navigator.share(shareData);
        showToast("分享面板已開啟");
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    closeShareFallback();
    shareFallback = { ...details, blob, filename, imageUrl: URL.createObjectURL(blob) };
  } catch (error) {
    showToast(error?.message || "目前無法產生結果圖");
  } finally {
    shareInProgress = false;
    renderResult();
  }
}

function showToast(message) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.appendChild(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 2200);
}

function triggerFeedback(message, type = "select") {
  document.querySelector(".action-feedback")?.remove();
  const feedback = document.createElement("div");
  feedback.className = `action-feedback ${type}`;
  feedback.setAttribute("role", "status");
  feedback.textContent = message;
  document.body.appendChild(feedback);
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedback.remove(), 760);
}

function newGame() {
  closeShareFallback();
  const reducedMotion = state.settings?.reducedMotion || false;
  const audioEnabled = state.settings?.audioEnabled || false;
  const volume = state.settings?.volume ?? 0.55;
  const textSize = TEXT_SIZE_OPTIONS[state.settings?.textSize] ? state.settings.textSize : "large";
  state = initialState();
  state.settings.reducedMotion = reducedMotion;
  state.settings.audioEnabled = audioEnabled;
  state.settings.volume = volume;
  state.settings.textSize = textSize;
  localStorage.removeItem(SAVE_KEY);
  setScreen("briefing");
}

function advanceTutorial(step, message) {
  state.tutorial.step = step;
  saveState();
  renderTutorial();
  triggerFeedback(message, "select");
}

function handleTutorialAction(action, id) {
  const t = state.tutorial;
  if (action === "tutorial-read" && t.step === 0) {
    t.read = true;
    advanceTutorial(1, "已讀取未結事項・下一步：標記警訊");
    return;
  }
  if (action === "tutorial-warning" && t.step === 1) {
    if (id !== "unconfirmed") return showToast("再想想：請標記尚未完成確認、可能在交接後遺失的資訊");
    t.warning = true;
    playCue("mark");
    advanceTutorial(2, "警訊已標記・下一步：執行查證");
    return;
  }
  if (action === "tutorial-investigate" && t.step === 2) {
    if (id !== "records") return showToast("這項行動無法確認簽核狀態；請選能直接比對交接紀錄的查證");
    t.investigated = true;
    playCue("inspect");
    advanceTutorial(3, "查證完成・下一步：選擇應用方法");
    return;
  }
  if (action === "tutorial-method" && t.step === 3) {
    if (id === "trait-accountability") t.trait = !t.trait;
    else if (id === "tool-handover") t.tool = !t.tool;
    else return showToast(id.startsWith("trait-") ? "這次重點是由接班者負責追蹤未結事項" : "這次需要的是交接工具，不是工作完成後的檢討");
    if (t.trait && t.tool) return advanceTutorial(4, "方法已選定・下一步：作成決策");
    saveState(); renderTutorial();
    triggerFeedback(t.trait ? "已選擇特質：個人當責" : t.tool ? "已選擇工具：正式交接" : "已取消選擇", "select");
    return;
  }
  if (action === "tutorial-decision" && t.step === 4) {
    if (id !== "track") return showToast("簽核尚未完成，直接結案會讓未結事項失去追蹤");
    t.decision = true;
    saveState(); renderTutorial();
    triggerFeedback("決策已選定・請確認執行", "select");
    return;
  }
  if (action === "tutorial-confirm" && t.step === 4 && t.decision) {
    t.completed = true;
    playCue("decision");
    saveState(); renderTutorial();
    triggerFeedback("值班交接完成・正式事故即將開始", "decision");
  }
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  const { action, id, group } = button.dataset;
  if (action === "new-game") newGame();
  else if (action === "resume") setScreen(state.ending ? "result" : !state.tutorial.enteredGame && (state.tutorial.step > 0 || state.tutorial.completed) ? "tutorial" : "game");
  else if (action === "start-tutorial") { state.tutorial = initialTutorialState(); setScreen("tutorial"); }
  else if (action === "skip-tutorial" || action === "tutorial-finish") startRounds();
  else if (action.startsWith("tutorial-")) handleTutorialAction(action, id);
  else if (action === "home") { settingsMenuOpen = false; closeShareFallback(); setScreen("home"); }
  else if (action === "reset") { if (confirm("確定要清除目前進度並重新開始嗎？")) { settingsMenuOpen = false; closeShareFallback(); newGame(); } }
  else if (action === "text-size" && TEXT_SIZE_OPTIONS[id]) { state.settings.textSize = id; saveState(); render(); showToast(`控制室字體：${TEXT_SIZE_OPTIONS[id]}`); }
  else if (action === "share-result") prepareResultShare("share");
  else if (action === "download-result-card") prepareResultShare("download");
  else if (action === "download-share-card" && shareFallback) { downloadBlob(shareFallback.blob, shareFallback.filename); showToast("結果圖已下載"); }
  else if (action === "copy-share-text" && shareFallback) copyShareValue(shareFallback.text, "分享文字已複製").catch((error) => showToast(error.message));
  else if (action === "copy-share-link" && shareFallback?.url) copyShareValue(shareFallback.url, "遊戲網址已複製").catch((error) => showToast(error.message));
  else if (action === "close-share") { closeShareFallback(); renderResult(); }
  else if (action === "toggle-motion") { state.settings.reducedMotion = !state.settings.reducedMotion; saveState(); render(); }
  else if (action === "toggle-audio") toggleAudio();
  else if (action === "toggle-settings") { settingsMenuOpen = !settingsMenuOpen; renderGame(); }
  else if (action === "step") { state.activeStep = id; saveState(); renderGame(); triggerFeedback(`已切換至${{ warning: "警訊", investigate: "查證", method: "方法", decision: "決策" }[id]}步驟`, "select"); }
  else if (action === "warning") {
    playCue("mark");
    const index = Number(id); const pos = state.markedWarnings.indexOf(index);
    if (pos >= 0) {
      state.markedWarnings.splice(pos, 1);
      appendRoundLog("warning-cancel", "取消警訊標記", currentRound().warnings[index]);
    } else {
      state.markedWarnings.push(index);
      appendRoundLog("warning", "值班經理標記", currentRound().warnings[index]);
    }
    saveState(); renderGame();
    triggerFeedback(pos >= 0 ? "已取消警訊標記" : "警訊已加入清單", "mark");
  }
  else if (action === "investigate") investigate(id);
  else if (action === "select-trait") toggleMethodSelection("selectedTraits", id);
  else if (action === "select-tool") toggleMethodSelection("selectedTools", id);
  else if (action === "decision") { state.selectedDecision = id; saveState(); renderGame(); triggerFeedback("具體決策已選定", "select"); }
  else if (action === "final-choice") { state.finalChoices[group] = id; saveState(); renderGame(); triggerFeedback("最終行動已更新", "select"); }
  else if (action === "open-confirm") { modalOpen = true; renderGame(); }
  else if (action === "close-confirm") { modalOpen = false; renderGame(); }
  else if (action === "confirm-decision") confirmDecision();
});

app.addEventListener("input", (event) => {
  const input = event.target.closest('[data-action="volume"]');
  if (!input) return;
  state.settings.volume = Number(input.value);
  updateAudioVolume();
  saveState();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shareFallback) { closeShareFallback(); renderResult(); }
  else if (event.key === "Escape" && modalOpen) { modalOpen = false; renderGame(); }
  else if (event.key === "Escape" && settingsMenuOpen) { settingsMenuOpen = false; renderGame(); }
});

document.addEventListener("visibilitychange", () => {
  if (!audioEngine.context || !state.settings.audioEnabled) return;
  if (document.hidden) audioEngine.context.suspend().catch(() => {});
  else audioEngine.context.resume().catch(() => {});
});

window.__DISTORTED_SIGNALS__ = { ROUNDS, TRAITS, TOOLS, ENDINGS, AUDIO_SEGMENTS, TEXT_SIZE_OPTIONS, initialState, calculateScores, resolveEnding, buildLogEntries, renderSceneMessages, renderSpeakerAvatar, speakerAvatarClass, shouldRevealReliefDevicePossibility, sceneArtwork, alarmVisualLevel, alarmLoadLabel, buildStatusFeedback, evaluateToolSelection, renderGame, renderResult, buildShareText, resultCardFileName };
prepareAudioTracks();
render();
