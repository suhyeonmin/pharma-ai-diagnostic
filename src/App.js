import { useState, useEffect, useRef } from "react";

/* ─── Domain Knowledge Engine ─── */
const AI_AREAS = {
  cdmo: {
    id: "cdmo",
    name: "CDMO 공정 최적화",
    icon: "⚙️",
    desc: "공정 파라미터-수율 관계 예측, 이상 탐지",
    detail: "배치 데이터에서 온도·압력·시간 등 공정 변수와 수율 간 상관관계를 ML 모델로 학습합니다. 실시간 이상 탐지로 배치 실패를 사전에 방지할 수 있습니다.",
    dataNeeded: "배치 기록 데이터 (최소 50~100 배치), 공정 파라미터 로그",
    timeline: "PoC 3~4개월",
    impact: "수율 5~15% 개선, 배치 실패율 감소",
    tags: ["생산", "CDMO", "공정"],
  },
  screening: {
    id: "screening",
    name: "신약 후보물질 스크리닝",
    icon: "🔬",
    desc: "분자 구조 기반 활성/독성 예측",
    detail: "화합물 라이브러리에서 QSAR/ML 모델로 활성·독성·ADMET 특성을 예측하여 실험 대상을 효율적으로 좁힙니다.",
    dataNeeded: "화합물 구조-활성 데이터 (SAR), 스크리닝 결과",
    timeline: "PoC 2~3개월",
    impact: "초기 스크리닝 시간 60~80% 단축",
    tags: ["R&D", "신약개발"],
  },
  qc: {
    id: "qc",
    name: "품질관리(QC) 자동화",
    icon: "📊",
    desc: "스펙트럼 분석 자동화, 일탈 패턴 감지",
    detail: "IR/HPLC/MS 등 분석 스펙트럼을 AI가 자동 판독하고, 정상 범위를 벗어난 패턴을 조기에 감지합니다.",
    dataNeeded: "분석 장비 출력 데이터, 합격/불합격 이력",
    timeline: "PoC 4~5개월",
    impact: "QC 분석 시간 40~60% 단축, 일탈 조기 감지",
    tags: ["QC", "품질", "생산"],
  },
  clinical: {
    id: "clinical",
    name: "임상시험 설계 최적화",
    icon: "🏥",
    desc: "환자군 선별, 종료시점 예측",
    detail: "과거 임상 데이터에서 반응군 특성을 학습하여 최적 환자군을 선별하고, 중간 분석 기반 종료시점을 예측합니다.",
    dataNeeded: "과거 임상시험 데이터, 환자 특성 데이터",
    timeline: "PoC 6~8개월",
    impact: "임상 기간 단축, 성공 확률 향상",
    tags: ["R&D", "임상"],
  },
  repurposing: {
    id: "repurposing",
    name: "약물 재창출",
    icon: "💊",
    desc: "기존 약물의 신규 적응증 발굴",
    detail: "기존 승인 약물의 분자 프로파일과 질병 네트워크를 AI로 매칭하여 새로운 적응증 후보를 발굴합니다.",
    dataNeeded: "약물-타겟 상호작용 DB, 유전체/단백체 데이터",
    timeline: "PoC 4~6개월",
    impact: "신규 적응증 후보 발굴, 개발 비용 대폭 절감",
    tags: ["R&D", "신약개발"],
  },
};

