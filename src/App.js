import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════
   Domain Knowledge Engine - 15 AI Solution Areas
   ═══════════════════════════════════════════ */
const AI_AREAS = {
  // ── Production / CDMO ──
  process_opt: {
    id: "process_opt",
    name: "공정 파라미터 최적화",
    icon: "⚙️",
    desc: "공정 변수-수율 관계를 ML로 학습, 최적 조건 도출",
    detail: "배치 데이터에서 온도·압력·시간·투입량 등 공정 변수와 수율 간 상관관계를 ML 모델로 학습합니다. 최적 공정 조건을 자동 추천하여 수율을 안정화합니다.",
    dataNeeded: "배치 기록 데이터 (최소 50~100 배치), 공정 파라미터 로그",
    timeline: "PoC 3~4개월",
    impact: "수율 5~15% 개선, 배치 간 편차 감소",
    primaryDepts: ["production"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 0 },
  },
  anomaly_detect: {
    id: "anomaly_detect",
    name: "실시간 이상 탐지·배치 실패 예측",
    icon: "🚨",
    desc: "공정 센서 데이터 기반 이상 징후 조기 감지",
    detail: "공정 중 실시간 센서 데이터를 모니터링하여 정상 범위를 벗어난 패턴을 조기에 감지합니다. 배치 실패를 사전에 예측하여 손실을 최소화합니다.",
    dataNeeded: "공정 센서 로그, 과거 배치 성공/실패 이력",
    timeline: "PoC 3~5개월",
    impact: "배치 실패율 30~50% 감소, 이상 조기 발견",
    primaryDepts: ["production"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 0 },
  },
  predictive_maint: {
    id: "predictive_maint",
    name: "설비 예측 유지보수",
    icon: "🔧",
    desc: "장비 고장 예측으로 비계획 정지 최소화",
    detail: "설비 진동, 온도, 전력 소비 등 운전 데이터를 분석하여 고장 징후를 사전에 감지합니다. 최적 유지보수 시점을 예측하여 비계획 정지를 줄입니다.",
    dataNeeded: "설비 운전 로그, 유지보수 이력, 센서 데이터",
    timeline: "PoC 4~6개월",
    impact: "비계획 정지 40~60% 감소, 유지보수 비용 절감",
    primaryDepts: ["production"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 0 },
  },
  supply_opt: {
    id: "supply_opt",
    name: "원부자재 수요 예측·공급망 최적화",
    icon: "📦",
    desc: "수요 변동 예측, 재고 최적화, 리드타임 단축",
    detail: "과거 주문 이력, 생산 계획, 시장 수요 데이터를 기반으로 원부자재 수요를 예측하고 최적 재고 수준과 발주 시점을 제안합니다.",
    dataNeeded: "주문/발주 이력, 생산 계획, 재고 데이터",
    timeline: "PoC 3~4개월",
    impact: "재고 비용 15~25% 절감, 품절 리스크 감소",
    primaryDepts: ["production", "planning"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 0 },
  },
  scheduling: {
    id: "scheduling",
    name: "생산 스케줄링 최적화",
    icon: "📅",
    desc: "다품종 생산 일정 자동 최적화, 교차오염 리스크 관리",
    detail: "제품별 생산 순서, 세척 주기, 장비 가용성을 고려한 최적 생산 일정을 AI가 자동으로 수립합니다. 교차오염 리스크와 납기를 동시에 최적화합니다.",
    dataNeeded: "생산 계획, 장비 가용 스케줄, 세척 밸리데이션 데이터",
    timeline: "PoC 3~5개월",
    impact: "장비 가동률 15~25% 향상, 납기 준수율 개선",
    primaryDepts: ["production", "planning"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 0 },
  },

  // ── R&D ──
  screening: {
    id: "screening",
    name: "신약 후보물질 스크리닝",
    icon: "🔬",
    desc: "분자 구조 기반 활성/독성 예측으로 탐색 효율화",
    detail: "화합물 라이브러리에서 QSAR/ML 모델로 활성·독성·ADMET 특성을 예측하여 실험 대상을 효율적으로 좁힙니다.",
    dataNeeded: "화합물 구조-활성 데이터 (SAR), 스크리닝 결과",
    timeline: "PoC 2~3개월",
    impact: "초기 스크리닝 시간 60~80% 단축",
    primaryDepts: ["rd"],
    companyFit: { cdmo: 0, pharma: 2, biotech: 3 },
  },
  ai_doe: {
    id: "ai_doe",
    name: "AI 기반 실험 설계 (DoE)",
    icon: "🧫",
    desc: "베이지안 최적화로 실험 횟수 최소화, 최적 조건 도출",
    detail: "능동 학습(Active Learning)과 베이지안 최적화를 활용하여 최소한의 실험으로 최적 조건을 탐색합니다. 합성 경로, 제형 조건 등의 최적화에 효과적입니다.",
    dataNeeded: "과거 실험 데이터, 실험 파라미터/결과 로그",
    timeline: "PoC 2~4개월",
    impact: "실험 횟수 40~60% 절감, 최적 조건 도출 가속",
    primaryDepts: ["rd"],
    companyFit: { cdmo: 1, pharma: 2, biotech: 3 },
  },
  repurposing: {
    id: "repurposing",
    name: "약물 재창출 (Drug Repurposing)",
    icon: "💊",
    desc: "기존 약물의 신규 적응증 AI 발굴",
    detail: "기존 승인 약물의 분자 프로파일과 질병 네트워크를 AI로 매칭하여 새로운 적응증 후보를 발굴합니다. 전사체·단백체 시그니처 역전 분석 등을 활용합니다.",
    dataNeeded: "약물-타겟 상호작용 DB, 유전체/단백체 데이터, LINCS L1000 등",
    timeline: "PoC 4~6개월",
    impact: "신규 적응증 후보 발굴, 개발 비용 대폭 절감",
    primaryDepts: ["rd", "planning"],
    companyFit: { cdmo: 0, pharma: 3, biotech: 2 },
  },
  clinical: {
    id: "clinical",
    name: "임상시험 설계 최적화",
    icon: "🏥",
    desc: "환자군 선별, 종료시점 예측, 프로토콜 최적화",
    detail: "과거 임상 데이터에서 반응군 특성을 학습하여 최적 환자군을 선별하고, 중간 분석 기반 종료시점을 예측합니다. 적응적 설계(Adaptive Design)를 지원합니다.",
    dataNeeded: "과거 임상시험 데이터, 환자 특성·바이오마커 데이터",
    timeline: "PoC 6~8개월",
    impact: "임상 기간 20~30% 단축, 성공 확률 향상",
    primaryDepts: ["rd", "planning"],
    companyFit: { cdmo: 0, pharma: 3, biotech: 2 },
  },
  pkpd: {
    id: "pkpd",
    name: "PK/PD 모델링 자동화",
    icon: "📐",
    desc: "약물동태·약력학 시뮬레이션으로 용량 최적화",
    detail: "AI 기반 PK/PD 모델링으로 최적 용량, 투여 간격, 약물 상호작용을 예측합니다. 가상 임상시험(Virtual Clinical Trial)으로 후보 프로토콜을 사전 검증합니다.",
    dataNeeded: "전임상/임상 PK 데이터, 약물 물성 데이터",
    timeline: "PoC 4~6개월",
    impact: "용량 설정 정확도 향상, 임상 실패 리스크 감소",
    primaryDepts: ["rd"],
    companyFit: { cdmo: 0, pharma: 2, biotech: 3 },
  },
  lit_mining: {
    id: "lit_mining",
    name: "AI 문헌·특허 마이닝",
    icon: "📚",
    desc: "논문/특허에서 신규 타겟·메커니즘 자동 추출",
    detail: "NLP 기반으로 대량의 논문, 특허, 프리프린트를 자동 분석하여 신규 타겟, 바이오마커, 작용 메커니즘 등 연구에 필요한 인사이트를 추출합니다.",
    dataNeeded: "외부 논문/특허 DB 접근, 내부 연구 보고서",
    timeline: "PoC 2~3개월",
    impact: "문헌 리뷰 시간 70~80% 단축, 신규 가설 발굴 가속",
    primaryDepts: ["rd", "planning"],
    companyFit: { cdmo: 0, pharma: 2, biotech: 3 },
  },

  // ── QC/QA ──
  qc_auto: {
    id: "qc_auto",
    name: "QC 분석 자동 판독",
    icon: "📊",
    desc: "스펙트럼/크로마토그램 AI 자동 판독, 분석 시간 단축",
    detail: "IR/HPLC/MS 등 분석 스펙트럼을 AI가 자동 판독하고, 정상 범위를 벗어난 패턴을 조기에 감지합니다. 분석자 간 편차를 줄이고 일관성을 높입니다.",
    dataNeeded: "분석 장비 출력 데이터, 합격/불합격 이력",
    timeline: "PoC 4~5개월",
    impact: "QC 분석 시간 40~60% 단축, 판독 일관성 향상",
    primaryDepts: ["qc"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 1 },
  },
  deviation: {
    id: "deviation",
    name: "일탈·OOS 예측 시스템",
    icon: "⚠️",
    desc: "품질 이상 패턴을 사전 감지, 일탈 발생 전 조치",
    detail: "공정·환경·원료 데이터의 미세한 트렌드 변화를 AI가 모니터링하여, OOS/OOT가 발생하기 전에 경고합니다. CAPA 선제적 대응이 가능해집니다.",
    dataNeeded: "품질 시험 이력, 환경 모니터링 데이터, 원료 CoA",
    timeline: "PoC 4~6개월",
    impact: "일탈 발생 30~50% 감소, 리콜 리스크 저감",
    primaryDepts: ["qc", "production"],
    companyFit: { cdmo: 3, pharma: 2, biotech: 1 },
  },
  doc_auto: {
    id: "doc_auto",
    name: "규제 문서 자동화",
    icon: "📄",
    desc: "CTD/허가 문서 초안 생성, 규제 변경 자동 추적",
    detail: "LLM 기반으로 CTD 모듈, IND/NDA 문서 초안을 자동 생성하고, 글로벌 규제 변경사항을 자동 추적하여 영향 분석을 제공합니다.",
    dataNeeded: "과거 제출 문서, 규제 가이드라인, 내부 SOP",
    timeline: "PoC 2~4개월",
    impact: "문서 작성 시간 50~70% 단축, 규제 대응 속도 향상",
    primaryDepts: ["qc", "planning"],
    companyFit: { cdmo: 1, pharma: 3, biotech: 2 },
  },

  // ── Planning / Strategy ──
  portfolio: {
    id: "portfolio",
    name: "파이프라인 포트폴리오 최적화",
    icon: "📈",
    desc: "과제별 성공 확률·ROI 예측, 자원 배분 최적화",
    detail: "과거 파이프라인 성과 데이터와 시장 정보를 결합하여 각 과제의 성공 확률, 예상 ROI, 최적 자원 배분을 예측합니다. Go/No-Go 의사결정을 데이터 기반으로 전환합니다.",
    dataNeeded: "과거 프로젝트 성과 DB, 시장 데이터, 경쟁사 파이프라인 정보",
    timeline: "PoC 3~5개월",
    impact: "R&D 투자 효율 20~30% 개선, 의사결정 속도 향상",
    primaryDepts: ["planning"],
    companyFit: { cdmo: 0, pharma: 3, biotech: 2 },
  },
  market_intel: {
    id: "market_intel",
    name: "시장·경쟁 인텔리전스",
    icon: "🌍",
    desc: "경쟁사 파이프라인·규제·시장 동향 실시간 모니터링",
    detail: "NLP 기반으로 논문, 특허, ClinicalTrials.gov, FDA 승인 정보를 자동 수집·분석하여 경쟁사 동향, 신규 타겟 트렌드, 규제 변화를 실시간으로 모니터링합니다.",
    dataNeeded: "외부 공개 DB (논문/특허/임상), 내부 전략 문서",
    timeline: "PoC 2~3개월",
    impact: "전략 리포트 작성 시간 70% 단축, 신규 기회 조기 포착",
    primaryDepts: ["planning"],
    companyFit: { cdmo: 1, pharma: 3, biotech: 2 },
  },

  // ── Cross-department ──
  data_platform: {
    id: "data_platform",
    name: "데이터 통합 플랫폼 구축",
    icon: "🗄️",
    desc: "부서·장비별 분산 데이터를 통합하여 AI 활용 기반 마련",
    detail: "ERP, LIMS, MES, ELN 등 분산된 시스템의 데이터를 통합하는 데이터 레이크/웨어하우스를 구축합니다. 표준화된 데이터 파이프라인으로 AI 모델 학습의 기반을 만듭니다.",
    dataNeeded: "현행 시스템 목록, 데이터 포맷 현황, 연간 데이터 생성량",
    timeline: "MVP 4~6개월",
    impact: "데이터 접근 시간 80% 단축, 이후 AI 프로젝트 가속",
    primaryDepts: ["production", "rd", "qc", "planning"],
    companyFit: { cdmo: 2, pharma: 3, biotech: 1 },
  },
};

