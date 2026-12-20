/* Daily Calorie, Fasting & Hydration Lab — app.js
 * Static, client-side calculators:
 *   #calories  BMR / TDEE / target calories & macro split (Mifflin-St Jeor)
 *   #fasting   Intermittent fasting schedule planner (16:8, 14:10, 18:6, 20:4, 5:2)
 *   #hydration Daily water intake + exercise / climate adjustment & routine
 *   #summary   One-page daily target report (copy / print)
 * Inputs are kept only in this browser (localStorage). No data leaves the page.
 */
(function () {
  'use strict';

  var TAB_IDS = ['calories', 'fasting', 'hydration', 'summary'];
  var DEFAULT_LANG = 'ko';
  var STORE_LANG = 'cfl-lang';
  var STORE_THEME = 'cfl-theme';
  var STORE_DATA = 'cfl-data';
  var AFFILIATE_TRACKING_ID = 'utility-calorie-fasting';
  var MIN_CAL = { male: 1500, female: 1200 };
  var KCAL_PER_KG = 7700;

  var PROTOCOLS = {
    '14:10': { eat: 10, fast: 14 },
    '16:8': { eat: 8, fast: 16 },
    '18:6': { eat: 6, fast: 18 },
    '20:4': { eat: 4, fast: 20 },
    '5:2': { eat: null, fast: null }
  };
  var MACRO_PRESETS = {
    balanced: { carb: 40, protein: 30, fat: 30 },
    highprotein: { carb: 35, protein: 35, fat: 30 },
    lowcarb: { carb: 25, protein: 40, fat: 35 }
  };
  var EXAMPLES = {
    male30: { gender: 'male', age: 30, height: 175, weight: 72, activity: '1.55', goal: '-300', macro: 'balanced' },
    female35: { gender: 'female', age: 35, height: 162, weight: 58, activity: '1.375', goal: '-300', macro: 'balanced' }
  };
  var MILESTONES = [
    { h: 0, titleKey: 'fastMilestone0Title', descKey: 'fastMilestone0Desc' },
    { h: 4, titleKey: 'fastMilestone4Title', descKey: 'fastMilestone4Desc' },
    { h: 8, titleKey: 'fastMilestone8Title', descKey: 'fastMilestone8Desc' },
    { h: 12, titleKey: 'fastMilestone12Title', descKey: 'fastMilestone12Desc' },
    { h: 16, titleKey: 'fastMilestone16Title', descKey: 'fastMilestone16Desc' },
    { h: 18, titleKey: 'fastMilestone18Title', descKey: 'fastMilestone18Desc' }
  ];
  var WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
  var DAY_KEYS = { 1: 'dayMon', 2: 'dayTue', 3: 'dayWed', 4: 'dayThu', 5: 'dayFri', 6: 'daySat', 0: 'daySun' };
  var DAY_SHORT = { 1: 'dayMonShort', 2: 'dayTueShort', 3: 'dayWedShort', 4: 'dayThuShort', 5: 'dayFriShort', 6: 'daySatShort', 0: 'daySunShort' };
  var SLOT_KEYS = ['hydSlot1', 'hydSlot2', 'hydSlot3', 'hydSlot4', 'hydSlot5', 'hydSlot6', 'hydSlot7'];
  var SLOT_DESC = ['hydSlotDesc1', 'hydSlotDesc2', 'hydSlotDesc3', 'hydSlotDesc4', 'hydSlotDesc5', 'hydSlotDesc6', 'hydSlotDesc7'];
  var SLOT_FRACTIONS = [0.15, 0.12, 0.15, 0.14, 0.14, 0.15, 0.15];

  var state = {
    lang: DEFAULT_LANG,
    theme: 'light',
    tab: 'calories',
    initialized: false,
    calcTimer: null,
    results: {}
  };

  /* =====================================================================
   * 1. Strings (ko, en)
   * ===================================================================== */

  var STR = {
    skipLink: ['본문으로 건너뛰기', 'Skip to content'],
    brand: ['Daily Calorie, Fasting & Hydration Lab', 'Daily Calorie, Fasting & Hydration Lab'],
    brandTag: ['칼로리 · 간헐적 단식 · 물 섭취 계산기', 'Calorie · Fasting · Hydration calculators'],
    themeDark: ['다크', 'Dark'],
    themeLight: ['라이트', 'Light'],

    heroKicker: ['일반 건강·생활 참고용 · 2026 기준', 'General wellness reference · 2026'],
    heroTitle: ['하루 칼로리, 단식 시간표, 물 섭취량을 한 번에', 'Your daily calories, fasting window & hydration in one place'],
    heroSub: ['Mifflin-St Jeor 공식으로 기초대사량(BMR)·활동대사량(TDEE)·목표 칼로리와 탄단지 비율을 계산하고, 16:8 등 간헐적 단식 시간표와 체중·운동·기후를 반영한 물 섭취 루틴까지 하루 목표 리포트로 정리합니다.', 'Calculate BMR, TDEE, target calories and macros with the Mifflin-St Jeor formula, plan a 16:8 (or other) fasting schedule, and get a hydration routine adjusted for weight, exercise and climate — all in one daily target report.'],
    heroChip1: ['BMR·TDEE·탄단지', 'BMR · TDEE · Macros'],
    heroChip2: ['간헐적 단식 시간표', 'Intermittent fasting schedule'],
    heroChip3: ['물 섭취·운동 보정', 'Hydration + exercise adjustment'],
    heroChip4: ['하루 목표 리포트', 'Daily target report'],
    heroNotice: ['의학적 진단·처방이 아닌 일반 건강·생활 참고용 계산기입니다. 질환이 있거나 약을 복용 중이거나 임신·수유 중이라면 식단·단식·수분 섭취를 바꾸기 전에 의사·영양사와 상담하세요.', 'This is a general wellness reference calculator, not medical diagnosis or prescription. If you have a medical condition, take medication, or are pregnant or breastfeeding, talk to a doctor or dietitian before changing your diet, fasting or fluid intake.'],

    tabCalories: ['칼로리·탄단지', 'Calories & macros'],
    tabCaloriesSub: ['BMR·TDEE', 'BMR · TDEE'],
    tabFasting: ['간헐적 단식', 'Intermittent fasting'],
    tabFastingSub: ['16:8·5:2 시간표', '16:8 · 5:2 schedule'],
    tabHydration: ['물 섭취량', 'Hydration'],
    tabHydrationSub: ['운동·기후 보정', 'Exercise · climate'],
    tabSummary: ['하루 목표 리포트', 'Daily report'],
    tabSummarySub: ['요약·복사·인쇄', 'Summary · copy · print'],

    resultBadge: ['계산 결과', 'Result'],
    copyBtn: ['결과 복사', 'Copy result'],
    printBtn: ['인쇄하기', 'Print'],
    copiedMsg: ['결과를 복사했어요.', 'Copied to clipboard.'],
    copyFailedMsg: ['복사에 실패했어요. 텍스트를 길게 눌러 복사해 주세요.', 'Copy failed. Select the text and copy it manually.'],
    summaryFooter: ['일반 건강·생활 참고용 계산 결과이며 의학적 진단·처방이 아닙니다.', 'General wellness reference only — not medical diagnosis or prescription.'],
    printMeta: ['Daily Calorie, Fasting & Hydration Lab · 일반 건강·생활 참고용', 'Daily Calorie, Fasting & Hydration Lab · general wellness reference'],
    printInputs: ['입력값', 'Inputs'],
    printResults: ['결과', 'Results'],
    printDisclaimer: ['이 문서는 의학적 진단·처방이 아닌 일반 건강·생활 참고용 계산 결과입니다. 질환이 있거나 약을 복용 중이면 의사·영양사와 상담하세요.', 'This document is a general wellness reference, not medical diagnosis or prescription. Consult a doctor or dietitian if you have a condition or take medication.'],

    /* ---------- Calories ---------- */
    calTitle: ['BMR·TDEE·목표 칼로리 & 탄단지 계산기', 'BMR, TDEE, target calories & macro calculator'],
    calLead: ['성별·나이·키·몸무게와 활동량을 넣으면 Mifflin-St Jeor 공식으로 기초대사량(BMR)과 일일 총소비열량(TDEE), 목표 칼로리, 탄수화물·단백질·지방 필요량을 계산합니다.', 'Enter sex, age, height, weight and activity level to get BMR and TDEE from the Mifflin-St Jeor formula, plus target calories and carbohydrate, protein and fat needs.'],
    calInputTitle: ['신체 정보 입력', 'Enter your details'],
    calGenderLabel: ['성별', 'Sex'],
    calMale: ['남성', 'Male'],
    calFemale: ['여성', 'Female'],
    calAgeLabel: ['나이 (세)', 'Age (years)'],
    calHeightLabel: ['키 (cm)', 'Height (cm)'],
    calWeightLabel: ['몸무게 (kg)', 'Weight (kg)'],
    calActivityLabel: ['활동량', 'Activity level'],
    calActSedentary: ['거의 앉아서 지내요 (운동 거의 없음 · ×1.2)', 'Sedentary (little or no exercise · ×1.2)'],
    calActLight: ['가벼운 활동 (주 1~3회 운동 · ×1.375)', 'Light (exercise 1–3 days/week · ×1.375)'],
    calActModerate: ['보통 활동 (주 3~5회 운동 · ×1.55)', 'Moderate (exercise 3–5 days/week · ×1.55)'],
    calActActive: ['활발한 활동 (주 6~7회 운동 · ×1.725)', 'Active (exercise 6–7 days/week · ×1.725)'],
    calActVery: ['매우 활동적 (하루 2회 훈련·육체노동 · ×1.9)', 'Very active (two-a-day training or physical job · ×1.9)'],
    calGoalLabel: ['목표', 'Goal'],
    calGoalLose: ['감량 (−500 kcal)', 'Lose fat (−500 kcal)'],
    calGoalMild: ['완만한 감량 (−300 kcal)', 'Mild loss (−300 kcal)'],
    calGoalKeep: ['유지 (0)', 'Maintain (0)'],
    calGoalGain: ['증량 (+300 kcal)', 'Gain (+300 kcal)'],
    calMacroLabel: ['탄단지 비율 (탄수·단백·지방)', 'Macro split (carbs · protein · fat)'],
    calMacroBalanced: ['균형 40 / 30 / 30', 'Balanced 40 / 30 / 30'],
    calMacroHighProtein: ['고단백 35 / 35 / 30', 'High protein 35 / 35 / 30'],
    calMacroLowCarb: ['저탄수 25 / 40 / 35', 'Low carb 25 / 40 / 35'],
    calMacroCustom: ['직접 입력', 'Custom'],
    calCustomTitle: ['직접 비율 입력 (%)', 'Custom split (%)'],
    calCarbPct: ['탄수화물 %', 'Carbs %'],
    calProteinPct: ['단백질 %', 'Protein %'],
    calFatPct: ['지방 %', 'Fat %'],
    calCustomHint: ['합계가 100%가 아니면 입력 비율대로 자동 정규화합니다.', 'If the total is not 100%, the ratios are normalized automatically.'],
    calCustomNorm: ['합계 {sum}% → 100%로 정규화했습니다.', 'Total {sum}% → normalized to 100%.'],
    calPresetLabel: ['예시로 한 번에 채우기', 'Fill with an example'],
    calPresetMale: ['30세 남성 · 175cm · 72kg 예시', 'Example: 30-year-old male · 175 cm · 72 kg'],
    calPresetFemale: ['35세 여성 · 162cm · 58kg 예시', 'Example: 35-year-old female · 162 cm · 58 kg'],
    calFormSub: ['Mifflin-St Jeor 공식(1990)은 성인 기초대사량 추정에 가장 널리 쓰이는 공식입니다. 입력값은 이 브라우저에만 저장됩니다.', 'The Mifflin-St Jeor equation (1990) is the most widely used estimate for adult resting energy. Your inputs are stored only in this browser.'],
    calResultTitle: ['목표 일일 칼로리', 'Daily calorie target'],
    calTargetLabel: ['하루 목표 섭취 칼로리 (TDEE + 목표 조정)', 'Daily calorie target (TDEE + goal adjustment)'],
    calBmr: ['기초대사량 (BMR)', 'Basal metabolic rate (BMR)'],
    calTdee: ['일일 총소비열량 (TDEE)', 'Total daily energy (TDEE)'],
    calGoalDelta: ['목표 조정', 'Goal adjustment'],
    calWeeklyChange: ['주당 예상 체중 변화', 'Estimated weight change / week'],
    calMacroBreakdownTitle: ['탄단지 배분', 'Macro breakdown'],
    calCarb: ['탄수화물', 'Carbs'],
    calProtein: ['단백질', 'Protein'],
    calFat: ['지방', 'Fat'],
    calStatusKeep: ['체중 유지 모드입니다.', 'Weight-maintenance mode.'],
    calStatusLose: ['완만한 감량 — 주 약 {kg}kg 감소 예상', 'Mild loss — about {kg} kg/week down'],
    calStatusLoseFast: ['감량 — 주 약 {kg}kg 감소 예상', 'Fat loss — about {kg} kg/week down'],
    calStatusGain: ['증량 — 주 약 {kg}kg 증가 예상', 'Gain — about {kg} kg/week up'],
    calWeeklySub: ['한 달 약 {kg}kg', 'about {kg} kg/month'],
    calWeeklySubZero: ['체중 유지', 'weight maintained'],
    calWarnLow: ['목표 칼로리가 권장 최소 섭취량(여성 1,200 / 남성 1,500 kcal)보다 낮습니다. 무리한 감량은 근손실·대사 저하 위험이 있으니 ‘완만한 감량’으로 조정하거나 전문가와 상담하세요.', 'Your target is below the commonly recommended minimum (1,200 kcal for women, 1,500 kcal for men). Aggressive restriction risks muscle loss and a slower metabolism — try “Mild loss” or talk to a professional.'],
    calWarnBelowBmr: ['목표 칼로리가 기초대사량(BMR)보다 낮습니다. 장기간 유지하지 말고 전문가와 상담하세요.', 'Your target is below your BMR. Do not stay on this long term; consult a professional.'],
    calRowProfile: ['성별·나이·키·몸무게', 'Sex · age · height · weight'],
    calRowProfileVal: ['{gender} · {age}세 · {height}cm · {weight}kg', '{gender} · {age} y · {height} cm · {weight} kg'],
    calGroupBmr: ['기초대사량 (Mifflin-St Jeor)', 'Basal metabolic rate (Mifflin-St Jeor)'],
    calRowFormula: ['Mifflin-St Jeor 계산식', 'Mifflin-St Jeor equation'],
    calRowActivity: ['활동계수 ×{a}', 'Activity factor ×{a}'],
    calRowTdee: ['일일 총소비열량 (TDEE)', 'Total daily energy (TDEE)'],
    calRowGoal: ['목표 조정', 'Goal adjustment'],
    calRowTarget: ['목표 칼로리', 'Target calories'],
    calRowWeekly: ['주당 약 {kg}kg 변화', 'about {kg} kg/week'],
    calGroupMacro: ['탄단지 배분', 'Macro split'],
    calRowCarb: ['탄수화물 {p}%', 'Carbs {p}%'],
    calRowProtein: ['단백질 {p}%', 'Protein {p}%'],
    calRowFat: ['지방 {p}%', 'Fat {p}%'],
    calNote: ['Mifflin-St Jeor 공식 기반 추정치입니다. 실제 소비 열량은 개인차·근육량·유전·복용 약물 등에 따라 달라질 수 있으며, 체중 변화는 지방 1kg ≈ 7,700 kcal로 계산한 이론값입니다. 의학적 조언이 아닙니다.', 'An estimate based on the Mifflin-St Jeor equation. Real energy use varies with body composition, genetics, medication and more. Weight change assumes 1 kg of fat ≈ 7,700 kcal and is theoretical. Not medical advice.'],
    calFact1: ['Mifflin-St Jeor 공식: 남성은 10×체중(kg) + 6.25×키(cm) − 5×나이 + 5, 여성은 같은 식에서 마지막을 −161로 계산합니다.', 'Mifflin-St Jeor: men use 10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5; women use the same formula with −161 at the end.'],
    calFact2: ['TDEE = BMR × 활동계수(1.2~1.9). 활동량을 실제보다 높게 잡으면 목표 칼로리가 과대평가됩니다.', 'TDEE = BMR × activity factor (1.2–1.9). Overstating your activity overestimates your target calories.'],
    calFact3: ['체지방 1kg 변화에는 약 7,700 kcal의 열량 차이가 필요합니다. 하루 −500 kcal면 이론상 주 약 0.45kg 감소입니다.', 'Changing body fat by 1 kg needs about a 7,700 kcal difference. A −500 kcal/day deficit is about 0.45 kg/week in theory.'],
    calFact4: ['단백질은 체중 1kg당 1.6~2.2g 범위가 운동하는 사람에게 흔히 권장됩니다. 고단백 프리셋(35%)은 목표 2,000 kcal에서 약 175g입니다.', 'Protein of 1.6–2.2 g per kg of body weight is a common recommendation for active people. The high-protein preset (35%) gives about 175 g at 2,000 kcal.'],

    /* ---------- Fasting ---------- */
    fastTitle: ['간헐적 단식(16:8·14:10·18:6·20:4·5:2) 시간표 플래너', 'Intermittent fasting (16:8 · 14:10 · 18:6 · 20:4 · 5:2) schedule planner'],
    fastLead: ['단식 방식을 고르고 첫 식사 시작 시각(또는 마지막 식사 종료 시각)을 넣으면 식사 윈도우·단식 윈도우와 시간대별 대사 전환 참고 타임라인, 주간 플랜을 만들어 드립니다.', 'Pick a protocol and enter when your first meal starts (or your last meal ends) to get your eating and fasting windows, a reference timeline of metabolic shifts, and a weekly plan.'],
    fastInputTitle: ['단식 플랜 입력', 'Plan inputs'],
    fastProtocolLabel: ['단식 방식', 'Fasting protocol'],
    fastAnchorLabel: ['시간 기준', 'Anchor time'],
    fastAnchorFirst: ['첫 식사 시작 시각', 'First meal start'],
    fastAnchorLast: ['마지막 식사 종료 시각', 'Last meal end'],
    fastTimeLabel: ['기준 시각', 'Anchor time'],
    fastTime52First: ['저열량일 첫 식사 시작 시각', 'Low-calorie day: first meal start'],
    fastTime52Last: ['저열량일 마지막 식사 종료 시각', 'Low-calorie day: last meal end'],
    fast52Title: ['5:2 저열량일 설정', '5:2 low-calorie days'],
    fast52Day1: ['저열량일 1', 'Low-calorie day 1'],
    fast52Day2: ['저열량일 2', 'Low-calorie day 2'],
    fast52KcalLabel: ['저열량일 칼로리 한도', 'Low-calorie day limit'],
    fast52Kcal500: ['500 kcal (여성 기준)', '500 kcal (women’s guide)'],
    fast52Kcal600: ['600 kcal (남성 기준)', '600 kcal (men’s guide)'],
    dayMon: ['월요일', 'Monday'], dayTue: ['화요일', 'Tuesday'], dayWed: ['수요일', 'Wednesday'],
    dayThu: ['목요일', 'Thursday'], dayFri: ['금요일', 'Friday'], daySat: ['토요일', 'Saturday'], daySun: ['일요일', 'Sunday'],
    dayMonShort: ['월', 'Mon'], dayTueShort: ['화', 'Tue'], dayWedShort: ['수', 'Wed'],
    dayThuShort: ['목', 'Thu'], dayFriShort: ['금', 'Fri'], daySatShort: ['토', 'Sat'], daySunShort: ['일', 'Sun'],
    fastFormSub: ['물·무가당 차·블랙커피는 단식 중에도 열량 없이 마실 수 있습니다. 5:2는 주 2일을 500~600 kcal로 먹는 방식이라 식사 시간 제한은 두지 않습니다.', 'Water, unsweetened tea and black coffee are fine while fasting. 5:2 sets two weekly days at 500–600 kcal instead of limiting meal times.'],
    fastResultTitle: ['단식 · 식사 시간표', 'Fasting & eating schedule'],
    fastWindowBigLabel: ['단식 윈도우', 'Fasting window'],
    fast52BigLabel: ['저열량일 (주 2일)', 'Low-calorie days (2 per week)'],
    fastEatWindow: ['식사 윈도우', 'Eating window'],
    fastFastHours: ['단식 시간', 'Fasting time'],
    fastEatHours: ['식사 시간', 'Eating time'],
    fastFirstMeal: ['첫 식사', 'First meal'],
    fastLastMeal: ['마지막 식사', 'Last meal'],
    fastHoursUnit: ['{n}시간', '{n} h'],
    fastStatusLine: ['식사 {eat}시간 · 단식 {fast}시간', '{eat} h eating · {fast} h fasting'],
    fast52StatusLine: ['저열량일 {kcal} kcal', 'Low-calorie days · {kcal} kcal'],
    fast52NoWindow: ['시간 제한 없음', 'No time limit'],
    fastTimelineTitle: ['단식 중 참고 타임라인 (마지막 식사 이후)', 'Reference timeline during the fast (after your last meal)'],
    fastTimelineNote: ['대사 전환 시점은 개인차가 크며, 아래 시간은 일반적인 참고 범위입니다.', 'Metabolic shifts vary a lot between people; the times below are a general reference range.'],
    fastMilestone0Title: ['마지막 식사 종료 · 소화 시작', 'Last meal ends · digestion begins'],
    fastMilestone0Desc: ['혈당과 인슐린이 올라가고 몸이 음식을 흡수·저장합니다.', 'Blood sugar and insulin rise as your body absorbs and stores the meal.'],
    fastMilestone4Title: ['혈당 안정', 'Blood sugar settles'],
    fastMilestone4Desc: ['인슐린이 내려가고 간이 저장된 글리코겐을 꺼내 쓰기 시작합니다.', 'Insulin falls and the liver starts drawing on stored glycogen.'],
    fastMilestone8Title: ['글리코겐 고갈 시작', 'Glycogen starts to run low'],
    fastMilestone8Desc: ['간 글리코겐이 줄면서 지방산 사용이 늘기 시작합니다.', 'Liver glycogen drops and fatty acid use begins to rise.'],
    fastMilestone12Title: ['지방 연소 전환', 'Switch to fat burning'],
    fastMilestone12Desc: ['인슐린이 낮게 유지되며 지방 분해(리폴리시스)가 본격화되는 시점입니다. (12시간 전후)', 'Insulin stays low and fat breakdown (lipolysis) ramps up — around the 12-hour mark.'],
    fastMilestone16Title: ['지방 연소 증가 · 케톤 상승 시작', 'More fat burning · ketones begin to rise'],
    fastMilestone16Desc: ['간에서 케톤체를 만들기 시작합니다. 개인차가 크고, 16시간 단식은 이 구간의 시작점에 해당합니다.', 'The liver starts producing ketones. Individual variation is large; a 16-hour fast sits at the start of this phase.'],
    fastMilestone18Title: ['케톤 본격 생성 · 자가포식 연구 영역', 'Ketones rise further · autophagy research zone'],
    fastMilestone18Desc: ['케톤이 더 늘고 세포 정리(자가포식) 관련 연구가 많은 구간이지만, 사람에서의 효과는 개인차가 크고 근거가 제한적입니다.', 'Ketones climb and cell-cleanup (autophagy) research concentrates here, but effects in humans vary widely and evidence is limited.'],
    fastMilestoneEndTitle: ['단식 종료 · 첫 식사', 'Fast ends · first meal'],
    fastMilestoneEndDesc: ['단식을 깨는 첫 식사는 과식하지 말고 단백질과 채소부터 천천히 드세요. 12~16시간대에는 지방 연소와 케톤 생성이 늘기 시작합니다(개인차 있음).', 'Break the fast gently — protein and vegetables first, no binge. Around 12–16 hours, fat burning and ketone production begin to rise (varies by person).'],
    fast52PlanTitle: ['5:2 주간 플랜', '5:2 weekly plan'],
    fast52PlanDesc: ['{day1}·{day2}은 저열량일({kcal} kcal), 나머지 5일은 평소와 같이 균형 있게 먹습니다. 저열량일에는 단백질·채소 위주로 나눠 먹고 물을 충분히 마시세요.', '{day1} and {day2} are low-calorie days ({kcal} kcal); eat balanced meals on the other five days. On low-calorie days, split protein and vegetables into small meals and drink plenty of water.'],
    fast52TimelineTitle: ['저열량일 시간표 ({kcal} kcal)', 'Low-calorie day schedule ({kcal} kcal)'],
    fast52Meal1: ['첫 식사', 'First meal'],
    fast52Meal2: ['둘째 식사', 'Second meal'],
    fast52Snack: ['간식', 'Snack'],
    fast52MealDesc: ['약 {kcal} kcal · 단백질·채소 위주', 'About {kcal} kcal · protein and vegetables'],
    fast52SnackDesc: ['약 {kcal} kcal · 가벼운 채소·과일', 'About {kcal} kcal · light vegetables or fruit'],
    fastPlanTitle: ['주간 플랜 텍스트', 'Weekly plan text'],
    fastPlanCopy: ['주간 플랜 복사', 'Copy weekly plan'],
    fastPlanHeader: ['[{proto} 간헐적 단식 주간 플랜]', '[{proto} intermittent fasting weekly plan]'],
    fastPlanEating: ['식사 윈도우: 매일 {start} – {end} ({h}시간)', 'Eating window: daily {start} – {end} ({h} h)'],
    fastPlanFasting: ['단식 윈도우: 매일 {start} – {end} ({h}시간)', 'Fasting window: daily {start} – {end} ({h} h)'],
    fastPlanRow: ['{day}: 식사 {eatStart}–{eatEnd} · 단식 {fastStart}–{fastEnd}', '{day}: eat {eatStart}–{eatEnd} · fast {fastStart}–{fastEnd}'],
    fastPlanTips: ['참고: 단식 중 물·무가당 차·블랙커피는 가능합니다. 어지럼·두통·집중력 저하가 있으면 중단하고 식사하세요.', 'Note: water, unsweetened tea and black coffee are fine while fasting. If you feel dizzy, get a headache or lose focus, stop and eat.'],
    fast52PlanHeader: ['[5:2 간헐적 단식 주간 플랜]', '[5:2 intermittent fasting weekly plan]'],
    fast52PlanLowDays: ['저열량일: {days} (각 {kcal} kcal 이하)', 'Low-calorie days: {days} (up to {kcal} kcal each)'],
    fast52PlanSchedule: ['저열량일 시간표: {times}', 'Low-calorie day schedule: {times}'],
    fast52PlanLineLow: ['{day}: 저열량일 ({kcal} kcal 이하) — {times}', '{day}: low-calorie day (up to {kcal} kcal) — {times}'],
    fast52PlanLineNormal: ['{day}: 일반 식사일 (균형식)', '{day}: regular day (balanced meals)'],
    fast52PlanTips: ['참고: 저열량일에는 단백질·채소 위주로 먹고 물을 충분히 마시세요. 저열량일을 연속으로 두지 말고, 몸이 힘들면 일반 식사일로 바꾸세요.', 'Note: on low-calorie days eat protein and vegetables and drink plenty of water. Do not put the two days back to back, and switch to a regular day if you feel unwell.'],
    fastWarnSameDay: ['저열량일 1과 저열량일 2가 같습니다. 서로 다른 요일로 바꿔 주세요.', 'Low-calorie day 1 and day 2 are the same. Please choose two different days.'],
    fastNote: ['간헐적 단식은 의학적 치료가 아닙니다. 임신·수유부, 성장기 청소년, 저체중(BMI 18.5 미만), 당뇨병 약물 복용자, 섭식장애 경험자는 의료진과 상담 없이 시도하지 마세요. 두통·어지럼·가슴 두근거림·극심한 허기가 있으면 즉시 중단하세요.', 'Intermittent fasting is not a medical treatment. Do not try it without medical advice if you are pregnant or breastfeeding, still growing, underweight (BMI below 18.5), taking diabetes medication, or have had an eating disorder. Stop at once if you get a headache, dizziness, palpitations or intense hunger.'],
    fastFact1: ['가장 많이 연구된 방식은 16:8(8시간 식사·16시간 단식)입니다.', 'The most studied protocol is 16:8 (8-hour eating window, 16-hour fast).'],
    fastFact2: ['단식 시간에는 열량이 있는 음료(설탕·우유·크림·주스)를 피하고 물·무가당 차·블랙커피를 마십니다.', 'During the fast avoid drinks with calories (sugar, milk, cream, juice) and stick to water, unsweetened tea or black coffee.'],
    fastFact3: ['14:10은 저녁 식사를 일찍 마치는 습관으로, 18:6·20:4는 식사 시간이 짧아 영양 균형을 맞추기 어려울 수 있습니다.', '14:10 works well as an early-dinner habit; 18:6 and 20:4 leave short windows that can make balanced nutrition harder.'],
    fastFact4: ['5:2는 연속되지 않은 주 2일을 저열량으로 먹는 방식으로, 식사 시간 제한은 두지 않습니다.', '5:2 sets two non-consecutive days a week at low calories and does not restrict meal times.'],

    /* ---------- Hydration ---------- */
    hydTitle: ['일일 물 섭취량 & 운동·기후 보정 계산기', 'Daily hydration calculator with exercise & climate adjustment'],
    hydLead: ['체중·운동 시간·환경·커피·차 섭취를 넣으면 권장 총 수분 섭취량(L·ml·250ml 컵 수)과 기상부터 취침까지 시간대별 물 마시기 루틴을 만들어 드립니다.', 'Enter weight, exercise time, climate and coffee or tea intake to get your recommended total fluid intake (L, ml, 250 ml cups) and an hour-by-hour water routine from waking to bedtime.'],
    hydInputTitle: ['섭취 조건 입력', 'Your conditions'],
    hydWeightLabel: ['몸무게 (kg)', 'Weight (kg)'],
    hydExerciseLabel: ['하루 운동 시간 (분)', 'Daily exercise (minutes)'],
    hydClimateLabel: ['기후·활동 환경', 'Climate & activity setting'],
    hydClimateNormal: ['보통 (실내 위주·온화한 날씨)', 'Normal (mostly indoors, mild weather)'],
    hydClimateHot: ['더움·건조·고온 (땀을 많이 흘리는 환경)', 'Hot, dry or humid (sweaty conditions)'],
    hydCaffeineLabel: ['커피·차 섭취 (잔/일)', 'Coffee & tea (cups/day)'],
    hydCaffeineHint: ['커피·차도 수분에 포함되지만 이뇨 작용을 보정해 1잔당 100ml를 더합니다.', 'Coffee and tea count as fluid, but we add 100 ml per cup to allow for their diuretic effect.'],
    hydWakeLabel: ['기상 시각', 'Wake time'],
    hydBedLabel: ['취침 시각', 'Bedtime'],
    hydFormSub: ['체중 1kg당 30ml를 기본으로 하고, 운동(분×10ml)·더위(기본량의 15%)·카페인(잔×100ml)을 더합니다. 식사·과일에서 얻는 수분은 별도입니다.', 'Base is 30 ml per kg of body weight, plus exercise (minutes × 10 ml), hot climate (15% of base) and caffeine (cups × 100 ml). Water from food and fruit is additional.'],
    hydResultTitle: ['권장 총 수분 섭취량', 'Recommended total fluid intake'],
    hydTotalLabel: ['하루 총 수분 섭취량 (음료 기준)', 'Total fluid per day (drinks)'],
    hydBase: ['체중 기준량 (×30ml/kg)', 'Weight base (×30 ml/kg)'],
    hydExerciseBonus: ['운동 보충량', 'Exercise bonus'],
    hydClimateBonus: ['더위·건조 보정', 'Hot / dry bonus'],
    hydCaffeineBonus: ['커피·차 보정', 'Coffee & tea bonus'],
    hydCupsStatus: ['250ml 컵 {cups}잔', '{cups} cups (250 ml)'],
    hydCupShort: ['{n}잔', '{n} cups'],
    hydRoutineTitle: ['기상~취침 물 마시기 루틴', 'Water routine from waking to bedtime'],
    hydRoutineTime: ['시간', 'Time'],
    hydRoutineWhen: ['루틴', 'Routine'],
    hydRoutineAmount: ['양', 'Amount'],
    hydRoutineNote: ['시간대별 배분은 예시이며, 목이 마를 때는 언제든 마셔도 됩니다.', 'The amounts per time slot are a suggestion — drink whenever you are thirsty.'],
    hydSlot1: ['기상 직후', 'Right after waking'],
    hydSlot2: ['오전 중', 'Mid-morning'],
    hydSlot3: ['점심 무렵', 'Around lunch'],
    hydSlot4: ['오후 초', 'Early afternoon'],
    hydSlot5: ['오후 늦게', 'Late afternoon'],
    hydSlot6: ['저녁 무렵', 'Around dinner'],
    hydSlot7: ['취침 전', 'Before bed'],
    hydSlotDesc1: ['밤새 빠진 수분을 채우는 첫 잔', 'First glass to replace overnight losses'],
    hydSlotDesc2: ['오전에 조금씩 나눠 마시기', 'Sip steadily through the morning'],
    hydSlotDesc3: ['식사 전후에 한 잔', 'A glass around lunch'],
    hydSlotDesc4: ['집중이 떨어질 때 한 잔', 'A glass when focus dips'],
    hydSlotDesc5: ['가장 많이 마셔도 좋은 시간대', 'A good time to drink most of it'],
    hydSlotDesc6: ['식사와 함께 한 잔', 'A glass with dinner'],
    hydSlotDesc7: ['잠들기 30분 전까지 가볍게', 'A light glass up to 30 min before bed'],
    hydExerciseRow: ['운동 전·중', 'Before & during exercise'],
    hydExerciseRowDesc: ['운동 30분 전에 한 잔(250ml), 나머지는 운동 중 나눠 마시기', 'One glass (250 ml) 30 min before, the rest spread through the workout'],
    hydExerciseRowTime: ['운동 전후', 'Workout'],
    hydNote: ['총 수분(음료) 기준 추정치입니다. 소변 색이 연한 노란색이면 수분이 충분하고, 진한 노란색이면 물을 더 마시세요. 신장질환·심부전 등 수분 제한이 필요한 경우에는 반드시 의사와 상담하세요.', 'An estimate for total fluids from drinks. Pale yellow urine usually means you are well hydrated; dark yellow means drink more. If you need fluid restriction (kidney disease, heart failure and similar), always follow your doctor’s advice.'],
    hydFact1: ['체중 1kg당 약 30ml가 기본 추정치입니다(70kg → 2,100ml).', 'A base estimate of about 30 ml per kg of body weight (70 kg → 2,100 ml).'],
    hydFact2: ['운동 중에는 1시간당 약 500~1,000ml를 나눠 마시는 것이 일반적입니다(이 계산기는 분당 10ml, 1시간 600ml 적용).', 'During exercise, about 500–1,000 ml per hour is typical (this calculator uses 10 ml per minute, 600 ml per hour).'],
    hydFact3: ['더운 날씨·건조한 실내·고온 환경에서는 땀 손실이 커져 수분 필요량이 약 15% 늘어납니다.', 'Hot weather, dry indoor air or high heat increase sweat losses, raising fluid needs by about 15%.'],
    hydFact4: ['커피·차는 수분 공급원이지만 카페인 이뇨 작용을 고려해 1잔당 100ml를 추가 보충으로 잡았습니다.', 'Coffee and tea do supply fluid, but we add 100 ml per cup to allow for caffeine’s diuretic effect.'],

    /* ---------- Summary ---------- */
    sumTitle: ['내 하루 목표 리포트', 'My daily target report'],
    sumLead: ['1~3탭에서 입력한 내용을 바탕으로 오늘의 칼로리·탄단지·단식 시간표·물 마시기 루틴을 한 장으로 정리합니다.', 'Collects your calories and macros, fasting schedule and water routine from tabs 1–3 into one page for today.'],
    sumCalBlock: ['칼로리 & 탄단지', 'Calories & macros'],
    sumFastBlock: ['간헐적 단식', 'Intermittent fasting'],
    sumHydBlock: ['물 섭취', 'Hydration'],
    sumEdit: ['계산기로 이동 →', 'Edit →'],
    sumCalTarget: ['목표 칼로리', 'Target calories'],
    sumHydTotal: ['총 수분', 'Total fluid'],
    sumRoutineTitle: ['하루 루틴 체크리스트', 'Daily routine checklist'],
    sumNote: ['이 리포트는 일반적인 건강·생활 참고용이며 의학적 진단·처방이 아닙니다. 몸 상태에 맞지 않으면 즉시 중단하고 의사·영양사와 상담하세요.', 'This report is general wellness information, not medical diagnosis or prescription. Stop if it does not suit you and consult a doctor or dietitian.'],
    sumCopy: ['리포트 복사', 'Copy report'],
    sumPrint: ['리포트 인쇄', 'Print report'],
    sumListBmrTdee: ['BMR / TDEE', 'BMR / TDEE'],
    sumListGoal: ['목표', 'Goal'],
    sumListWeekly: ['주당 변화', 'Weekly change'],
    sumListCarbs: ['탄수화물', 'Carbs'],
    sumListProtein: ['단백질', 'Protein'],
    sumListFat: ['지방', 'Fat'],
    sumListEatWindow: ['식사 윈도우', 'Eating window'],
    sumListFastWindow: ['단식 윈도우', 'Fasting window'],
    sumListFastTime: ['단식 시간', 'Fasting time'],
    sumListEatTime: ['식사 시간', 'Eating time'],
    sumListLowDays: ['저열량일', 'Low-calorie days'],
    sumListKcalLimit: ['칼로리 한도', 'Calorie limit'],
    sumListFirstMeal: ['첫 식사', 'First meal'],
    sumListLastMeal: ['마지막 식사', 'Last meal'],
    sumListCups: ['250ml 컵', '250 ml cups'],
    sumListExercise: ['운동 보충', 'Exercise bonus'],
    sumListClimate: ['더위·건조 보정', 'Hot / dry bonus'],
    sumListCaffeine: ['커피·차 보정', 'Coffee & tea bonus'],
    sumListRoutine: ['루틴', 'Routine'],
    sumFastSubTRE: ['{proto} 간헐적 단식', '{proto} intermittent fasting'],
    sumFastSub52: ['5:2 간헐적 단식', '5:2 intermittent fasting'],
    sumRoutineWake: ['기상 직후 물 한 잔 ({time} · {ml}ml)', 'A glass of water on waking ({time} · {ml} ml)'],
    sumRoutineFirstMeal: ['첫 식사 시작 ({time}) — 식사 윈도우 {window}', 'First meal ({time}) — eating window {window}'],
    sumRoutineLastMeal: ['마지막 식사 마치기 ({time}) — 단식 시작', 'Finish last meal ({time}) — fasting starts'],
    sumRoutineFasting: ['단식 중에는 물·무가당 차·블랙커피만 마시기', 'While fasting, only water, unsweetened tea and black coffee'],
    sumRoutine52Low: ['{days} 저열량일 {kcal} kcal 이내로 먹기', 'Low-calorie day ({days}): stay under {kcal} kcal'],
    sumRoutine52Normal: ['일반 식사일은 균형식으로 먹기', 'Regular days: eat balanced meals'],
    sumRoutineHydration: ['시간대별 물 마시기 루틴 지키기 (총 {ml}ml)', 'Follow the water routine through the day (total {ml} ml)'],
    sumRoutineBed: ['취침 전 가볍게 한 잔 ({time})', 'A light glass before bed ({time})'],
    sumRoutineStop: ['어지럼·두통 등 몸이 힘들면 즉시 중단하기', 'Stop immediately if you feel dizzy, get a headache or feel unwell'],

    /* ---------- FAQ ---------- */
    faqTitle: ['자주 묻는 질문', 'Frequently asked questions'],
    faq1Q: ['BMR과 TDEE는 무엇이 다른가요?', 'What is the difference between BMR and TDEE?'],
    faq1A: ['BMR(기초대사량)은 아무것도 하지 않고 누워 있을 때 몸을 유지하는 데 쓰는 열량이고, TDEE(일일 총소비열량)는 BMR에 활동·소화·체온 유지 등을 더한 하루 총소비 열량입니다. 목표 칼로리는 이 TDEE에서 빼거나 더해 정합니다.', 'BMR (basal metabolic rate) is the energy your body uses at complete rest. TDEE (total daily energy expenditure) adds activity, digestion and temperature regulation on top of BMR. Your target calories are set by subtracting from or adding to TDEE.'],
    faq2Q: ['살을 빼려면 하루 몇 kcal를 줄여야 하나요?', 'How many calories should I cut to lose weight?'],
    faq2A: ['일반적으로 하루 300~500 kcal 정도를 줄이는 완만한 감량이 권장됩니다. 체지방 1kg은 약 7,700 kcal이므로 하루 −500 kcal면 이론상 주 약 0.45kg 감소입니다. 목표 칼로리가 권장 최소 섭취량(여성 1,200 / 남성 1,500 kcal)보다 낮아지지 않게 조정하세요.', 'A mild deficit of about 300–500 kcal a day is generally recommended. Since 1 kg of body fat is roughly 7,700 kcal, −500 kcal a day is about 0.45 kg/week in theory. Keep your target above the commonly recommended minimum (1,200 kcal for women, 1,500 kcal for men).'],
    faq3Q: ['16:8 단식 중에는 물·커피를 마셔도 되나요?', 'Can I drink water or coffee during a 16:8 fast?'],
    faq3A: ['물, 탄산수, 무가당 차, 블랙커피처럼 열량이 거의 없는 음료는 단식 중에도 마실 수 있습니다. 설탕·우유·크림·꿀·주스가 들어간 음료는 단식을 깨므로 피하세요.', 'Water, sparkling water, unsweetened tea and black coffee have almost no calories and are fine while fasting. Drinks with sugar, milk, cream, honey or juice break the fast.'],
    faq4Q: ['하루에 물을 얼마나 마셔야 하나요?', 'How much water should I drink a day?'],
    faq4A: ['체중 1kg당 약 30ml를 기본으로 보고, 운동 시간과 더위·건조한 환경, 커피·차 섭취를 더해 계산합니다. 소변 색이 연한 노란색이면 대체로 충분합니다. 신장질환 등 수분 제한이 있는 경우에는 의사와 상담하세요.', 'Start with about 30 ml per kg of body weight and add exercise time, hot or dry conditions and coffee or tea. Pale yellow urine usually means you are hydrated enough. If you have a condition that needs fluid restriction, ask your doctor.'],
    faq5Q: ['입력한 키·몸무게·건강 정보는 어디로 전송되나요?', 'Where is the height, weight and health data I enter sent?'],
    faq5A: ['모든 계산은 브라우저 안에서만 이루어지며 입력값은 서버로 전송되지 않고 이 기기의 브라우저 저장소(localStorage)에만 남습니다. 익명 페이지 조회와 버튼 클릭 통계만 Google Analytics(G-DNGVSZ3SN9)로 수집됩니다.', 'All calculations happen inside your browser. Your inputs are never sent to a server and stay only in this device’s browser storage (localStorage). Only anonymous page views and button clicks are collected by Google Analytics (G-DNGVSZ3SN9).'],
    faq6Q: ['스마트폰 홈 화면에 설치해 오프라인으로 쓸 수 있나요?', 'Can I install it on my phone home screen and use it offline?'],
    faq6A: ['네. 브라우저의 “홈 화면에 추가” 또는 “앱 설치”를 선택하면 PWA로 설치됩니다. 페이지와 계산기가 기기에 캐시되어 인터넷이 없어도 동작합니다.', 'Yes. Choose “Add to Home screen” or “Install app” in your browser to install it as a PWA. The page and calculators are cached on the device and work without internet.'],

    /* ---------- Gear ---------- */
    gearNo: ['GEAR', 'GEAR'],
    gearTitle: ['식단·수분·운동 관리에 도움이 되는 용품', 'Gear that helps with diet, hydration & exercise'],
    gearSub: ['디지털 주방 저울, 시간 표시 눈금 물병, 셰이커 보틀, 밀프렙 용기, 식품 칼로리 계산 스마트 주방 저울 — 칼로리·단식·수분 관리를 위해 알리익스프레스에서 골랐습니다.', 'A digital kitchen scale, time-marker water bottle, shaker bottle, meal-prep containers and a smart food-calorie kitchen scale — picks from AliExpress for calorie, fasting and hydration tracking.'],
    gear1Cat: ['주방 저울', 'Kitchen scale'],
    gear1Name: ['5kg/1g 디지털 주방 저울 (LCD, 베이킹·요리용)', 'Digital kitchen scale 5 kg / 1 g (LCD, baking & cooking)'],
    gear1Desc: ['1g 단위까지 정밀하게 재는 5kg 디지털 저울로 식재료·식단 양을 정확히 나눌 때 편합니다.', 'A 5 kg digital scale accurate to 1 g — handy for weighing ingredients and portioning meals.'],
    gear2Cat: ['눈금 물병', 'Time-marker bottle'],
    gear2Name: ['1000ml 타임마커 냉동 물병 (32oz, BPA Free)', '1000 ml time-marker water bottle (32 oz, BPA free)'],
    gear2Desc: ['시간 눈금이 표시되어 하루 물 섭취량을 눈으로 확인하며 마실 수 있는 1L 물병입니다.', 'A 1 L bottle with time markers so you can see your daily water intake at a glance.'],
    gear3Cat: ['셰이커 보틀', 'Shaker bottle'],
    gear3Name: ['600ml 휘핑볼 단백질 셰이커 보틀', '600 ml protein shaker bottle with wire whisk ball'],
    gear3Desc: ['금속 휘핑볼이 들어 있어 단백질 파우더를 덩어리 없이 섞을 수 있는 휴대용 셰이커입니다.', 'A portable shaker with a metal whisk ball to mix protein powder smoothly.'],
    gear4Cat: ['밀프렙 용기', 'Meal prep'],
    gear4Name: ['밀폐 식품 보관 용기 세트 (밀프렙 26피스)', 'Airtight food storage container set (meal prep, 26-piece)'],
    gear4Desc: ['냉장고에 쏙 들어가는 밀폐 용기 세트로 단식 후 식사·도시락을 미리 소분해 두기 좋습니다.', 'Stackable airtight containers that fit the fridge — great for pre-portioning meals and lunch boxes.'],
    gear5Cat: ['스마트 주방 저울', 'Smart kitchen scale'],
    gear5Name: ['식품 칼로리 계산 스마트 주방 저울 (앱 연동, 5kg/1g)', 'Smart food-calorie kitchen scale (app-connected, 5 kg / 1 g)'],
    gear5Desc: ['스마트폰 앱과 연결해 음식의 칼로리·탄수화물·단백질·지방을 계산해 주는 스테인리스 주방 저울입니다.', 'A stainless-steel kitchen scale that links to a phone app to estimate calories, carbs, protein and fat.'],
    gearCta: ['알리익스프레스에서 보기 ↗', 'View on AliExpress ↗'],
    disclosure: ['고지: 이 사이트는 알리익스프레스 제휴 프로그램에 참여하고 있으며, 자격 있는 구매가 발생하면 추가 비용 없이 수수료를 받습니다. Disclosure: As an AliExpress Affiliate, we earn from qualifying purchases at no extra cost to you.', 'Disclosure: As an AliExpress Affiliate, we earn from qualifying purchases at no extra cost to you. 고지: 이 사이트는 알리익스프레스 제휴 프로그램에 참여하고 있으며, 자격 있는 구매가 발생하면 추가 비용 없이 수수료를 받습니다.'],

    /* ---------- Footer ---------- */
    footerText1: ['Daily Calorie, Fasting & Hydration Lab — Everyday Smart Living이 만든 무료 계산기', 'Daily Calorie, Fasting & Hydration Lab — a free calculator by Everyday Smart Living'],
    footerShop: ['Digital downloads & templates', 'Digital downloads & templates'],
    footerShopNote: ['Printable planners, 4K wallpapers and video loops made by the same studio.', 'Printable planners, 4K wallpapers and video loops made by the same studio.'],
    browseStore: ['Browse the whole store', 'Browse the whole store'],
    footerAlso: ['Also from Everyday Smart Living', 'Also from Everyday Smart Living'],
    footerNote: ['계산은 모두 브라우저 안에서 이루어지며 입력한 값은 어디에도 전송되지 않습니다. 상점 링크는 Gumroad, 제품 링크는 AliExpress로 연결되며 입력한 값은 그들과 공유되지 않습니다. 익명 페이지 조회·상호작용 통계만 Google Analytics(G-DNGVSZ3SN9)로 수집됩니다. 이 사이트는 의료기관이 아니며 일반 건강·생활 참고용입니다.', 'All calculations run inside your browser and your inputs are never sent anywhere. Store links go to Gumroad and product links to AliExpress; your inputs are not shared with them. Only anonymous page views and interaction statistics are collected by Google Analytics (G-DNGVSZ3SN9). This site is not a medical provider and is for general wellness reference only.'],
    footerTagline: ['하루 칼로리·단식·수분, 한눈에 계산하세요.', 'Calories, fasting and hydration — at a glance.'],
    legalPrivacy: ['개인정보처리방침', 'Privacy Policy'],
    legalTerms: ['이용약관', 'Terms of Use'],
    legalContact: ['문의하기', 'Contact']
  };

  var I18N = { ko: {}, en: {} };
  (function buildI18N() {
    for (var k in STR) {
      if (Object.prototype.hasOwnProperty.call(STR, k)) {
        I18N.ko[k] = STR[k][0];
        I18N.en[k] = STR[k][1];
      }
    }
  })();

  var META_TEXT = {
    ko: {
      title: 'Daily Calorie, Fasting & Hydration Lab — 칼로리(BMR·TDEE) · 간헐적 단식 · 물 섭취 계산기',
      desc: 'Mifflin-St Jeor 공식으로 기초대사량(BMR)·활동대사량(TDEE)·목표 칼로리와 탄단지 비율을 계산하고, 16:8·14:10·18:6·20:4·5:2 간헐적 단식 시간표와 체중·운동·기후를 반영한 하루 물 섭취 루틴을 정리합니다. 모든 계산은 브라우저 안에서 이루어지며 입력한 값은 전송되지 않습니다.'
    },
    en: {
      title: 'Daily Calorie, Fasting & Hydration Lab — BMR/TDEE, Fasting & Water Calculators',
      desc: 'Calculate BMR, TDEE, target calories and macros with the Mifflin-St Jeor formula, plan a 16:8, 14:10, 18:6, 20:4 or 5:2 fasting schedule, and get a daily water routine adjusted for weight, exercise and climate. Everything runs in your browser and your inputs are never sent.'
    }
  };

  /* =====================================================================
   * 2. Small helpers
   * ===================================================================== */

  function $(id) { return document.getElementById(id); }
  function qs(sel) { return document.querySelector(sel); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function radioVal(name, fallback) {
    var el = qs('input[name="' + name + '"]:checked');
    return el ? el.value : fallback;
  }
  function setRadio(name, value) {
    var els = qsa('input[name="' + name + '"]');
    for (var i = 0; i < els.length; i++) { els[i].checked = (els[i].value === value); }
  }
  function num(id, fallback) {
    var el = $(id);
    if (!el) { return fallback; }
    var v = parseFloat(String(el.value).replace(/,/g, ''));
    return isFinite(v) ? v : fallback;
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtInt(n) { return Math.round(n).toLocaleString('en-US'); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function tpl(key, vars) {
    var s = t(key);
    if (!vars) { return s; }
    return s.replace(/\{(\w+)\}/g, function (m, name) {
      return (vars[name] !== undefined && vars[name] !== null) ? String(vars[name]) : m;
    });
  }
  function t(key) {
    var d = I18N[state.lang] || I18N.ko;
    return (d[key] !== undefined) ? d[key] : (I18N.ko[key] !== undefined ? I18N.ko[key] : key);
  }
  function selectedText(id) {
    var el = $(id);
    if (!el || el.selectedIndex < 0) { return ''; }
    return el.options[el.selectedIndex].textContent.trim();
  }
  function radioLabel(name) {
    var el = qs('input[name="' + name + '"]:checked');
    if (!el) { return ''; }
    var span = el.parentNode ? el.parentNode.querySelector('span') : null;
    return span ? span.textContent.trim() : el.value;
  }
  function hLabel(n) { return tpl('fastHoursUnit', { n: n }); }
  function parseHM(s) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(s || ''));
    if (!m) { return 720; }
    return clamp(parseInt(m[1], 10), 0, 23) * 60 + clamp(parseInt(m[2], 10), 0, 59);
  }
  function fmtHM(mins) {
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  }
  function clockLabel(total) {
    var d = Math.floor(total / 1440);
    var m = ((total % 1440) + 1440) % 1440;
    var hm = fmtHM(m);
    if (d === 0) { return hm; }
    if (state.lang === 'ko') { return (d < 0 ? '전날 ' : '익일 ') + hm; }
    return hm + (d > 0 ? ' (+' + d + 'd)' : ' (−' + (-d) + 'd)');
  }
  function signKg(v) {
    var abs = Math.abs(v).toFixed(2);
    if (v < -0.004) { return '−' + abs + ' kg'; }
    if (v > 0.004) { return '+' + abs + ' kg'; }
    return '0.00 kg';
  }
  function signedInt(v) {
    if (v > 0) { return '+' + v; }
    if (v < 0) { return '−' + Math.abs(v); }
    return '0';
  }
  function todayLabel() {
    var d = new Date();
    var y = d.getFullYear(), mo = d.getMonth() + 1, da = d.getDate(), wd = d.getDay();
    if (state.lang === 'ko') {
      return y + '-' + pad2(mo) + '-' + pad2(da) + ' (' + t(DAY_SHORT[wd]) + ')';
    }
    var enDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return enDays[wd] + ', ' + enMonths[d.getMonth()] + ' ' + da + ', ' + y;
  }

  /* =====================================================================
   * 3. Calorie calculator (BMR / TDEE / macros)
   * ===================================================================== */

  function calcCalories() {
    var gender = radioVal('cal-gender', 'male');
    var age = clamp(num('cal-age', 30), 10, 100);
    var height = clamp(num('cal-height', 175), 100, 250);
    var weight = clamp(num('cal-weight', 72), 30, 300);
    var actEl = $('cal-activity');
    var activity = actEl ? (parseFloat(actEl.value) || 1.55) : 1.55;
    var activityLabel = actEl ? selectedText('cal-activity') : ('×' + activity);
    var goal = parseFloat(radioVal('cal-goal', '-300'));
    if (!isFinite(goal)) { goal = -300; }
    var goalLabel = radioLabel('cal-goal');
    var macroKey = radioVal('cal-macro', 'balanced');

    var customBlock = $('cal-custom-block');
    if (customBlock) { customBlock.hidden = (macroKey !== 'custom'); }

    var customNote = $('cal-custom-note');
    var ratio;
    if (macroKey === 'custom') {
      var cp = clamp(num('cal-carb-pct', 40), 0, 100);
      var pp = clamp(num('cal-protein-pct', 30), 0, 100);
      var fp = clamp(num('cal-fat-pct', 30), 0, 100);
      var sum = cp + pp + fp;
      if (sum <= 0) { cp = 40; pp = 30; fp = 30; sum = 100; }
      ratio = { carb: cp / sum * 100, protein: pp / sum * 100, fat: fp / sum * 100 };
      if (customNote) {
        if (Math.abs(sum - 100) > 0.5) {
          customNote.textContent = tpl('calCustomNorm', { sum: Math.round(sum) });
          customNote.classList.add('is-warn');
        } else {
          customNote.textContent = t('calCustomHint');
          customNote.classList.remove('is-warn');
        }
      }
    } else {
      ratio = MACRO_PRESETS[macroKey] || MACRO_PRESETS.balanced;
      if (customNote) {
        customNote.textContent = t('calCustomHint');
        customNote.classList.remove('is-warn');
      }
    }
    var macroLabel = (macroKey === 'custom')
      ? (t('calMacroCustom') + ' ' + Math.round(ratio.carb) + ' / ' + Math.round(ratio.protein) + ' / ' + Math.round(ratio.fat))
      : radioLabel('cal-macro');

    // Mifflin-St Jeor (1990)
    var bmrRaw = 10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161);
    var tdeeRaw = bmrRaw * activity;
    var targetRaw = tdeeRaw + goal;
    var bmrR = Math.round(bmrRaw);
    var tdeeR = Math.round(tdeeRaw);
    var targetR = Math.max(0, Math.round(targetRaw));
    var weekly = goal * 7 / KCAL_PER_KG;

    var carbKcalRaw = targetR * ratio.carb / 100;
    var proteinKcalRaw = targetR * ratio.protein / 100;
    var fatKcalRaw = targetR * ratio.fat / 100;
    var carbG = carbKcalRaw / 4;
    var proteinG = proteinKcalRaw / 4;
    var fatG = fatKcalRaw / 9;

    var genderText = (gender === 'male') ? t('calMale') : t('calFemale');
    var genderShort = (state.lang === 'ko') ? (gender === 'male' ? '남' : '여') : (gender === 'male' ? 'male' : 'female');

    // ----- DOM -----
    $('cal-target').textContent = fmtInt(targetR) + ' kcal';
    $('cal-bmr').textContent = fmtInt(bmrR) + ' kcal';
    $('cal-tdee').textContent = fmtInt(tdeeR) + ' kcal';
    $('cal-delta').textContent = signedInt(goal) + ' kcal';
    $('cal-weekly').textContent = signKg(weekly);
    $('cal-weekly-sub').textContent = (Math.abs(weekly) < 0.004)
      ? t('calWeeklySubZero')
      : tpl('calWeeklySub', { kg: (Math.abs(weekly) * 30.44 / 7).toFixed(1) });

    var statusText;
    var weeklyAbs = Math.abs(weekly).toFixed(2);
    if (goal < 0) {
      statusText = tpl(goal <= -500 ? 'calStatusLoseFast' : 'calStatusLose', { kg: weeklyAbs });
    } else if (goal > 0) {
      statusText = tpl('calStatusGain', { kg: weeklyAbs });
    } else {
      statusText = t('calStatusKeep');
    }
    $('cal-status').textContent = statusText;

    // warnings
    var warnHtml = '';
    var warnKind = '';
    if (targetR < MIN_CAL[gender]) {
      warnHtml = '<p class="warn-banner">' + esc(t('calWarnLow')) + '</p>';
      warnKind = 'low';
    } else if (goal < 0 && targetR < bmrR) {
      warnHtml = '<p class="warn-banner">' + esc(t('calWarnBelowBmr')) + '</p>';
      warnKind = 'belowbmr';
    }
    $('cal-warning').innerHTML = warnHtml;

    // macros
    var cPct = Math.round(ratio.carb), pPct = Math.round(ratio.protein), fPct = Math.round(ratio.fat);
    $('cal-carb-g').textContent = Math.round(carbG) + ' g';
    $('cal-carb-sub').textContent = fmtInt(carbKcalRaw) + ' kcal · ' + cPct + '%';
    $('cal-protein-g').textContent = Math.round(proteinG) + ' g';
    $('cal-protein-sub').textContent = fmtInt(proteinKcalRaw) + ' kcal · ' + pPct + '%';
    $('cal-fat-g').textContent = Math.round(fatG) + ' g';
    $('cal-fat-sub').textContent = fmtInt(fatKcalRaw) + ' kcal · ' + fPct + '%';

    // formula line
    var formulaStr = '10×' + weight + ' + 6.25×' + height + ' − 5×' + age + (gender === 'male' ? ' + 5' : ' − 161') + ' = ' + bmrR;
    var rows = [
      { group: t('calGroupBmr') },
      { label: t('calRowProfile'), value: tpl('calRowProfileVal', { gender: genderText, age: age, height: height, weight: weight }) },
      { label: t('calRowFormula'), value: formulaStr + ' kcal' },
      { label: tpl('calRowActivity', { a: activity }), value: '× ' + activity },
      { label: t('calRowTdee'), value: fmtInt(tdeeR) + ' kcal' },
      { label: t('calRowGoal'), value: signedInt(goal) + ' kcal' },
      { label: t('calRowTarget'), value: fmtInt(targetR) + ' kcal', total: true },
      { group: t('calGroupMacro') },
      { label: tpl('calRowCarb', { p: cPct }), value: Math.round(carbG) + ' g · ' + fmtInt(carbKcalRaw) + ' kcal' },
      { label: tpl('calRowProtein', { p: pPct }), value: Math.round(proteinG) + ' g · ' + fmtInt(proteinKcalRaw) + ' kcal' },
      { label: tpl('calRowFat', { p: fPct }), value: Math.round(fatG) + ' g · ' + fmtInt(fatKcalRaw) + ' kcal' },
      { label: t('calWeeklyChange'), value: signKg(weekly) + (Math.abs(weekly) < 0.004 ? '' : ' (' + tpl('calWeeklySub', { kg: (Math.abs(weekly) * 30.44 / 7).toFixed(1) }) + ')') }
    ];
    $('cal-breakdown').innerHTML = breakdownHTML('', rows);

    var inputs = [
      { label: t('calGenderLabel'), value: genderText },
      { label: t('calAgeLabel'), value: age + (state.lang === 'ko' ? '세' : ' y') },
      { label: t('calHeightLabel'), value: height + ' cm' },
      { label: t('calWeightLabel'), value: weight + ' kg' },
      { label: t('calActivityLabel'), value: activityLabel },
      { label: t('calGoalLabel'), value: goalLabel },
      { label: t('calMacroLabel'), value: macroLabel }
    ];

    state.results.calories = {
      titleKey: 'calResultTitle',
      inputs: inputs,
      rows: rows,
      data: {
        gender: gender, genderText: genderText, genderShort: genderShort, age: age, height: height, weight: weight,
        activity: activity, activityLabel: activityLabel, goal: goal, goalLabel: goalLabel,
        macroKey: macroKey, macroLabel: macroLabel,
        bmr: bmrR, tdee: tdeeR, target: targetR, delta: goal, weekly: weekly, weeklyAbs: weeklyAbs,
        carbPct: cPct, proteinPct: pPct, fatPct: fPct,
        carbG: Math.round(carbG), proteinG: Math.round(proteinG), fatG: Math.round(fatG),
        carbKcal: Math.round(carbKcalRaw), proteinKcal: Math.round(proteinKcalRaw), fatKcal: Math.round(fatKcalRaw),
        statusText: statusText, warnKind: warnKind
      },
      event: { bmr: bmrR, tdee: tdeeR, target: targetR, goal: goal, activity: activity, macro: macroKey }
    };
  }

  /* =====================================================================
   * 4. Fasting planner
   * ===================================================================== */

  function calcFasting() {
    var protocol = radioVal('fast-protocol', '16:8');
    var anchor = radioVal('fast-anchor', 'first');
    var timeEl = $('fast-time');
    var timeStr = (timeEl && timeEl.value) ? timeEl.value : '12:00';
    var t0 = parseHM(timeStr);
    var is52 = (protocol === '5:2');
    var block52 = $('fast-52-block');
    if (block52) { block52.hidden = !is52; }
    var timeLabelEl = $('fast-time-label');
    if (timeLabelEl) {
      timeLabelEl.textContent = is52
        ? (anchor === 'last' ? t('fastTime52Last') : t('fastTime52First'))
        : t('fastTimeLabel');
    }
    var warnEl = $('fast-warning');

    var bigLabel = $('fast-big-label');
    var mainEl = $('fast-window-main');
    var statusEl = $('fast-status');
    var eatWinEl = $('fast-eat-window');
    var fastHoursEl = $('fast-fast-hours');
    var eatHoursEl = $('fast-eat-hours');
    var firstMealEl = $('fast-first-meal');
    var timelineEl = $('fast-timeline');
    var timelineHeading = $('fast-timeline-heading');

    var inputs = [
      { label: t('fastProtocolLabel'), value: protocol },
      { label: t('fastAnchorLabel'), value: anchor === 'last' ? t('fastAnchorLast') : t('fastAnchorFirst') },
      { label: t('fastTimeLabel'), value: fmtHM(t0) }
    ];
    var rows = [];
    var planText = '';
    var data = { protocol: protocol, anchor: anchor, timeStr: fmtHM(t0), is52: is52 };

    if (!is52) {
      var cfg = PROTOCOLS[protocol] || PROTOCOLS['16:8'];
      var eatH = cfg.eat, fastH = cfg.fast;
      var eatStart, eatEnd;
      if (anchor === 'first') {
        eatStart = t0;
        eatEnd = t0 + eatH * 60;
      } else {
        eatEnd = t0;
        eatStart = t0 - eatH * 60;
      }
      var fastStart = eatEnd;
      var fastEnd = eatEnd + fastH * 60;

      var eatStartL = clockLabel(eatStart);
      var eatEndL = clockLabel(eatEnd);
      var fastStartL = clockLabel(fastStart);
      var fastEndL = clockLabel(fastEnd);
      var eatWindow = eatStartL + ' – ' + eatEndL;
      var fastWindow = fastStartL + ' – ' + fastEndL;

      if (warnEl) { warnEl.innerHTML = ''; }
      if (bigLabel) { bigLabel.textContent = t('fastWindowBigLabel'); }
      mainEl.textContent = fastWindow;
      statusEl.textContent = tpl('fastStatusLine', { eat: eatH, fast: fastH });
      eatWinEl.textContent = eatWindow;
      fastHoursEl.textContent = hLabel(fastH);
      eatHoursEl.textContent = hLabel(eatH);
      firstMealEl.textContent = eatStartL;

      // timeline
      timelineHeading.textContent = t('fastTimelineTitle');
      var tlHtml = '';
      for (var i = 0; i < MILESTONES.length; i++) {
        var m = MILESTONES[i];
        if (m.h >= fastH) { continue; }
        tlHtml += timelineItemHTML(clockLabel(fastStart + m.h * 60), m.h, t(m.titleKey), t(m.descKey), false);
      }
      tlHtml += timelineItemHTML(fastEndL, fastH, t('fastMilestoneEndTitle'), t('fastMilestoneEndDesc'), true);
      timelineEl.innerHTML = tlHtml;

      // weekly plan
      var lines = [];
      lines.push(tpl('fastPlanHeader', { proto: protocol }));
      lines.push(tpl('fastPlanEating', { start: eatStartL, end: eatEndL, h: eatH }));
      lines.push(tpl('fastPlanFasting', { start: fastStartL, end: fastEndL, h: fastH }));
      lines.push('');
      for (var w = 0; w < WEEK_ORDER.length; w++) {
        var dk = WEEK_ORDER[w];
        lines.push(tpl('fastPlanRow', {
          day: t(DAY_KEYS[dk]), eatStart: eatStartL, eatEnd: eatEndL,
          fastStart: fastStartL, fastEnd: fastEndL
        }));
      }
      lines.push('');
      lines.push(t('fastPlanTips'));
      planText = lines.join('\n');

      rows = [
        { label: t('fastEatWindow'), value: eatWindow },
        { label: t('fastWindowBigLabel'), value: fastWindow + ' · ' + hLabel(fastH), total: true },
        { label: t('fastEatHours'), value: hLabel(eatH) },
        { label: t('fastFastHours'), value: hLabel(fastH) },
        { label: t('fastFirstMeal'), value: eatStartL },
        { label: t('fastLastMeal'), value: eatEndL }
      ];

      data.eatH = eatH; data.fastH = fastH;
      data.eatWindow = eatWindow; data.fastWindow = fastWindow;
      data.firstMeal = eatStartL; data.lastMeal = eatEndL;
      data.mainText = fastWindow; data.statusText = statusEl.textContent;
    } else {
      // 5:2
      var d1 = $('fast-52-day1') ? $('fast-52-day1').value : '1';
      var d2 = $('fast-52-day2') ? $('fast-52-day2').value : '4';
      var kcal = parseInt($('fast-52-kcal') ? $('fast-52-kcal').value : '600', 10);
      if (!isFinite(kcal) || kcal <= 0) { kcal = 600; }
      var same = (d1 === d2);
      var lowDays = [d1];
      if (!same) { lowDays.push(d2); }
      // sort by Monday-first week order
      lowDays.sort(function (a, b) { return WEEK_ORDER.indexOf(Number(a)) - WEEK_ORDER.indexOf(Number(b)); });
      var lowNames = lowDays.map(function (d) { return t(DAY_KEYS[Number(d)]); });
      var lowShort = lowDays.map(function (d) { return t(DAY_SHORT[Number(d)]); });

      var m1, m2, snack;
      if (anchor === 'first') {
        m1 = t0; m2 = t0 + 240; snack = t0 + 420;
      } else {
        m2 = t0; snack = t0 - 120; m1 = t0 - 300;
      }
      var k1 = Math.round(kcal * 0.4 / 10) * 10;
      var k2 = Math.round(kcal * 0.4 / 10) * 10;
      var k3 = kcal - k1 - k2;
      var meals = [
        { abs: m1, kcal: k1, title: t('fast52Meal1'), desc: tpl('fast52MealDesc', { kcal: k1 }) },
        { abs: snack, kcal: k3, title: t('fast52Snack'), desc: tpl('fast52SnackDesc', { kcal: k3 }) },
        { abs: m2, kcal: k2, title: t('fast52Meal2'), desc: tpl('fast52MealDesc', { kcal: k2 }) }
      ];
      meals.sort(function (a, b) { return a.abs - b.abs; });

      if (warnEl) {
        warnEl.innerHTML = same ? ('<p class="warn-banner">' + esc(t('fastWarnSameDay')) + '</p>') : '';
      }
      if (bigLabel) { bigLabel.textContent = t('fast52BigLabel'); }
      mainEl.textContent = lowShort.join(' · ');
      statusEl.textContent = tpl('fast52StatusLine', { kcal: kcal });
      eatWinEl.textContent = t('fast52NoWindow');
      fastHoursEl.textContent = '—';
      eatHoursEl.textContent = '—';
      firstMealEl.textContent = clockLabel(m1);

      timelineHeading.textContent = tpl('fast52TimelineTitle', { kcal: kcal });
      var tl52 = '';
      for (var j = 0; j < meals.length; j++) {
        tl52 += timelineItemHTML(clockLabel(meals[j].abs), null, meals[j].title, meals[j].desc, j === meals.length - 1);
      }
      timelineEl.innerHTML = tl52;

      var scheduleStr = meals.map(function (x) { return clockLabel(x.abs) + ' ' + x.title + ' ' + x.kcal + ' kcal'; }).join(' · ');
      var l52 = [];
      l52.push(t('fast52PlanHeader'));
      l52.push(tpl('fast52PlanLowDays', { days: lowNames.join(' · '), kcal: kcal }));
      l52.push(tpl('fast52PlanSchedule', { times: scheduleStr }));
      l52.push('');
      for (var w2 = 0; w2 < WEEK_ORDER.length; w2++) {
        var dkey = WEEK_ORDER[w2];
        if (lowDays.indexOf(String(dkey)) !== -1) {
          l52.push(tpl('fast52PlanLineLow', { day: t(DAY_KEYS[dkey]), kcal: kcal, times: meals.map(function (x) { return clockLabel(x.abs); }).join(' / ') }));
        } else {
          l52.push(tpl('fast52PlanLineNormal', { day: t(DAY_KEYS[dkey]) }));
        }
      }
      l52.push('');
      l52.push(t('fast52PlanTips'));
      planText = l52.join('\n');

      rows = [
        { label: t('fast52Day1') + ' / ' + t('fast52Day2'), value: lowNames.join(' · ') },
        { label: t('fast52KcalLabel'), value: kcal + ' kcal' },
        { label: t('fast52TimelineTitle', { kcal: kcal }), value: scheduleStr, total: true }
      ];

      data.lowDays = lowShort; data.lowNames = lowNames; data.kcal = kcal;
      data.meals = meals.map(function (x) { return { time: clockLabel(x.abs), title: x.title, kcal: x.kcal }; });
      data.mainText = lowShort.join(' · '); data.statusText = statusEl.textContent;
      data.eatWindow = t('fast52NoWindow'); data.fastWindow = '';
      data.eatH = null; data.fastH = null; data.firstMeal = clockLabel(m1); data.lastMeal = '';
      inputs.push({ label: t('fast52Day1'), value: lowNames[0] || '' });
      if (lowNames[1]) { inputs.push({ label: t('fast52Day2'), value: lowNames[1] }); }
      inputs.push({ label: t('fast52KcalLabel'), value: kcal + ' kcal' });
    }

    $('fast-plan-text').textContent = planText;

    state.results.fasting = {
      titleKey: 'fastResultTitle',
      inputs: inputs,
      rows: rows,
      planText: planText,
      data: data,
      event: is52
        ? { protocol: '5:2', kcal: data.kcal, days: (data.lowDays || []).length }
        : { protocol: protocol, fast_hours: data.fastH, eat_hours: data.eatH, anchor: anchor }
    };
  }

  function timelineItemHTML(time, elapsed, title, desc, isEnd) {
    var h = '<li class="timeline-item' + (isEnd ? ' is-end' : '') + '">';
    h += '<span class="timeline-dot" aria-hidden="true"></span>';
    h += '<div class="timeline-top">';
    h += '<span class="timeline-time">' + esc(time) + '</span>';
    if (elapsed !== null && elapsed !== undefined) { h += '<span class="timeline-elapsed">+' + elapsed + 'h</span>'; }
    h += '<span class="timeline-title">' + esc(title) + '</span>';
    h += '</div>';
    h += '<p class="timeline-desc">' + esc(desc) + '</p>';
    h += '</li>';
    return h;
  }

  /* =====================================================================
   * 5. Hydration calculator
   * ===================================================================== */

  function calcHydration() {
    var weight = clamp(num('hyd-weight', 72), 30, 300);
    var exMin = clamp(num('hyd-exercise', 30), 0, 600);
    var climate = radioVal('hyd-climate', 'normal');
    var caffeine = clamp(num('hyd-caffeine', 2), 0, 20);
    var wakeStr = ($('hyd-wake') && $('hyd-wake').value) ? $('hyd-wake').value : '07:00';
    var bedStr = ($('hyd-bed') && $('hyd-bed').value) ? $('hyd-bed').value : '23:00';
    var wake = parseHM(wakeStr);
    var bed = parseHM(bedStr);
    if (bed <= wake) { bed += 1440; }

    var baseRaw = weight * 30;
    var climateRaw = (climate === 'hot') ? baseRaw * 0.15 : 0;
    var exRaw = exMin * 10;
    var caffRaw = caffeine * 100;

    var baseR = Math.round(baseRaw / 10) * 10;
    var climateR = Math.round(climateRaw / 10) * 10;
    var exR = Math.round(exRaw / 10) * 10;
    var caffR = Math.round(caffRaw / 10) * 10;
    var totalR = baseR + climateR + exR + caffR;
    var liters = (totalR / 1000).toFixed(2);
    var cups = (totalR / 250).toFixed(1);

    $('hyd-total').textContent = fmtInt(totalR) + ' ml';
    $('hyd-cups').textContent = liters + ' L · ' + tpl('hydCupsStatus', { cups: cups });
    $('hyd-base').textContent = fmtInt(baseR) + ' ml';
    $('hyd-exercise-bonus').textContent = fmtInt(exR) + ' ml';
    $('hyd-climate-bonus').textContent = fmtInt(climateR) + ' ml';
    $('hyd-caffeine-bonus').textContent = fmtInt(caffR) + ' ml';

    // day routine (base + climate + caffeine spread over waking hours)
    var dayTotal = baseR + climateR + caffR;
    var n = 7;
    var span = Math.max(bed - wake, 60);
    var slots = [];
    var assigned = 0;
    for (var i = 0; i < n; i++) {
      var amt;
      if (i === n - 1) { amt = dayTotal - assigned; }
      else { amt = Math.round(dayTotal * SLOT_FRACTIONS[i] / 10) * 10; assigned += amt; }
      var offset = (i === 0) ? 0 : Math.round((span - 30) * i / (n - 1));
      slots.push({
        time: fmtHM((wake + offset) % 1440),
        title: t(SLOT_KEYS[i]),
        desc: t(SLOT_DESC[i]),
        ml: Math.max(0, amt),
        isExercise: false
      });
    }
    if (exR > 0) {
      slots.push({
        time: t('hydExerciseRowTime'),
        title: t('hydExerciseRow'),
        desc: t('hydExerciseRowDesc'),
        ml: exR,
        isExercise: true
      });
    }

    var bodyHtml = '';
    for (var s = 0; s < slots.length; s++) {
      var sl = slots[s];
      bodyHtml += '<tr' + (sl.isExercise ? ' class="is-exercise"' : '') + '>';
      bodyHtml += '<td class="routine-time">' + esc(sl.time) + '</td>';
      bodyHtml += '<td><strong>' + esc(sl.title) + '</strong><br><small>' + esc(sl.desc) + '</small></td>';
      bodyHtml += '<td class="num">' + fmtInt(sl.ml) + ' ml<small>' + esc(tpl('hydCupShort', { n: (sl.ml / 250).toFixed(1) })) + '</small></td>';
      bodyHtml += '</tr>';
    }
    $('hyd-routine-body').innerHTML = bodyHtml;

    var climateLabel = radioLabel('hyd-climate');
    var inputs = [
      { label: t('hydWeightLabel'), value: weight + ' kg' },
      { label: t('hydExerciseLabel'), value: exMin + (state.lang === 'ko' ? '분' : ' min') },
      { label: t('hydClimateLabel'), value: climateLabel },
      { label: t('hydCaffeineLabel'), value: caffeine + (state.lang === 'ko' ? '잔' : ' cups') },
      { label: t('hydWakeLabel'), value: fmtHM(wake % 1440) },
      { label: t('hydBedLabel'), value: fmtHM(bed % 1440) }
    ];
    var rows = [
      { label: t('hydBase'), value: fmtInt(baseR) + ' ml' },
      { label: t('hydExerciseBonus'), value: fmtInt(exR) + ' ml' },
      { label: t('hydClimateBonus'), value: fmtInt(climateR) + ' ml' },
      { label: t('hydCaffeineBonus'), value: fmtInt(caffR) + ' ml' },
      { label: t('hydTotalLabel'), value: fmtInt(totalR) + ' ml (' + liters + ' L · ' + tpl('hydCupsStatus', { cups: cups }) + ')', total: true }
    ];

    state.results.hydration = {
      titleKey: 'hydResultTitle',
      inputs: inputs,
      rows: rows,
      routine: slots.slice(),
      data: {
        weight: weight, exMin: exMin, climate: climate, climateLabel: climateLabel, caffeine: caffeine,
        wakeStr: fmtHM(wake % 1440), bedStr: fmtHM(bed % 1440),
        baseR: baseR, climateR: climateR, exR: exR, caffR: caffR, totalR: totalR,
        liters: liters, cups: cups,
        slots: slots.slice()
      },
      event: { weight: weight, exercise_min: exMin, climate: climate, caffeine_cups: caffeine, total_ml: totalR }
    };
  }

  /* =====================================================================
   * 6. Daily summary report
   * ===================================================================== */

  function calcSummary() {
    var cal = state.results.calories;
    var fst = state.results.fasting;
    var hyd = state.results.hydration;
    if (!cal || !fst || !hyd) { return; }

    var cd = cal.data, fd = fst.data, hd = hyd.data;
    var dateL = todayLabel();
    $('sum-date').textContent = dateL;

    // ---- calories block ----
    $('sum-cal-target').textContent = fmtInt(cd.target) + ' kcal';
    var calList = [
      [t('sumListBmrTdee'), fmtInt(cd.bmr) + ' / ' + fmtInt(cd.tdee) + ' kcal'],
      [t('sumListCarbs'), cd.carbG + ' g (' + cd.carbPct + '%)'],
      [t('sumListProtein'), cd.proteinG + ' g (' + cd.proteinPct + '%)'],
      [t('sumListFat'), cd.fatG + ' g (' + cd.fatPct + '%)'],
      [t('sumListGoal'), cd.goalLabel],
      [t('sumListWeekly'), signKg(cd.weekly)]
    ];
    $('sum-cal-list').innerHTML = summaryListHTML(calList);

    // ---- fasting block ----
    var fastList = [];
    var fastSub = '';
    if (!fd.is52) {
      fastSub = tpl('sumFastSubTRE', { proto: fd.protocol });
      $('sum-fast-main').textContent = fd.fastWindow;
      fastList = [
        [t('sumListEatWindow'), fd.eatWindow],
        [t('sumListFastTime'), hLabel(fd.fastH)],
        [t('sumListEatTime'), hLabel(fd.eatH)],
        [t('sumListFirstMeal'), fd.firstMeal],
        [t('sumListLastMeal'), fd.lastMeal]
      ];
    } else {
      fastSub = t('sumFastSub52');
      $('sum-fast-main').textContent = fd.lowNames.join(' · ');
      var mealTimes = (fd.meals || []).map(function (x) { return x.time; }).join(' · ');
      fastList = [
        [t('sumListLowDays'), fd.lowNames.join(' · ')],
        [t('sumListKcalLimit'), fd.kcal + ' kcal'],
        [t('sumListFirstMeal'), fd.firstMeal],
        [t('sumListRoutine'), mealTimes]
      ];
    }
    $('sum-fast-sub').textContent = fastSub;
    $('sum-fast-list').innerHTML = summaryListHTML(fastList);

    // ---- hydration block ----
    $('sum-hyd-main').textContent = fmtInt(hd.totalR) + ' ml';
    var hydList = [
      [t('sumListCups'), tpl('hydCupShort', { n: hd.cups }) + ' · ' + hd.liters + ' L'],
      [t('sumListExercise'), fmtInt(hd.exR) + ' ml'],
      [t('sumListClimate'), fmtInt(hd.climateR) + ' ml'],
      [t('sumListCaffeine'), fmtInt(hd.caffR) + ' ml']
    ];
    $('sum-hyd-list').innerHTML = summaryListHTML(hydList);

    // ---- checklist ----
    var chk = [];
    var slot0 = hd.slots[0] || { time: hd.wakeStr, ml: 0 };
    var slotLast = null;
    for (var i = hd.slots.length - 1; i >= 0; i--) { if (!hd.slots[i].isExercise) { slotLast = hd.slots[i]; break; } }
    chk.push(tpl('sumRoutineWake', { time: slot0.time, ml: fmtInt(slot0.ml) }));
    if (!fd.is52) {
      chk.push(tpl('sumRoutineFirstMeal', { time: fd.firstMeal, window: fd.eatWindow }));
      chk.push(tpl('sumRoutineLastMeal', { time: fd.lastMeal }));
      chk.push(t('sumRoutineFasting'));
    } else {
      chk.push(tpl('sumRoutine52Low', { days: fd.lowNames.join(' · '), kcal: fd.kcal }));
      chk.push(t('sumRoutine52Normal'));
    }
    chk.push(tpl('sumRoutineHydration', { ml: fmtInt(hd.totalR) }));
    if (slotLast) { chk.push(tpl('sumRoutineBed', { time: slotLast.time })); }
    chk.push(t('sumRoutineStop'));
    var chkHtml = '';
    for (var c = 0; c < chk.length; c++) {
      chkHtml += '<li><span class="chk" aria-hidden="true"></span><span>' + esc(chk[c]) + '</span></li>';
    }
    $('sum-checklist').innerHTML = chkHtml;

    state.results.summary = {
      titleKey: 'sumTitle',
      inputs: [],
      rows: [
        { group: t('sumCalBlock') },
        { label: t('sumCalTarget'), value: fmtInt(cd.target) + ' kcal', total: true },
        { label: t('sumListBmrTdee'), value: fmtInt(cd.bmr) + ' / ' + fmtInt(cd.tdee) + ' kcal' },
        { label: t('sumListCarbs'), value: cd.carbG + ' g · ' + cd.carbKcal + ' kcal · ' + cd.carbPct + '%' },
        { label: t('sumListProtein'), value: cd.proteinG + ' g · ' + cd.proteinKcal + ' kcal · ' + cd.proteinPct + '%' },
        { label: t('sumListFat'), value: cd.fatG + ' g · ' + cd.fatKcal + ' kcal · ' + cd.fatPct + '%' },
        { label: t('sumListGoal'), value: cd.goalLabel },
        { label: t('sumListWeekly'), value: signKg(cd.weekly) },
        { group: t('sumFastBlock') + ' — ' + fastSub },
        { label: t('fastWindowBigLabel'), value: $('sum-fast-main').textContent, total: true }
      ].concat(fastList.map(function (x) { return { label: x[0], value: x[1] }; })).concat([
        { group: t('sumHydBlock') },
        { label: t('hydTotalLabel'), value: fmtInt(hd.totalR) + ' ml (' + hd.liters + ' L · ' + tpl('hydCupsStatus', { cups: hd.cups }) + ')', total: true },
        { label: t('sumListExercise'), value: fmtInt(hd.exR) + ' ml' },
        { label: t('sumListClimate'), value: fmtInt(hd.climateR) + ' ml' },
        { label: t('sumListCaffeine'), value: fmtInt(hd.caffR) + ' ml' }
      ]),
      data: { date: dateL, checklist: chk },
      event: null
    };
  }

  function summaryListHTML(pairs) {
    var h = '';
    for (var i = 0; i < pairs.length; i++) {
      h += '<li><span class="s-label">' + esc(pairs[i][0]) + '</span><span class="s-value">' + esc(pairs[i][1]) + '</span></li>';
    }
    return h;
  }

  /* =====================================================================
   * 7. Copy / print text builders
   * ===================================================================== */

  function breakdownHTML(title, rows) {
    var html = '';
    if (title) { html += '<p class="breakdown-title">' + esc(title) + '</p>'; }
    html += '<table class="breakdown-table"><tbody>';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r.group) {
        html += '<tr class="breakdown-group"><th colspan="2">' + esc(r.group) + '</th></tr>';
      } else {
        html += '<tr' + (r.total ? ' class="breakdown-total"' : '') + '><th>' + esc(r.label) + '</th><td>' + esc(r.value) + '</td></tr>';
      }
    }
    html += '</tbody></table>';
    return html;
  }

  function blockText(r) {
    if (!r) { return ''; }
    var lines = ['[' + t(r.titleKey) + ']'];
    if (r.inputs && r.inputs.length) {
      for (var i = 0; i < r.inputs.length; i++) { lines.push(r.inputs[i].label + ': ' + r.inputs[i].value); }
      lines.push('');
    }
    for (var j = 0; j < r.rows.length; j++) {
      if (r.rows[j].group) { lines.push('— ' + r.rows[j].group + ' —'); continue; }
      lines.push(r.rows[j].label + ': ' + r.rows[j].value);
    }
    if (r.planText) { lines.push(''); lines.push(r.planText); }
    if (r.routine && r.routine.length) {
      lines.push('');
      lines.push('[' + t('hydRoutineTitle') + ']');
      for (var k = 0; k < r.routine.length; k++) {
        var sl = r.routine[k];
        lines.push(sl.time + ' · ' + sl.title + ' · ' + fmtInt(sl.ml) + ' ml');
      }
    }
    return lines.join('\n');
  }

  function summaryText(tab) {
    if (tab === 'summary') {
      var sm = state.results.summary;
      if (!sm) { return ''; }
      var parts = [];
      parts.push('[' + t('sumTitle') + ' — ' + sm.data.date + ']');
      parts.push('');
      parts.push(blockText(state.results.calories));
      parts.push('');
      parts.push(blockText(state.results.fasting));
      parts.push('');
      parts.push(blockText(state.results.hydration));
      parts.push('');
      parts.push('[' + t('sumRoutineTitle') + ']');
      for (var i = 0; i < sm.data.checklist.length; i++) { parts.push('□ ' + sm.data.checklist[i]); }
      parts.push('');
      parts.push(t('summaryFooter'));
      return parts.join('\n');
    }
    var r = state.results[tab];
    if (!r) { return ''; }
    return blockText(r) + '\n\n' + t('summaryFooter');
  }

  function printSection(r, opts) {
    if (!r) { return ''; }
    var o = opts || {};
    var html = '<div class="print-sheet"><h1>' + esc(t(r.titleKey)) + (o.date ? ' — ' + esc(o.date) : '') + '</h1>';
    html += '<p class="print-meta">' + esc(t('printMeta')) + '</p>';
    if (o.intro) { html += '<p>' + esc(o.intro) + '</p>'; }
    if (r.inputs && r.inputs.length) {
      html += '<h2>' + esc(t('printInputs')) + '</h2><table><tbody>';
      for (var i = 0; i < r.inputs.length; i++) { html += '<tr><th>' + esc(r.inputs[i].label) + '</th><td>' + esc(r.inputs[i].value) + '</td></tr>'; }
      html += '</tbody></table>';
    }
    html += '<h2>' + esc(t('printResults')) + '</h2><table><tbody>';
    for (var j = 0; j < r.rows.length; j++) {
      if (r.rows[j].group) {
        html += '<tr><th colspan="2" style="background:#e9f7ee;">' + esc(r.rows[j].group) + '</th></tr>';
      } else {
        html += '<tr><th>' + esc(r.rows[j].label) + '</th><td>' + esc(r.rows[j].value) + '</td></tr>';
      }
    }
    html += '</tbody></table>';
    if (r.planText) { html += '<h2>' + esc(t('fastPlanTitle')) + '</h2><pre style="white-space:pre-wrap;font:12px/1.6 inherit;">' + esc(r.planText) + '</pre>'; }
    if (r.routine && r.routine.length) {
      html += '<h2>' + esc(t('hydRoutineTitle')) + '</h2><table><tbody>';
      for (var k = 0; k < r.routine.length; k++) {
        var sl = r.routine[k];
        html += '<tr><th>' + esc(sl.time) + '</th><td>' + esc(sl.title + ' — ' + fmtInt(sl.ml) + ' ml') + '</td></tr>';
      }
      html += '</tbody></table>';
    }
    if (o.checklist) {
      html += '<h2>' + esc(t('sumRoutineTitle')) + '</h2><table><tbody>';
      for (var m = 0; m < o.checklist.length; m++) { html += '<tr><td colspan="2">□ ' + esc(o.checklist[m]) + '</td></tr>'; }
      html += '</tbody></table>';
    }
    html += '<p class="print-fine">' + esc(t('printDisclaimer')) + '</p></div>';
    return html;
  }

  function printHTML(tab) {
    if (tab === 'summary') {
      var sm = state.results.summary;
      if (!sm) { return ''; }
      var o = { date: sm.data.date, checklist: sm.data.checklist };
      return printSection(state.results.calories, o) + printSection(state.results.fasting, o) + printSection(state.results.hydration, o);
    }
    return printSection(state.results[tab], {});
  }

  /* =====================================================================
   * 8. Recalc, GA4 events, toast, copy, print
   * ===================================================================== */

  function recalcAll() {
    try { calcCalories(); } catch (e) { if (window.console) { console.error('calories', e); } }
    try { calcFasting(); } catch (e) { if (window.console) { console.error('fasting', e); } }
    try { calcHydration(); } catch (e) { if (window.console) { console.error('hydration', e); } }
    try { calcSummary(); } catch (e) { if (window.console) { console.error('summary', e); } }
  }

  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') { window.gtag('event', name, params || {}); }
    } catch (e) { /* ignore */ }
  }

  function scheduleCalcEvent() {
    clearTimeout(state.calcTimer);
    state.calcTimer = setTimeout(function () {
      if (!state.initialized) { return; }
      var r = state.results[state.tab];
      if (!r || !r.event) { return; }
      var names = { calories: 'calories_calculate', fasting: 'fasting_calculate', hydration: 'hydration_calculate' };
      track(names[state.tab] || 'calculate', r.event);
    }, 700);
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = qs('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function copyText(text, toastMsg) {
    if (!text) { return; }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(ok ? (toastMsg || t('copiedMsg')) : t('copyFailedMsg'));
      } catch (e) { showToast(t('copyFailedMsg')); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(toastMsg || t('copiedMsg')); }, fallback);
    } else {
      fallback();
    }
  }

  function copySummary(tab) {
    var text = summaryText(tab);
    if (!text) { return; }
    track('copy_summary', { tab: tab });
    copyText(text, t('copiedMsg'));
  }

  function copyPlan() {
    var r = state.results.fasting;
    if (!r || !r.planText) { return; }
    track('copy_summary', { tab: 'fasting', kind: 'weekly_plan' });
    copyText(r.planText, t('copiedMsg'));
  }

  function printTab(tab) {
    $('print-summary').innerHTML = printHTML(tab);
    track('print_summary', { tab: tab });
    window.print();
  }

  /* =====================================================================
   * 9. Data persistence (localStorage)
   * ===================================================================== */

  var DATA_IDS = ['cal-age', 'cal-height', 'cal-weight', 'cal-activity', 'cal-carb-pct', 'cal-protein-pct', 'cal-fat-pct',
    'fast-time', 'fast-52-day1', 'fast-52-day2', 'fast-52-kcal',
    'hyd-weight', 'hyd-exercise', 'hyd-caffeine', 'hyd-wake', 'hyd-bed'];
  var DATA_RADIOS = ['cal-gender', 'cal-goal', 'cal-macro', 'fast-protocol', 'fast-anchor', 'hyd-climate'];

  function collectData() {
    var out = { v: 1 };
    for (var i = 0; i < DATA_IDS.length; i++) {
      var el = $(DATA_IDS[i]);
      if (el) { out[DATA_IDS[i]] = el.value; }
    }
    for (var j = 0; j < DATA_RADIOS.length; j++) {
      out[DATA_RADIOS[j]] = radioVal(DATA_RADIOS[j], '');
    }
    return out;
  }

  function saveData() {
    try { localStorage.setItem(STORE_DATA, JSON.stringify(collectData())); } catch (e) { /* ignore */ }
  }

  function restoreData() {
    var raw = null;
    try { raw = localStorage.getItem(STORE_DATA); } catch (e) { raw = null; }
    if (!raw) { return; }
    var data = null;
    try { data = JSON.parse(raw); } catch (e2) { data = null; }
    if (!data || typeof data !== 'object') { return; }
    for (var i = 0; i < DATA_IDS.length; i++) {
      var el = $(DATA_IDS[i]);
      if (el && data[DATA_IDS[i]] !== undefined && data[DATA_IDS[i]] !== null && data[DATA_IDS[i]] !== '') {
        el.value = data[DATA_IDS[i]];
      }
    }
    for (var j = 0; j < DATA_RADIOS.length; j++) {
      var name = DATA_RADIOS[j];
      if (data[name]) {
        var els = qsa('input[name="' + name + '"]');
        var found = false;
        for (var k = 0; k < els.length; k++) { if (els[k].value === data[name]) { found = true; } }
        if (found) { setRadio(name, data[name]); }
      }
    }
  }

  function applyExample(key) {
    var ex = EXAMPLES[key];
    if (!ex) { return; }
    setRadio('cal-gender', ex.gender);
    if ($('cal-age')) { $('cal-age').value = String(ex.age); }
    if ($('cal-height')) { $('cal-height').value = String(ex.height); }
    if ($('cal-weight')) { $('cal-weight').value = String(ex.weight); }
    if ($('cal-activity')) { $('cal-activity').value = ex.activity; }
    setRadio('cal-goal', ex.goal);
    setRadio('cal-macro', ex.macro);
    recalcAll();
    saveData();
    scheduleCalcEvent();
    track('example_preset_click', { preset: key, age: ex.age, sex: ex.gender, height: ex.height, weight: ex.weight });
  }

  /* =====================================================================
   * 10. Language, theme, tabs
   * ===================================================================== */

  function updateThemeLabel() {
    var label = $('theme-label');
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (label) { label.textContent = isDark ? t('themeLight') : t('themeDark'); }
    var btn = $('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', isDark
        ? (state.lang === 'ko' ? '라이트 테마로 전환' : 'Switch to light theme')
        : (state.lang === 'ko' ? '다크 테마로 전환' : 'Switch to dark theme'));
    }
  }

  function applyLang(lang) {
    state.lang = (lang === 'en') ? 'en' : 'ko';
    document.documentElement.lang = state.lang;
    var els = qsa('[data-i18n]');
    for (var i = 0; i < els.length; i++) {
      var key = els[i].getAttribute('data-i18n');
      var val = (I18N[state.lang] && I18N[state.lang][key] !== undefined) ? I18N[state.lang][key] : I18N.ko[key];
      if (val !== undefined) { els[i].textContent = val; }
    }
    document.title = META_TEXT[state.lang].title;
    var md = qs('meta[name="description"]');
    if (md) { md.setAttribute('content', META_TEXT[state.lang].desc); }
    var ogt = qs('meta[property="og:title"]');
    if (ogt) { ogt.setAttribute('content', META_TEXT[state.lang].title); }
    var ogd = qs('meta[property="og:description"]');
    if (ogd) { ogd.setAttribute('content', META_TEXT[state.lang].desc); }
    var langLabel = $('lang-label');
    if (langLabel) { langLabel.textContent = state.lang === 'ko' ? 'EN' : '한국어'; }
    var langBtn = $('lang-toggle');
    if (langBtn) {
      langBtn.setAttribute('aria-label', state.lang === 'ko' ? 'Switch to English' : '한국어로 전환');
      langBtn.setAttribute('title', state.lang === 'ko' ? 'English' : '한국어');
    }
    updateThemeLabel();
    recalcAll();
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    if (state.theme === 'dark') { document.documentElement.setAttribute('data-theme', 'dark'); }
    else { document.documentElement.removeAttribute('data-theme'); }
    updateThemeLabel();
  }

  function tabFromLocation() {
    var h = (location.hash || '').replace(/^#/, '').toLowerCase();
    if (TAB_IDS.indexOf(h) !== -1) { return h; }
    try {
      var p = new URLSearchParams(location.search).get('tab');
      if (p && TAB_IDS.indexOf(p.toLowerCase()) !== -1) { return p.toLowerCase(); }
    } catch (e) { /* ignore */ }
    return null;
  }

  function activateTab(tab, opts) {
    if (TAB_IDS.indexOf(tab) === -1) { tab = 'calories'; }
    state.tab = tab;
    var btns = qsa('.tab-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-tab') === tab;
      btns[i].classList.toggle('active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      btns[i].tabIndex = on ? 0 : -1;
      if (on) { btns[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    }
    var panels = qsa('.tab-panel');
    for (var j = 0; j < panels.length; j++) {
      var isOn = panels[j].getAttribute('data-panel') === tab;
      panels[j].hidden = !isOn;
      panels[j].classList.toggle('active', isOn);
    }
    var o = opts || {};
    if (!o.silent) {
      try { history.replaceState(null, '', '#' + tab); } catch (e) { location.hash = tab; }
    }
    if (!o.noTrack && state.initialized) { track('tab_switch', { tab: tab }); }
    scheduleCalcEvent();
  }

  /* =====================================================================
   * 11. Events & init
   * ===================================================================== */

  function bindEvents() {
    // tabs
    qsa('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { activateTab(btn.getAttribute('data-tab')); });
      btn.addEventListener('keydown', function (e) {
        var idx = TAB_IDS.indexOf(state.tab);
        var next = null;
        if (e.key === 'ArrowRight') { next = TAB_IDS[(idx + 1) % TAB_IDS.length]; }
        else if (e.key === 'ArrowLeft') { next = TAB_IDS[(idx - 1 + TAB_IDS.length) % TAB_IDS.length]; }
        else if (e.key === 'Home') { next = TAB_IDS[0]; }
        else if (e.key === 'End') { next = TAB_IDS[TAB_IDS.length - 1]; }
        if (next) {
          e.preventDefault();
          activateTab(next);
          var nb = qs('.tab-btn[data-tab="' + next + '"]');
          if (nb) { nb.focus(); }
        }
      });
    });

    window.addEventListener('hashchange', function () {
      var tab = tabFromLocation();
      if (tab && tab !== state.tab) { activateTab(tab, { silent: true }); }
    });

    // lang / theme
    $('lang-toggle').addEventListener('click', function () {
      var next = state.lang === 'ko' ? 'en' : 'ko';
      try { localStorage.setItem(STORE_LANG, next); } catch (e) { /* ignore */ }
      applyLang(next);
      track('lang_switch', { lang: next });
    });
    $('theme-toggle').addEventListener('click', function () {
      var next = state.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(STORE_THEME, next); } catch (e) { /* ignore */ }
      applyTheme(next);
      track('theme_switch', { theme: next });
    });

    // example presets
    qsa('.example-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyExample(btn.getAttribute('data-example'));
      });
    });

    // recalc on any input/change inside a tab panel
    function onFormChange(e) {
      if (!e.target) { return; }
      if (e.target.closest && e.target.closest('.tab-panel')) {
        recalcAll();
        saveData();
        scheduleCalcEvent();
      }
    }
    document.addEventListener('input', onFormChange);
    document.addEventListener('change', onFormChange);

    // prevent implicit form submission
    qsa('form').forEach(function (f) {
      f.addEventListener('submit', function (ev) { ev.preventDefault(); });
    });

    // delegated clicks: copy / print / plan copy / affiliate / gumroad
    document.addEventListener('click', function (e) {
      if (!e.target.closest) { return; }
      var copyBtn = e.target.closest('.copy-btn');
      if (copyBtn) { copySummary(copyBtn.getAttribute('data-tab')); return; }
      var printBtn = e.target.closest('.print-btn');
      if (printBtn) { printTab(printBtn.getAttribute('data-tab')); return; }
      var planBtn = e.target.closest('#fast-plan-copy');
      if (planBtn) { copyPlan(); return; }
      var gear = e.target.closest('.gear-card[data-affiliate]');
      if (gear) {
        track('affiliate_click', {
          item: gear.getAttribute('data-affiliate'),
          network: 'aliexpress',
          affiliate_tracking_id: AFFILIATE_TRACKING_ID
        });
        return;
      }
      var gum = e.target.closest('[data-gumroad]');
      if (gum) { track('gumroad_click', { item: gum.getAttribute('data-gumroad') }); return; }
    });

    window.addEventListener('beforeprint', function () {
      $('print-summary').innerHTML = printHTML(state.tab);
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { /* ignore */ });
      });
    }
  }

  function init() {
    // language: URL ?lang= > localStorage > default ko
    var lang = null;
    try { lang = new URLSearchParams(location.search).get('lang'); } catch (e) { lang = null; }
    if (lang !== 'ko' && lang !== 'en') {
      try { lang = localStorage.getItem(STORE_LANG); } catch (e2) { lang = null; }
    }
    if (lang !== 'ko' && lang !== 'en') { lang = DEFAULT_LANG; }
    state.lang = lang;

    // theme
    var theme = null;
    try { theme = localStorage.getItem(STORE_THEME); } catch (e3) { theme = null; }
    applyTheme(theme === 'dark' ? 'dark' : 'light');

    restoreData();
    bindEvents();
    applyLang(lang);
    var y = $('year'); if (y) { y.textContent = String(new Date().getFullYear()); }

    var initialTab = tabFromLocation() || 'calories';
    state.initialized = true;
    activateTab(initialTab, { silent: true, noTrack: true });

    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