function scoreArea(area, answers) {
  let score = 50;
  const { companyType, departments, dataStatus, equipIntegration, systems, painPoints } = answers;

  // Company type matching
  if (area.id === "cdmo" && (companyType === "cdmo" || companyType === "pharma")) score += 15;
  if (area.id === "screening" && (companyType === "biotech" || companyType === "pharma")) score += 15;
  if (area.id === "qc") score += 10;
  if (area.id === "clinical" && (companyType === "pharma" || companyType === "biotech")) score += 10;
  if (area.id === "repurposing" && companyType === "pharma") score += 12;

  // Department matching
  if (departments.includes("production") && ["cdmo", "qc"].includes(area.id)) score += 12;
  if (departments.includes("rd") && ["screening", "clinical", "repurposing"].includes(area.id)) score += 12;
  if (departments.includes("qc") && area.id === "qc") score += 15;
  if (departments.includes("planning")) score += 3;

  // Data readiness
  if (dataStatus === "digital") score += 15;
  else if (dataStatus === "mixed") score += 8;
  else if (dataStatus === "paper") score -= 10;

  if (equipIntegration === "integrated") score += 10;
  else if (equipIntegration === "partial") score += 5;
  else score -= 5;

  if (systems.includes("lims") && ["qc", "cdmo"].includes(area.id)) score += 8;
  if (systems.includes("erp")) score += 5;
  if (systems.includes("mes") && ["cdmo", "qc"].includes(area.id)) score += 10;
  if (systems.includes("eln") && ["screening", "repurposing"].includes(area.id)) score += 8;

  // Pain point matching
  if (painPoints.includes("yield") && area.id === "cdmo") score += 15;
  if (painPoints.includes("screening_time") && area.id === "screening") score += 15;
  if (painPoints.includes("qc_bottleneck") && area.id === "qc") score += 15;
  if (painPoints.includes("clinical_cost") && area.id === "clinical") score += 12;
  if (painPoints.includes("data_scattered") && ["cdmo", "qc"].includes(area.id)) score += 5;
  if (painPoints.includes("new_indication") && area.id === "repurposing") score += 15;

  // Cap and normalize
  const dataReadinessPenalty = dataStatus === "paper" ? 0.7 : dataStatus === "mixed" ? 0.85 : 1;
  score = Math.round(Math.min(98, Math.max(15, score)) * dataReadinessPenalty);

  let feasibility = "높음";
  let feasColor = "#059669";
  if (score < 45) { feasibility = "추가 준비 필요"; feasColor = "#D97706"; }
  else if (score < 65) { feasibility = "보통"; feasColor = "#2563EB"; }

  return { ...area, score, feasibility, feasColor };
}

/* ─── UI Components ─── */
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
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={COLORS.borderLight} strokeWidth={4} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color }}>
        {score}
      </div>
    </div>
  );
}