/* ═══════════════════════════════════════════
   Pain Points → Solution Mapping
   Each pain point has STRONG links (primary solutions)
   and WEAK links (secondary/supportive solutions)
   ═══════════════════════════════════════════ */
const ALL_PAIN_POINTS = [
  // ── Production ──
  {
    key: "yield", icon: "📉",
    title: "공정 수율이 불안정하다",
    desc: "배치마다 결과가 달라서 원인 파악이 어려움",
    depts: ["production"],
    strong: { process_opt: 30, ai_doe: 15 },       // 핵심 솔루션
    weak: { anomaly_detect: 8, data_platform: 5 },  // 보조 솔루션
  },
  {
    key: "batch_failure", icon: "🚫",
    title: "배치 실패를 사전에 예측하고 싶다",
    desc: "이상 징후를 사전에 감지하지 못해 손실 발생",
    depts: ["production"],
    strong: { anomaly_detect: 30, process_opt: 12 },
    weak: { deviation: 8, predictive_maint: 5 },
  },
  {
    key: "equip_downtime", icon: "🔧",
    title: "장비 고장으로 생산이 자주 중단된다",
    desc: "비계획 정지가 잦아 납기와 비용에 영향",
    depts: ["production"],
    strong: { predictive_maint: 30 },
    weak: { scheduling: 10, anomaly_detect: 5 },
  },
  {
    key: "supply_unstable", icon: "📦",
    title: "원부자재 수급이 불안정하다",
    desc: "리드타임 변동이 크고 재고 관리가 어려움",
    depts: ["production", "planning"],
    strong: { supply_opt: 30 },
    weak: { scheduling: 10 },
  },
  {
    key: "scheduling_hard", icon: "🗓️",
    title: "다품종 생산 일정 관리가 복잡하다",
    desc: "제품 전환, 세척 주기, 납기를 동시에 고려하기 어려움",
    depts: ["production", "planning"],
    strong: { scheduling: 30 },
    weak: { supply_opt: 8 },
  },

  // ── R&D ──
  {
    key: "screening_time", icon: "⏳",
    title: "후보물질 탐색에 시간이 너무 걸린다",
    desc: "수천 개 화합물 중 유효한 것을 찾는 과정이 비효율적",
    depts: ["rd"],
    strong: { screening: 30 },
    weak: { ai_doe: 10, lit_mining: 5 },
  },
  {
    key: "exp_inefficient", icon: "🧫",
    title: "실험 횟수 대비 유의미한 결과가 적다",
    desc: "시행착오 기반 실험 설계로 리소스 낭비가 큼",
    depts: ["rd"],
    strong: { ai_doe: 30, screening: 10 },
    weak: { lit_mining: 5 },
  },
  {
    key: "clinical_cost", icon: "💰",
    title: "임상 비용/기간을 줄이고 싶다",
    desc: "환자 모집, 시험 설계에서 최적화 여지가 있음",
    depts: ["rd", "planning"],
    strong: { clinical: 30, pkpd: 15 },
    weak: { portfolio: 5 },
  },
  {
    key: "new_indication", icon: "💡",
    title: "기존 약물의 새로운 가능성을 찾고 싶다",
    desc: "보유 파이프라인에서 추가 적응증을 발굴하고 싶음",
    depts: ["rd", "planning"],
    strong: { repurposing: 30 },
    weak: { lit_mining: 10, market_intel: 5 },
  },
  {
    key: "lit_overload", icon: "📚",
    title: "논문/특허가 너무 많아 다 못 본다",
    desc: "최신 연구 동향 파악에 시간이 과도하게 소요",
    depts: ["rd"],
    strong: { lit_mining: 30 },
    weak: { market_intel: 8 },
  },

  // ── QC/QA ──
  {
    key: "qc_bottleneck", icon: "🔍",
    title: "QC 분석이 병목이다",
    desc: "분석 대기 시간이 길고, 판독에 사람 의존도가 높음",
    depts: ["qc"],
    strong: { qc_auto: 30 },
    weak: { deviation: 8 },
  },
  {
    key: "deviation_detect", icon: "⚠️",
    title: "일탈/OOS를 조기에 감지하고 싶다",
    desc: "이상 패턴을 사전에 파악해 품질 리스크를 줄이고 싶음",
    depts: ["qc", "production"],
    strong: { deviation: 30, qc_auto: 10 },
    weak: { anomaly_detect: 8 },
  },
  {
    key: "doc_burden", icon: "📝",
    title: "규제 문서 작성 부담이 크다",
    desc: "CTD/허가 문서 작성에 너무 많은 시간이 소요됨",
    depts: ["qc", "planning"],
    strong: { doc_auto: 30 },
    weak: { lit_mining: 5 },
  },

  // ── Planning/Strategy ──
  {
    key: "pipeline_decision", icon: "🎯",
    title: "파이프라인 Go/No-Go 판단이 어렵다",
    desc: "데이터 기반 의사결정보다 경험적 판단에 의존",
    depts: ["planning"],
    strong: { portfolio: 30 },
    weak: { market_intel: 10 },
  },
  {
    key: "market_blind", icon: "🔭",
    title: "경쟁사·시장 동향 파악이 느리다",
    desc: "논문·특허·임상등록 정보를 수동으로 추적 중",
    depts: ["planning"],
    strong: { market_intel: 30 },
    weak: { lit_mining: 10, portfolio: 5 },
  },
  {
    key: "roi_unclear", icon: "💵",
    title: "R&D 투자 대비 성과 측정이 어렵다",
    desc: "각 과제의 ROI를 정량적으로 비교하기 어려움",
    depts: ["planning"],
    strong: { portfolio: 30, market_intel: 12 },
    weak: {},
  },

  // ── Cross-department ──
  {
    key: "data_scattered", icon: "🗂️",
    title: "데이터가 흩어져 있어 활용이 안 된다",
    desc: "부서별·장비별 데이터가 제각각이라 통합 분석 불가",
    depts: ["production", "rd", "qc", "planning"],
    strong: { data_platform: 30 },
    weak: {},
  },
];

/* ═══════════════════════════════════════════
   Scoring Engine
   Priority: Pain Points (60%) > Dept Match (20%) > Company Type (10%) > Infra (10%)
   ═══════════════════════════════════════════ */
function scoreArea(area, answers) {
  const { companyType, departments, dataStatus, equipIntegration, systems, painPoints } = answers;

  // ── 1) Pain Point Score (THE dominant factor) ──
  let painScore = 0;
  let hasPainConnection = false;

  painPoints.forEach(ppKey => {
    const painDef = ALL_PAIN_POINTS.find(p => p.key === ppKey);
    if (!painDef) return;
    if (painDef.strong[area.id]) {
      painScore += painDef.strong[area.id];
      hasPainConnection = true;
    }
    if (painDef.weak && painDef.weak[area.id]) {
      painScore += painDef.weak[area.id];
      hasPainConnection = true;
    }
  });

  // If NO pain point connects to this area at all → exclude from results
  if (!hasPainConnection) return null;

  // ── 2) Department match ──
  let deptScore = 0;
  const deptOverlap = departments.filter(d => area.primaryDepts.includes(d)).length;
  if (deptOverlap > 0) {
    deptScore = 10 + (deptOverlap - 1) * 5;
  }

  // ── 3) Company type fit (0~3 scale → 0~9 points) ──
  const companyScore = (area.companyFit[companyType] || 0) * 3;

  // ── 4) Infrastructure readiness ──
  let infraScore = 0;
  if (dataStatus === "digital") infraScore += 6;
  else if (dataStatus === "mixed") infraScore += 3;
  else if (dataStatus === "paper") infraScore -= 4;

  if (equipIntegration === "integrated") infraScore += 4;
  else if (equipIntegration === "partial") infraScore += 2;

  // System bonuses (targeted)
  if (systems.includes("lims") && ["qc_auto", "deviation", "process_opt"].includes(area.id)) infraScore += 4;
  if (systems.includes("mes") && ["process_opt", "anomaly_detect", "scheduling", "predictive_maint"].includes(area.id)) infraScore += 4;
  if (systems.includes("eln") && ["screening", "ai_doe", "lit_mining", "repurposing"].includes(area.id)) infraScore += 4;
  if (systems.includes("erp") && ["supply_opt", "portfolio", "scheduling"].includes(area.id)) infraScore += 4;

  // ── Combine ──
  let totalScore = painScore + deptScore + companyScore + infraScore;

  // Normalize to 0~98 range
  // Max theoretical: painScore ~60 + deptScore ~15 + companyScore ~9 + infraScore ~14 = ~98
  totalScore = Math.round(Math.min(98, Math.max(10, totalScore)));

  // Data readiness penalty for paper-heavy environments
  if (dataStatus === "paper") {
    totalScore = Math.round(totalScore * 0.75);
  } else if (dataStatus === "mixed") {
    totalScore = Math.round(totalScore * 0.9);
  }

  // Feasibility labels
  let feasibility = "높음";
  let feasColor = "#059669";
  if (totalScore < 30) { feasibility = "추가 준비 필요"; feasColor = "#D97706"; }
  else if (totalScore < 50) { feasibility = "보통"; feasColor = "#2563EB"; }

  return { ...area, score: totalScore, feasibility, feasColor, painScore };
}