/* ─── Steps ─── */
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
          제약 R&D 현장 경험 기반 진단 · 민수현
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
  const pains = [
    { key: "yield", icon: "📉", title: "공정 수율이 불안정하다", desc: "배치마다 결과가 달라서 원인 파악이 어려움" },
    { key: "screening_time", icon: "⏳", title: "후보물질 탐색에 시간이 너무 걸린다", desc: "수천 개 화합물 중 유효한 것을 찾는 과정이 비효율적" },
    { key: "qc_bottleneck", icon: "🔍", title: "QC 분석이 병목이다", desc: "분석 대기 시간이 길고, 판독에 사람 의존도가 높음" },
    { key: "clinical_cost", icon: "💰", title: "임상 비용/기간을 줄이고 싶다", desc: "환자 모집, 시험 설계에서 최적화 여지가 있음" },
    { key: "data_scattered", icon: "🗂️", title: "데이터가 흩어져 있어 활용이 안 된다", desc: "부서별·장비별 데이터가 제각각이라 통합 분석 불가" },
    { key: "new_indication", icon: "💡", title: "기존 약물의 새로운 가능성을 찾고 싶다", desc: "보유 파이프라인에서 추가 적응증을 발굴하고 싶음" },
  ];
  const toggle = (p) => {
    const cur = answers.painPoints || [];
    setAnswers({ ...answers, painPoints: cur.includes(p) ? cur.filter(x => x !== p) : [...cur, p] });
  };
  const valid = (answers.painPoints || []).length > 0;

  return (
    <div>
      <ProgressBar step={2} total={3} />
      <FadeIn delay={100}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.primary, margin: "0 0 6px" }}>가장 큰 고민은 무엇인가요?</h2>
        <p style={{ fontSize: 13, color: COLORS.textMid, margin: "0 0 22px" }}>해당되는 항목을 모두 선택해주세요.</p>
      </FadeIn>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28 }}>
        {pains.map((p, i) => (
          <FadeIn key={p.key} delay={200 + i * 80}>
            <OptionCard selected={(answers.painPoints || []).includes(p.key)} onClick={() => toggle(p.key)} {...p} />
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

function ResultCard({ result, rank, delay }) {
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
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 20 }}>{result.icon}</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>{result.name}</span>
              {isTop && <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.accent, background: COLORS.accentLight, padding: "2px 8px", borderRadius: 10 }}>추천 1순위</span>}
            </div>
            <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.5 }}>{result.desc}</div>
            <div style={{ marginTop: 6 }}>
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
  const results = Object.values(AI_AREAS)
    .map(area => scoreArea(area, answers))
    .sort((a, b) => b.score - a.score);

  const top = results[0];

  const dataMsg = answers.dataStatus === "paper"
    ? "현재 수기 기반 데이터 환경이라, AI 도입 전 데이터 디지털화가 선행되어야 합니다. 하지만 작은 범위부터 시작하면 충분히 가능합니다."
    : answers.dataStatus === "mixed"
    ? "디지털과 종이가 혼합된 환경입니다. AI를 적용할 영역의 데이터부터 우선 정비하면, 단계적으로 확장할 수 있습니다."
    : "데이터 디지털화가 잘 되어 있어, AI 도입의 기반이 갖춰져 있습니다. PoC를 빠르게 시작할 수 있는 환경입니다.";

  return (
    <div>
      <FadeIn delay={100}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.primary, margin: "0 0 8px" }}>진단이 완료되었습니다</h2>
          <p style={{ fontSize: 13, color: COLORS.textMid, margin: 0, lineHeight: 1.55 }}>
            입력하신 정보를 기반으로<br />AI 적용 가능 영역을 분석했습니다.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={300}>
        <div style={{ background: COLORS.primaryLight, border: `1px solid ${COLORS.primary}30`, borderRadius: 14, padding: "16px 18px", marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.primary, marginBottom: 6 }}>📋 데이터 환경 진단</div>
          <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.65 }}>{dataMsg}</div>
        </div>
      </FadeIn>

      <FadeIn delay={450}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 14 }}>AI 적용 가능 영역 (적합도 순)</div>
      </FadeIn>

      {results.map((r, i) => (
        <ResultCard key={r.id} result={r} rank={i} delay={550 + i * 150} />
      ))}

      <FadeIn delay={1400}>
        <div style={{
          background: COLORS.accentBg, border: `1px solid ${COLORS.accentLight}`,
          borderRadius: 14, padding: "20px", marginTop: 20, textAlign: "center",
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.accent, marginBottom: 8 }}>
            더 구체적인 이야기가 필요하시다면
          </div>
          <div style={{ fontSize: 13, color: COLORS.textMid, lineHeight: 1.6, marginBottom: 16 }}>
            이 진단은 시작점입니다. 실제 데이터 상태, GMP 환경, 내부 역량을 함께 보면서<br />
            현실적인 첫 PoC를 설계해드릴 수 있습니다.
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => window.open("mailto:msh95622@gmail.com?subject=AI 도입 진단 후속 상담 문의", "_blank")}
              style={{
                all: "unset", cursor: "pointer", background: COLORS.primary, color: "#FFF",
                padding: "11px 28px", borderRadius: 10, fontSize: 13, fontWeight: 600,
              }}
            >
              ☕ 커피챗 신청하기
            </button>
            <button onClick={onRestart} style={{
              all: "unset", cursor: "pointer", background: "transparent", color: COLORS.textMid,
              padding: "11px 20px", borderRadius: 10, fontSize: 13, fontWeight: 500,
              border: `1.5px solid ${COLORS.border}`,
            }}>
              다시 진단하기
            </button>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={1600}>
        <div style={{ textAlign: "center", marginTop: 18, fontSize: 11.5, color: COLORS.textMuted }}>
          민수현 · Pharma × AI Bridge Consultant · msh95622@gmail.com
        </div>
      </FadeIn>
    </div>
  );
}

/* ─── Main App ─── */
export default function App() {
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
        {step === 0 && <Step1 answers={answers} setAnswers={setAnswers} onNext={() => setStep(1)} />}
        {step === 1 && <Step2 answers={answers} setAnswers={setAnswers} onNext={() => setStep(2)} onBack={() => setStep(0)} />}
        {step === 2 && <Step3 answers={answers} setAnswers={setAnswers} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
        {step === 3 && <Results answers={answers} onRestart={() => { setAnswers({ companyType: null, departments: [], dataStatus: null, equipIntegration: null, systems: [], painPoints: [] }); setStep(-1); }} />}
      </div>
    </div>
  );
}