/* ═══════════════════════════════════════════
   UI Components
   ═══════════════════════════════════════════ */
const COLORS = {
  bg: "#F8FAFB",
  card: "#FFFFFF",
  primary: "#1E3A5F",
  primaryLight: "#E8F0FE",
  accent: "#D97706",
  accentLight: "#FEF3C7",
  accentBg: "#FFFBEB",
  green: "#059669",
  greenLight: "#D1FAE5",
  blue: "#2563EB",
  blueLight: "#DBEAFE",
  text: "#1E293B",
  textMid: "#475569",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
};

function FadeIn({ children, delay = 0, style = {} }) {
  const [v, setV] = useState(false);
  useEffect(() => { const t = setTimeout(() => setV(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(14px)", transition: "all 0.7s cubic-bezier(0.22,1,0.36,1)", ...style }}>
      {children}
    </div>
  );
}

function ProgressBar({ step, total }) {
  return (
    <div style={{ display: "flex", gap: 6, marginBottom: 28 }}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? COLORS.primary : COLORS.border, transition: "background 0.4s ease" }} />
      ))}
    </div>
  );
}

function OptionCard({ selected, onClick, icon, title, desc, small }) {
  return (
    <button
      onClick={onClick}
      style={{
        all: "unset",
        cursor: "pointer",
        display: "flex",
        alignItems: small ? "center" : "flex-start",
        gap: small ? 10 : 12,
        padding: small ? "10px 14px" : "16px 18px",
        borderRadius: 12,
        border: `1.5px solid ${selected ? COLORS.primary : COLORS.border}`,
        background: selected ? COLORS.primaryLight : COLORS.card,
        transition: "all 0.25s ease",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <span style={{ fontSize: small ? 18 : 24, flexShrink: 0 }}>{icon}</span>
      <div>
        <div style={{ fontSize: small ? 13 : 14, fontWeight: 600, color: COLORS.text }}>{title}</div>
        {desc && <div style={{ fontSize: 12, color: COLORS.textMid, marginTop: 3, lineHeight: 1.45 }}>{desc}</div>}
      </div>
    </button>
  );
}

function ScoreRing({ score, color, size = 56 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={COLORS.borderLight} strokeWidth={4} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color }}>
        {score}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Steps
   ═══════════════════════════════════════════ */
function Step0({ onStart }) {
  return (
    <div style={{ textAlign: "center", padding: "50px 20px" }}>
      <FadeIn delay={100}>
        <div style={{ fontSize: 42, marginBottom: 16 }}>🧪 × 🤖</div>
      </FadeIn>
      <FadeIn delay={300}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: COLORS.primary, lineHeight: 1.4, margin: "0 0 10px", letterSpacing: "-0.02em" }}>
          우리 회사에 AI를<br />어디부터 도입할 수 있을까?
        </h1>
      </FadeIn>
      <FadeIn delay={500}>
        <p style={{ fontSize: 14, color: COLORS.textMid, lineHeight: 1.65, margin: "0 0 8px" }}>
          5분이면 됩니다.<br />
          현재 상황에 맞는 AI 적용 영역과<br />현실적인 첫 걸음을 추천해드립니다.
        </p>
      </FadeIn>
      <FadeIn delay={700}>
        <p style={{ fontSize: 12.5, color: COLORS.textMuted, margin: "0 0 30px", lineHeight: 1.5 }}>
          민수현
        </p>
      </FadeIn>
      <FadeIn delay={900}>
        <button onClick={onStart} style={{
          all: "unset", cursor: "pointer", background: COLORS.primary, color: "#FFF",
          padding: "14px 40px", borderRadius: 12, fontSize: 15, fontWeight: 600,
          transition: "transform 0.2s", letterSpacing: "0.01em",
        }}
          onMouseEnter={e => e.target.style.transform = "scale(1.03)"}
          onMouseLeave={e => e.target.style.transform = "scale(1)"}
        >
          진단 시작하기
        </button>
      </FadeIn>
    </div>
  );
}

function Step1({ answers, setAnswers, onNext }) {
  const types = [
    { key: "pharma", icon: "🏢", title: "제약사", desc: "완제/원료 의약품 제조·판매" },
    { key: "cdmo", icon: "🏭", title: "CDMO/CMO", desc: "의약품 위탁개발·생산" },
    { key: "biotech", icon: "🧬", title: "바이오텍", desc: "신약 연구개발 중심" },
  ];
  const depts = [
    { key: "rd", icon: "🔬", title: "R&D (연구개발)" },
    { key: "production", icon: "⚙️", title: "생산/제조" },
    { key: "qc", icon: "📋", title: "QC/QA (품질)" },
    { key: "planning", icon: "📊", title: "기획/전략" },
  ];
  const toggleDept = (d) => {
    const cur = answers.departments || [];
    setAnswers({ ...answers, departments: cur.includes(d) ? cur.filter(x => x !== d) : [...cur, d] });
  };
  const valid = answers.companyType && (answers.departments || []).length > 0;

  return (
    <div>
      <ProgressBar step={0} total={3} />
      <FadeIn delay={100}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.primary, margin: "0 0 6px" }}>회사에 대해 알려주세요</h2>
        <p style={{ fontSize: 13, color: COLORS.textMid, margin: "0 0 22px" }}>AI 도입 환경을 파악하기 위한 기본 정보입니다.</p>
      </FadeIn>

      <FadeIn delay={200}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 10 }}>회사 유형</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
          {types.map(t => <OptionCard key={t.key} selected={answers.companyType === t.key} onClick={() => setAnswers({ ...answers, companyType: t.key })} {...t} />)}
        </div>
      </FadeIn>

      <FadeIn delay={350}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 10 }}>AI 도입을 검토 중인 부서 <span style={{ fontWeight: 400, color: COLORS.textMuted }}>(복수 선택)</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 28 }}>
          {depts.map(d => <OptionCard key={d.key} small selected={(answers.departments || []).includes(d.key)} onClick={() => toggleDept(d.key)} {...d} />)}
        </div>
      </FadeIn>

      <button onClick={onNext} disabled={!valid} style={{
        all: "unset", cursor: valid ? "pointer" : "default", width: "100%", textAlign: "center",
        background: valid ? COLORS.primary : COLORS.border, color: valid ? "#FFF" : COLORS.textMuted,
        padding: "13px 0", borderRadius: 12, fontSize: 14, fontWeight: 600, boxSizing: "border-box",
        transition: "all 0.3s",
      }}>
        다음 →
      </button>
    </div>
  );
}

function Step2({ answers, setAnswers, onNext, onBack }) {
  const dataOptions = [
    { key: "paper", icon: "📝", title: "대부분 수기/종이", desc: "배치기록서 수기 작성, 엑셀 일부 사용" },
    { key: "mixed", icon: "📂", title: "디지털 + 종이 혼합", desc: "일부 전자화되었지만 통합은 안 됨" },
    { key: "digital", icon: "💾", title: "대부분 디지털화", desc: "전자배치기록, 장비 데이터 자동 수집" },
  ];
  const equipOptions = [
    { key: "independent", icon: "🔌", title: "장비별 독립", desc: "각 장비가 별도 포맷으로 데이터 출력" },
    { key: "partial", icon: "🔗", title: "일부 연결", desc: "주요 장비 일부가 네트워크 연결됨" },
    { key: "integrated", icon: "🌐", title: "통합 관리", desc: "SCADA/DCS로 대부분 장비 연결" },
  ];
  const sysOptions = [
    { key: "erp", icon: "📦", title: "ERP" },
    { key: "lims", icon: "🧪", title: "LIMS" },
    { key: "mes", icon: "🏭", title: "MES" },
    { key: "eln", icon: "📓", title: "ELN" },
  ];
  const toggleSys = (s) => {
    const cur = answers.systems || [];
    setAnswers({ ...answers, systems: cur.includes(s) ? cur.filter(x => x !== s) : [...cur, s] });
  };
  const valid = answers.dataStatus && answers.equipIntegration;

  return (
    <div>
      <ProgressBar step={1} total={3} />
      <FadeIn delay={100}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.primary, margin: "0 0 6px" }}>데이터 환경은 어떤가요?</h2>
        <p style={{ fontSize: 13, color: COLORS.textMid, margin: "0 0 22px" }}>AI 도입의 현실적 가능성을 판단하는 핵심입니다.</p>
      </FadeIn>

      <FadeIn delay={200}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 10 }}>데이터 기록 방식</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
          {dataOptions.map(o => <OptionCard key={o.key} selected={answers.dataStatus === o.key} onClick={() => setAnswers({ ...answers, dataStatus: o.key })} {...o} />)}
        </div>
      </FadeIn>

      <FadeIn delay={350}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 10 }}>장비 데이터 통합 수준</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
          {equipOptions.map(o => <OptionCard key={o.key} selected={answers.equipIntegration === o.key} onClick={() => setAnswers({ ...answers, equipIntegration: o.key })} {...o} />)}
        </div>
      </FadeIn>

      <FadeIn delay={500}>
        <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text, marginBottom: 10 }}>도입된 시스템 <span style={{ fontWeight: 400, color: COLORS.textMuted }}>(해당 항목 선택)</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 28 }}>
          {sysOptions.map(s => <OptionCard key={s.key} small selected={(answers.systems || []).includes(s.key)} onClick={() => toggleSys(s.key)} {...s} />)}
        </div>
      </FadeIn>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onBack} style={{ all: "unset", cursor: "pointer", flex: "0 0 auto", padding: "13px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, color: COLORS.textMid, border: `1.5px solid ${COLORS.border}` }}>← 이전</button>
        <button onClick={onNext} disabled={!valid} style={{
          all: "unset", cursor: valid ? "pointer" : "default", flex: 1, textAlign: "center",
          background: valid ? COLORS.primary : COLORS.border, color: valid ? "#FFF" : COLORS.textMuted,
          padding: "13px 0", borderRadius: 12, fontSize: 14, fontWeight: 600, transition: "all 0.3s",
        }}>
          다음 →
        </button>
      </div>
    </div>
  );
}

function Step3({ answers, setAnswers, onNext, onBack }) {
  const selectedDepts = answers.departments || [];
  const relevantPains = ALL_PAIN_POINTS.filter(p =>
    p.depts.some(d => selectedDepts.includes(d))
  );

  const toggle = (p) => {
    const cur = answers.painPoints || [];
    setAnswers({ ...answers, painPoints: cur.includes(p) ? cur.filter(x => x !== p) : [...cur, p] });
  };
  const valid = (answers.painPoints || []).length > 0;

  const deptLabels = {
    production: "생산/제조",
    rd: "R&D",
    qc: "QC/QA",
    planning: "기획/전략",
  };
  const deptIcons = {
    production: "⚙️",
    rd: "🔬",
    qc: "📋",
    planning: "📊",
    cross: "🔗",
  };

  // Deduplicated & ordered pain points, grouped by primary dept
  const displayedKeys = new Set();
  const groupedPains = [];

  selectedDepts.forEach(dept => {
    const deptPains = relevantPains.filter(p => {
      if (displayedKeys.has(p.key)) return false;
      return p.depts[0] === dept || (p.depts.includes(dept) && !selectedDepts.includes(p.depts[0]));
    });
    if (deptPains.length > 0) {
      deptPains.forEach(p => displayedKeys.add(p.key));
      groupedPains.push({ dept, label: deptLabels[dept], pains: deptPains });
    }
  });

  const remaining = relevantPains.filter(p => !displayedKeys.has(p.key));
  if (remaining.length > 0) {
    remaining.forEach(p => displayedKeys.add(p.key));
    groupedPains.push({ dept: "cross", label: "공통", pains: remaining });
  }

  return (
    <div>
      <ProgressBar step={2} total={3} />
      <FadeIn delay={100}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.primary, margin: "0 0 6px" }}>가장 큰 고민은 무엇인가요?</h2>
        <p style={{ fontSize: 13, color: COLORS.textMid, margin: "0 0 22px" }}>선택하신 부서 기준으로 관련 고민을 보여드립니다.</p>
      </FadeIn>

      <div style={{ display: "flex", flexDirection: "column", gap: 18, marginBottom: 28 }}>
        {groupedPains.map((group, gi) => (
          <FadeIn key={group.dept} delay={200 + gi * 120}>
            <div>
              <div style={{
                fontSize: 12, fontWeight: 600, color: COLORS.primary, marginBottom: 8,
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: 4, background: COLORS.primaryLight,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10,
                }}>
                  {deptIcons[group.dept] || "🔗"}
                </div>
                {group.label} 관련
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {group.pains.map((p) => (
                  <OptionCard
                    key={p.key}
                    selected={(answers.painPoints || []).includes(p.key)}
                    onClick={() => toggle(p.key)}
                    icon={p.icon}
                    title={p.title}
                    desc={p.desc}
                  />
                ))}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onBack} style={{ all: "unset", cursor: "pointer", flex: "0 0 auto", padding: "13px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, color: COLORS.textMid, border: `1.5px solid ${COLORS.border}` }}>← 이전</button>
        <button onClick={onNext} disabled={!valid} style={{
          all: "unset", cursor: valid ? "pointer" : "default", flex: 1, textAlign: "center",
          background: valid ? COLORS.primary : COLORS.border, color: valid ? "#FFF" : COLORS.textMuted,
          padding: "13px 0", borderRadius: 12, fontSize: 14, fontWeight: 600, transition: "all 0.3s",
        }}>
          진단 결과 보기 →
        </button>
      </div>
    </div>
  );
}

function ResultCard({ result, rank, delay, matchedPains }) {
  const [expanded, setExpanded] = useState(false);
  const isTop = rank === 0;
  return (
    <FadeIn delay={delay}>
      <div
        style={{
          background: isTop ? COLORS.accentBg : COLORS.card,
          border: `1.5px solid ${isTop ? COLORS.accent : COLORS.border}`,
          borderRadius: 16,
          padding: "20px",
          marginBottom: 12,
          transition: "all 0.3s",
          cursor: "pointer",
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <ScoreRing score={result.score} color={result.feasColor} />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
              <span style={{ fontSize: 20 }}>{result.icon}</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>{result.name}</span>
              {isTop && <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.accent, background: COLORS.accentLight, padding: "2px 8px", borderRadius: 10 }}>추천 1순위</span>}
            </div>
            <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.5 }}>{result.desc}</div>
            <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: result.feasColor, background: `${result.feasColor}15`, padding: "2px 8px", borderRadius: 6 }}>
                도입 용이성: {result.feasibility}
              </span>
            </div>
          </div>
          <span style={{ fontSize: 18, color: COLORS.textMuted, transition: "transform 0.3s", transform: expanded ? "rotate(180deg)" : "rotate(0)" }}>▾</span>
        </div>

        {expanded && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.7, marginBottom: 14 }}>{result.detail}</div>

            {/* Why this was recommended */}
            {matchedPains.length > 0 && (
              <div style={{ background: COLORS.primaryLight, borderRadius: 10, padding: "10px 14px", marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.primary, marginBottom: 6 }}>💡 이 솔루션이 추천된 이유</div>
                <div style={{ fontSize: 12, color: COLORS.textMid, lineHeight: 1.6 }}>
                  {matchedPains.map(p => `"${p}"`).join(", ")} 고민을 해결하는 데 직접적으로 도움이 됩니다.
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {[
                { label: "필요 데이터", value: result.dataNeeded, icon: "📁" },
                { label: "예상 기간", value: result.timeline, icon: "📅" },
                { label: "기대 효과", value: result.impact, icon: "🎯" },
              ].map((item, i) => (
                <div key={i} style={{ background: COLORS.bg, borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 11, color: COLORS.textMuted, marginBottom: 4 }}>{item.icon} {item.label}</div>
                  <div style={{ fontSize: 12, color: COLORS.text, fontWeight: 500, lineHeight: 1.45 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </FadeIn>
  );
}

function Results({ answers, onRestart }) {
  // Score all areas, filter out nulls (no pain point connection)
  const results = Object.values(AI_AREAS)
    .map(area => scoreArea(area, answers))
    .filter(r => r !== null)
    .sort((a, b) => b.score - a.score);

  // Build matched-pain-titles map for each area
  const painTitleMap = {};
  results.forEach(r => {
    const titles = [];
    answers.painPoints.forEach(ppKey => {
      const painDef = ALL_PAIN_POINTS.find(p => p.key === ppKey);
      if (!painDef) return;
      if (painDef.strong[r.id] || (painDef.weak && painDef.weak[r.id])) {
        titles.push(painDef.title);
      }
    });
    painTitleMap[r.id] = titles;
  });

  const dataMsg = answers.dataStatus === "paper"
    ? "현재 수기 기반 데이터 환경이라, AI 도입 전 데이터 디지털화가 선행되어야 합니다. 하지만 작은 범위부터 시작하면 충분히 가능합니다."
    : answers.dataStatus === "mixed"
    ? "디지털과 종이가 혼합된 환경입니다. AI를 적용할 영역의 데이터부터 우선 정비하면, 단계적으로 확장할 수 있습니다."
    : "데이터 디지털화가 잘 되어 있어, AI 도입의 기반이 갖춰져 있습니다. PoC를 빠르게 시작할 수 있는 환경입니다.";

  const companyLabels = { pharma: "제약사", cdmo: "CDMO/CMO", biotech: "바이오텍" };
  const companyInsight = {
    pharma: "제약사는 R&D부터 생산·품질·전략까지 AI 적용 범위가 넓습니다. 가장 큰 고민 영역에서 Quick Win을 만들고 확장하는 전략을 권장합니다.",
    cdmo: "CDMO는 공정 최적화와 품질 관리에서 AI의 ROI가 가장 빠르게 나옵니다. 고객사별 배치 데이터가 핵심 자산이 됩니다.",
    biotech: "바이오텍은 R&D 효율화에 AI를 집중하는 것이 효과적입니다. 제한된 리소스로 최대 성과를 내는 데 AI가 큰 차별화 요인이 됩니다.",
  };

  const deptLabels = { rd: "R&D", production: "생산/제조", qc: "QC/QA", planning: "기획/전략" };
  const selectedDeptNames = (answers.departments || []).map(d => deptLabels[d]).join(", ");

  return (
    <div>
      <FadeIn delay={100}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.primary, margin: "0 0 8px" }}>진단이 완료되었습니다</h2>
          <p style={{ fontSize: 13, color: COLORS.textMid, margin: 0, lineHeight: 1.55 }}>
            <strong>{companyLabels[answers.companyType]}</strong>의 <strong>{selectedDeptNames}</strong> 부서 기준으로<br />AI 적용 가능 영역을 분석했습니다.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={250}>
        <div style={{ background: COLORS.primaryLight, border: `1px solid ${COLORS.primary}30`, borderRadius: 14, padding: "16px 18px", marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.primary, marginBottom: 6 }}>🏢 {companyLabels[answers.companyType]} 맞춤 인사이트</div>
          <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.65 }}>{companyInsight[answers.companyType]}</div>
        </div>
      </FadeIn>

      <FadeIn delay={350}>
        <div style={{ background: COLORS.primaryLight, border: `1px solid ${COLORS.primary}30`, borderRadius: 14, padding: "16px 18px", marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.primary, marginBottom: 6 }}>📋 데이터 환경 진단</div>
          <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.65 }}>{dataMsg}</div>
        </div>
      </FadeIn>

      <FadeIn delay={500}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>
          AI 적용 추천 영역 (적합도 순)
        </div>
        <div style={{ fontSize: 12, color: COLORS.textMuted, marginBottom: 14 }}>
          선택하신 고민과 직접 연결되는 솔루션만 표시됩니다
        </div>
      </FadeIn>

      {results.map((r, i) => (
        <ResultCard
          key={r.id}
          result={r}
          rank={i}
          delay={600 + i * 150}
          matchedPains={painTitleMap[r.id] || []}
        />
      ))}

      <FadeIn delay={600 + results.length * 150 + 100}>
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button onClick={onRestart} style={{
            all: "unset", cursor: "pointer", background: "transparent", color: COLORS.textMid,
            padding: "11px 24px", borderRadius: 10, fontSize: 13, fontWeight: 500,
            border: `1.5px solid ${COLORS.border}`,
          }}>
            다시 진단하기
          </button>
        </div>
      </FadeIn>
             
      <FadeIn delay={600 + results.length * 150 + 200}>
        <div style={{ textAlign: "center", marginTop: 18, fontSize: 11.5, color: COLORS.textMuted }}>
          민수현 · Pharma × AI Bridge Consultant · msh95622@gmail.com
        </div>
      </FadeIn>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Main App
   ═══════════════════════════════════════════ */
export default function PharmaAIDiagnostic() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({
    companyType: null,
    departments: [],
    dataStatus: null,
    equipIntegration: null,
    systems: [],
    painPoints: [],
  });
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const setAnswersWithDeptReset = (newAnswers) => {
    if (newAnswers.departments && JSON.stringify(newAnswers.departments) !== JSON.stringify(answers.departments)) {
      setAnswers({ ...newAnswers, painPoints: [] });
    } else {
      setAnswers(newAnswers);
    }
  };

  return (
    <div style={{
      width: "100%", minHeight: "100vh", background: COLORS.bg,
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      fontFamily: "'DM Sans', -apple-system, 'Malgun Gothic', sans-serif",
      padding: "20px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');
        * { box-sizing: border-box; }
        button:hover { filter: brightness(0.97); }
      `}</style>

      <div ref={containerRef} style={{
        width: "100%", maxWidth: 520,
        background: COLORS.card, borderRadius: 24,
        border: `1px solid ${COLORS.border}`,
        boxShadow: "0 4px 48px rgba(0,0,0,0.05)",
        padding: step === -1 ? "10px" : "32px 28px",
        minHeight: 400,
      }}>
        {step === -1 && <Step0 onStart={() => setStep(0)} />}
        {step === 0 && <Step1 answers={answers} setAnswers={setAnswersWithDeptReset} onNext={() => setStep(1)} />}
        {step === 1 && <Step2 answers={answers} setAnswers={setAnswers} onNext={() => setStep(2)} onBack={() => setStep(0)} />}
        {step === 2 && <Step3 answers={answers} setAnswers={setAnswers} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
        {step === 3 && <Results answers={answers} onRestart={() => { setAnswers({ companyType: null, departments: [], dataStatus: null, equipIntegration: null, systems: [], painPoints: [] }); setStep(-1); }} />}
      </div>
    </div>
  );
}
