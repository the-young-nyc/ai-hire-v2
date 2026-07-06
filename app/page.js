"use client";

import { useState, useEffect, useRef } from "react";

/* ============================================================
   AI-HIRE v2.1 — "AI를 고용하세요 / Hire your AI"
   · 직급 구조: 비서실장(범용 AI, 필수) → 전문가(명확한 우위가 있을 때만)
   · 범용 AI 하나로 충분하면 정직하게 1인 팀 추천
   · KO / EN 이중 언어 지원
   Design: The Young — minimal whitespace, Cormorant Garamond,
   signature: 붉은 인감 도장 (채용 확정 스탬프)
   ============================================================ */

const T = {
  paper: "#FCFBF7",
  ink: "#1A1917",
  muted: "#8B877C",
  hairline: "#E6E2D6",
  seal: "#C0362C",
  sealSoft: "rgba(192,54,44,0.08)",
};

const serif = "'Cormorant Garamond','Noto Serif KR',Georgia,serif";
const sans = "'Noto Sans KR',-apple-system,'Segoe UI',sans-serif";

/* ---------- i18n ---------- */
const STR = {
  ko: {
    poweredBy: "POWERED BY THE YOUNG",
    tagline: "HIRE YOUR AI TEAM",
    heroEyebrow: "HIRE YOUR AI TEAM",
    hero1: "AI 고용주가 되어",
    hero2: "당신의 팀을 꾸리세요.",
    hero3: "첫 채용까지, 단 1분.",
    heroSub:
      "채용공고를 올리듯 당신의 일을 알려주세요.\n꼭 필요한 만큼만 — 비서실장 한 명이면 충분할 수도,\n전문가 팀이 필요할 수도 있습니다. 정직하게 심사해 드립니다.",
    steps: [
      ["01", "채용공고 작성"],
      ["02", "AI 지원자 심사"],
      ["03", "팀 구성 + 온보딩"],
    ],
    cta: "채용공고 작성하기",
    ctaNote: "약 1분 · 회원가입 없음",
    formEyebrow: "STEP 01 — JOB POSTING",
    formTitle: "채용공고",
    formSub: "고용주는 당신입니다. 어떤 일을 맡기고 싶은지 알려주세요.",
    jobLabel: "당신의 직무",
    jobs: [
      "마케팅 · 기획",
      "콘텐츠 제작",
      "디자인",
      "개발",
      "영업 · CS",
      "창업 · 1인 비즈니스",
      "학생 · 취업 준비",
      "직접 입력",
    ],
    jobCustomPh: "예: 유튜브 채널 운영자, 부동산 중개인…",
    tasksLabel: "시간을 가장 많이 뺏는 업무",
    tasksHint: "(1개 이상, 최대 3개)",
    taskPh: [
      "예: 경쟁사 리서치와 자료 정리",
      "예: 보고서 초안 작성",
      "예: SNS 콘텐츠 이미지 제작",
    ],
    goalLabel: "이 팀으로 이루고 싶은 것",
    goalHint: "(선택)",
    goalPh: "예: 야근 없이 퇴근하기, 콘텐츠 2배 생산…",
    budgetLabel: "인건비 예산",
    budgets: ["무료 위주로", "월 5만원 이하", "투자 아끼지 않음"],
    submit: "공고 게시 — AI 지원자 받기",
    loadingMsgs: [
      "채용공고 게시 중",
      "지원서 접수 중",
      "포트폴리오 심사 중",
      "레퍼런스 체크 중",
      "최종 면접 진행 중",
      "연봉 협상 중 — 걱정 마세요, 대부분 무료입니다",
    ],
    loadingSeal: "심사\n진행중",
    loadingNote: "당신의 업무에 맞춰 실시간으로 심사하고 있어요 (10–20초)",
    errTitle: "심사가 잠시 중단됐어요",
    errSub: "네트워크 문제일 수 있어요. 다시 시도하면 대부분 해결됩니다.",
    errRetry: "다시 심사하기",
    errBack: "공고 수정하기",
    resultEyebrow: "STEP 03 — YOUR AI TEAM",
    teamFallback: "나의 AI 팀",
    hiredSeal: "채용\n확정",
    ceoLabel: "CHIEF EXECUTIVE OFFICER",
    you: "당신",
    chiefRank: "비서실장",
    specialistRank: "전문가",
    specialistsDivider: "직속 전문가",
    leanBadge: "정직한 추천 — 지금은 이 한 명이면 충분합니다",
    salary: "인건비",
    reasonLabel: "채용 사유",
    hireSealSmall: "채용",
    kitOpen: "온보딩 킷 열기 — 첫 출근 준비",
    kitClose: "온보딩 킷 닫기",
    kitLoading: "의 온보딩 킷을 당신의 업무에 맞춰 작성 중…",
    kitErr: "작성에 실패했어요. 다시 시도해 주세요.",
    kitRetry: "다시 작성",
    kitPrompts: "첫 지시 — 복사해서 바로 쓰세요",
    kitWeek: "첫 주 플랜",
    kitTip: "사수의 꿀팁",
    compEyebrow: "REFERENCE — 한눈 비교",
    compHead: ["팀원", "인건비", "핵심 강점", "적응 난이도"],
    shareEyebrow: "SHARE — 회사 설립을 알리세요",
    shareHint: "링크를 붙여넣으면 어디서든 팀 카드가 미리보기로 뜹니다. 설립 증명서는 인스타그램용 이미지예요.",
    shareLinkBtn: "팀 공유 링크 복사",
    certBtn: "설립 증명서 저장 (PNG)",
    certTitle: "설 립 증 명 서",
    certFounded: "설립일",
    certStats: (h, a) => `구성원 ${h + a}명 — 사람 ${h} · AI ${a}`,
    copy: "복사",
    copied: "복사됨 ✓",
    restart: "새 채용공고 올리기",
    shareLine1: (n) => `오늘 저는 AI 팀원 ${n}명을 채용했습니다.`,
    shareLine2:
      "혼자서도 팀의 성과를.\n나의 AI 팀 만들기 → AI-Hire",
  },
  en: {
    poweredBy: "POWERED BY THE YOUNG",
    tagline: "HIRE YOUR AI TEAM",
    heroEyebrow: "HIRE YOUR AI TEAM",
    hero1: "Become an AI employer.",
    hero2: "Build your own team.",
    hero3: "Your first hire takes a minute.",
    heroSub:
      "Tell us about your work, like posting a job opening.\nMaybe one Chief of Staff is all you need — maybe a team\nof specialists. We review honestly and hire only what helps.",
    steps: [
      ["01", "Post the job"],
      ["02", "Review candidates"],
      ["03", "Team + onboarding"],
    ],
    cta: "Post a job opening",
    ctaNote: "About 1 minute · No sign-up",
    formEyebrow: "STEP 01 — JOB POSTING",
    formTitle: "Job Posting",
    formSub: "You're the employer. Tell us what you want to delegate.",
    jobLabel: "Your role",
    jobs: [
      "Marketing & Strategy",
      "Content Creation",
      "Design",
      "Development",
      "Sales & CS",
      "Founder / Solopreneur",
      "Student / Job Seeker",
      "Custom",
    ],
    jobCustomPh: "e.g. YouTube creator, real estate agent…",
    tasksLabel: "Tasks that eat most of your time",
    tasksHint: "(at least 1, up to 3)",
    taskPh: [
      "e.g. Competitor research and summaries",
      "e.g. Drafting reports",
      "e.g. Creating social media visuals",
    ],
    goalLabel: "What you want this team to achieve",
    goalHint: "(optional)",
    goalPh: "e.g. Leave work on time, double my content output…",
    budgetLabel: "Payroll budget",
    budgets: ["Free tools only", "Under $40/month", "Budget is no object"],
    submit: "Post the job — receive candidates",
    loadingMsgs: [
      "Posting the job opening",
      "Collecting applications",
      "Reviewing portfolios",
      "Checking references",
      "Running final interviews",
      "Negotiating salary — relax, most work for free",
    ],
    loadingSeal: "IN\nREVIEW",
    loadingNote: "Reviewing candidates against your actual work (10–20s)",
    errTitle: "The review was interrupted",
    errSub: "Likely a network hiccup. Trying again usually fixes it.",
    errRetry: "Retry the review",
    errBack: "Edit the posting",
    resultEyebrow: "STEP 03 — YOUR AI TEAM",
    teamFallback: "My AI Team",
    hiredSeal: "HIRED",
    ceoLabel: "CHIEF EXECUTIVE OFFICER",
    you: "You",
    chiefRank: "Chief of Staff",
    specialistRank: "Specialist",
    specialistsDivider: "Direct-report specialists",
    leanBadge: "Honest verdict — this one hire is all you need right now",
    salary: "Salary",
    reasonLabel: "Why hired",
    hireSealSmall: "HIRED",
    kitOpen: "Open onboarding kit — first day prep",
    kitClose: "Close onboarding kit",
    kitLoading: "'s onboarding kit is being tailored to your work…",
    kitErr: "Couldn't generate the kit. Please try again.",
    kitRetry: "Try again",
    kitPrompts: "First instructions — copy and use now",
    kitWeek: "First-week plan",
    kitTip: "Mentor's tip",
    compEyebrow: "REFERENCE — AT A GLANCE",
    compHead: ["Hire", "Salary", "Key strength", "Learning curve"],
    shareEyebrow: "SHARE — ANNOUNCE YOUR COMPANY",
    shareHint: "Paste the link anywhere — it previews as your team card. The certificate is an image made for Instagram.",
    shareLinkBtn: "Copy team link",
    certBtn: "Save certificate (PNG)",
    certTitle: "CERTIFICATE OF INCORPORATION",
    certFounded: "Founded",
    certStats: (h, a) => `${h + a} members — ${h} human · ${a} AI`,
    copy: "Copy",
    copied: "Copied ✓",
    restart: "Post a new job opening",
    shareLine1: (n) =>
      `I just hired ${n} AI ${n > 1 ? "employees" : "employee"}.`,
    shareLine2:
      "One person, a whole team's output.\nBuild your AI team → AI-Hire",
  },
};

/* ---------- server API client ---------- */
async function askServer(body) {
  const res = await fetch("/api/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("api-" + res.status);
  return res.json();
}

/* ---------- 시그니처: 인감 도장 ---------- */
function Seal({ label, size = 64, delay = 0 }) {
  return (
    <div
      className="seal-stamp"
      style={{
        width: size,
        height: size,
        border: `2.5px solid ${T.seal}`,
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: T.seal,
        fontFamily: sans,
        fontWeight: 700,
        fontSize: size * 0.24,
        letterSpacing: "0.1em",
        lineHeight: 1.25,
        textAlign: "center",
        transform: "rotate(-6deg)",
        animationDelay: `${delay}ms`,
        whiteSpace: "pre-line",
        flexShrink: 0,
        background: T.sealSoft,
      }}
    >
      {label}
    </div>
  );
}

function Eyebrow({ children }) {
  return (
    <div
      style={{
        fontFamily: sans,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.22em",
        color: T.muted,
        textTransform: "uppercase",
        marginBottom: 10,
      }}
    >
      {children}
    </div>
  );
}

function Rule() {
  return <div style={{ height: 1, background: T.hairline, width: "100%" }} />;
}

/* ---------- 복사 버튼 ---------- */
function CopyBtn({ text, small, t }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <button
      onClick={copy}
      style={{
        fontFamily: sans,
        fontSize: small ? 11 : 12,
        fontWeight: 600,
        letterSpacing: "0.06em",
        padding: small ? "5px 12px" : "8px 18px",
        border: `1px solid ${done ? T.seal : T.ink}`,
        color: done ? "#fff" : T.ink,
        background: done ? T.seal : "transparent",
        borderRadius: 999,
        cursor: "pointer",
        transition: "all .18s ease",
        flexShrink: 0,
      }}
    >
      {done ? t.copied : t.copy}
    </button>
  );
}

/* ================= 메인 앱 ================= */
export default function AIHire() {
  const [lang, setLang] = useState("en");
  const t = STR[lang];
  const [stage, setStage] = useState("landing");
  const [form, setForm] = useState({
    jobIdx: null,
    jobCustom: "",
    tasks: ["", "", ""],
    goal: "",
    budgetIdx: 0,
  });
  const [team, setTeam] = useState(null);
  const [genLang, setGenLang] = useState(null);
  const [kits, setKits] = useState({});
  const [msgIdx, setMsgIdx] = useState(0);
  const topRef = useRef(null);

  useEffect(() => {
    if (stage !== "loading") return;
    setMsgIdx(0);
    const id = setInterval(
      () => setMsgIdx((i) => (i + 1) % t.loadingMsgs.length),
      1700
    );
    return () => clearInterval(id);
  }, [stage, lang]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [stage]);

  const customIdx = t.jobs.length - 1;
  const effectiveJob =
    form.jobIdx === customIdx
      ? form.jobCustom.trim()
      : form.jobIdx !== null
      ? t.jobs[form.jobIdx]
      : "";
  const canSubmit =
    effectiveJob && form.tasks.some((x) => x.trim().length > 0);

  const submit = async () => {
    setStage("loading");
    setKits({});
    try {
      const payload = {
        job: effectiveJob,
        tasks: form.tasks,
        goal: form.goal,
        budget: t.budgets[form.budgetIdx],
      };
      const result = await askServer({ type: "team", lang, ...payload });
      if (!result.members || !result.members.length) throw new Error("empty");
      setTeam(result);
      setGenLang(lang);
      setStage("results");
    } catch {
      setStage("error");
    }
  };

  const loadKit = async (m) => {
    if (kits[m.tool] && kits[m.tool] !== "error") return;
    setKits((k) => ({ ...k, [m.tool]: "loading" }));
    try {
      const payload = { job: effectiveJob, tasks: form.tasks, goal: form.goal };
      const kit = await askServer({
        type: "kit",
        lang,
        ...payload,
        member: { tool: m.tool, role: m.role, rank: m.rank },
      });
      setKits((k) => ({ ...k, [m.tool]: kit }));
    } catch {
      setKits((k) => ({ ...k, [m.tool]: "error" }));
    }
  };

  // If the language is switched while results are showing, re-run the
  // review in the new language so generated content always matches the UI.
  useEffect(() => {
    if (stage === "results" && team && genLang && genLang !== lang) {
      submit();
    }
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const shareText = team
    ? t.shareLine1(team.members.length) +
      "\n\n" +
      team.members
        .map((m) => `· ${m.rank} · ${m.role} — ${m.tool}`)
        .join("\n") +
      "\n\n" +
      t.shareLine2
    : "";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: T.paper,
        color: T.ink,
        fontFamily: sans,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Serif+KR:wght@400;600&family=Noto+Sans+KR:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; }
        button { -webkit-tap-highlight-color: transparent; }
        button:focus-visible, input:focus-visible { outline: 2px solid ${T.ink}; outline-offset: 2px; }
        input::placeholder { color: #B9B5A9; }
        @keyframes stampIn {
          0% { opacity: 0; transform: rotate(-6deg) scale(1.9); }
          60% { opacity: 1; transform: rotate(-6deg) scale(0.94); }
          100% { opacity: 1; transform: rotate(-6deg) scale(1); }
        }
        .seal-stamp { animation: stampIn .5s cubic-bezier(.2,.8,.3,1) both; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp .55s ease both; }
        @keyframes pulseDot { 0%,100%{opacity:.25} 50%{opacity:1} }
        @media (prefers-reduced-motion: reduce) {
          .seal-stamp, .fade-up { animation: none !important; }
        }
        @media (max-width: 480px) { .pb-tag { display: none; } }
      `}</style>

      <div ref={topRef} />

      {/* 레터헤드 */}
      <header style={{ maxWidth: 760, margin: "0 auto", padding: "26px 24px 0" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            paddingBottom: 16,
            gap: 12,
          }}
        >
          <button
            onClick={() => setStage("landing")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontFamily: serif,
              fontSize: 21,
              fontWeight: 600,
              letterSpacing: "0.04em",
              color: T.ink,
              padding: 0,
            }}
          >
            AI-HIRE
          </button>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span
              className="pb-tag"
              style={{
                fontSize: 10.5,
                letterSpacing: "0.2em",
                color: T.muted,
                fontWeight: 500,
              }}
            >
              {t.poweredBy}
            </span>
            <div style={{ display: "flex", gap: 2 }}>
              {["ko", "en"].map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  style={{
                    fontFamily: sans,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    padding: "5px 10px",
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer",
                    background: lang === l ? T.ink : "transparent",
                    color: lang === l ? T.paper : T.muted,
                    transition: "all .15s ease",
                  }}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Rule />
      </header>

      <main style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px 90px" }}>
        {stage === "landing" && <Landing t={t} onStart={() => setStage("form")} />}
        {stage === "form" && (
          <FormStage
            t={t}
            form={form}
            setForm={setForm}
            customIdx={customIdx}
            canSubmit={canSubmit}
            onSubmit={submit}
          />
        )}
        {stage === "loading" && <Loading t={t} msg={t.loadingMsgs[msgIdx % t.loadingMsgs.length]} />}
        {stage === "error" && (
          <ErrorStage t={t} onRetry={submit} onBack={() => setStage("form")} />
        )}
        {stage === "results" && team && (
          <Results
            t={t}
            lang={lang}
            team={team}
            job={effectiveJob}
            kits={kits}
            loadKit={loadKit}
            shareText={shareText}
            onRestart={() => {
              setTeam(null);
              setStage("form");
            }}
          />
        )}
      </main>
    </div>
  );
}

/* ================= 랜딩 ================= */
function Landing({ t, onStart }) {
  return (
    <section className="fade-up" style={{ paddingTop: 76, textAlign: "center" }}>
      <Eyebrow>{t.heroEyebrow}</Eyebrow>
      <h1
        style={{
          fontFamily: serif,
          fontWeight: 500,
          fontSize: "clamp(36px, 7vw, 60px)",
          lineHeight: 1.18,
          letterSpacing: "-0.01em",
        }}
      >
        {t.hero1}
        <br />
        {t.hero2}
        <br />
        <em style={{ fontStyle: "italic" }}>{t.hero3}</em>
      </h1>
      <p
        style={{
          marginTop: 28,
          fontSize: 15.5,
          lineHeight: 1.8,
          color: "#5A574E",
          maxWidth: 480,
          marginLeft: "auto",
          marginRight: "auto",
          whiteSpace: "pre-line",
        }}
      >
        {t.heroSub}
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 40,
          marginTop: 48,
          marginBottom: 48,
          flexWrap: "wrap",
        }}
      >
        {t.steps.map(([n, label]) => (
          <div key={n} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: serif, fontSize: 30, fontWeight: 500 }}>
              {n}
            </div>
            <div
              style={{
                fontSize: 12,
                color: T.muted,
                marginTop: 4,
                letterSpacing: "0.04em",
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onStart}
        style={{
          fontFamily: sans,
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: "0.08em",
          padding: "16px 46px",
          background: T.ink,
          color: T.paper,
          border: "none",
          borderRadius: 999,
          cursor: "pointer",
        }}
      >
        {t.cta}
      </button>
      <p style={{ marginTop: 18, fontSize: 12, color: T.muted }}>{t.ctaNote}</p>
    </section>
  );
}

/* ================= 채용공고 폼 ================= */
function FormStage({ t, form, setForm, customIdx, canSubmit, onSubmit }) {
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setTask = (i, v) =>
    setForm((f) => {
      const tasks = [...f.tasks];
      tasks[i] = v;
      return { ...f, tasks };
    });

  const chip = (active) => ({
    fontFamily: sans,
    fontSize: 13.5,
    fontWeight: 500,
    padding: "10px 18px",
    borderRadius: 999,
    border: `1px solid ${active ? T.ink : T.hairline}`,
    background: active ? T.ink : "#fff",
    color: active ? T.paper : T.ink,
    cursor: "pointer",
    transition: "all .15s ease",
  });

  const inputStyle = {
    width: "100%",
    fontFamily: sans,
    fontSize: 15,
    padding: "14px 16px",
    border: `1px solid ${T.hairline}`,
    borderRadius: 12,
    background: "#fff",
    color: T.ink,
  };

  const label = {
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.02em",
    marginBottom: 12,
    display: "block",
  };

  return (
    <section className="fade-up" style={{ paddingTop: 48 }}>
      <Eyebrow>{t.formEyebrow}</Eyebrow>
      <h2
        style={{
          fontFamily: serif,
          fontSize: "clamp(28px, 5vw, 38px)",
          fontWeight: 500,
          marginBottom: 8,
        }}
      >
        {t.formTitle}
      </h2>
      <p style={{ fontSize: 14, color: T.muted, marginBottom: 40 }}>
        {t.formSub}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        <div>
          <span style={label}>{t.jobLabel}</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {t.jobs.map((j, i) => (
              <button key={j} onClick={() => set("jobIdx", i)} style={chip(form.jobIdx === i)}>
                {j}
              </button>
            ))}
          </div>
          {form.jobIdx === customIdx && (
            <input
              style={{ ...inputStyle, marginTop: 14 }}
              placeholder={t.jobCustomPh}
              value={form.jobCustom}
              onChange={(e) => set("jobCustom", e.target.value)}
            />
          )}
        </div>

        <div>
          <span style={label}>
            {t.tasksLabel}{" "}
            <span style={{ fontWeight: 400, color: T.muted }}>{t.tasksHint}</span>
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {form.tasks.map((x, i) => (
              <input
                key={i}
                style={inputStyle}
                placeholder={t.taskPh[i]}
                value={x}
                onChange={(e) => setTask(i, e.target.value)}
              />
            ))}
          </div>
        </div>

        <div>
          <span style={label}>
            {t.goalLabel}{" "}
            <span style={{ fontWeight: 400, color: T.muted }}>{t.goalHint}</span>
          </span>
          <input
            style={inputStyle}
            placeholder={t.goalPh}
            value={form.goal}
            onChange={(e) => set("goal", e.target.value)}
          />
        </div>

        <div>
          <span style={label}>{t.budgetLabel}</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {t.budgets.map((b, i) => (
              <button key={b} onClick={() => set("budgetIdx", i)} style={chip(form.budgetIdx === i)}>
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={!canSubmit}
        style={{
          marginTop: 52,
          width: "100%",
          fontFamily: sans,
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: "0.08em",
          padding: "18px 0",
          background: canSubmit ? T.ink : "#DCD8CC",
          color: T.paper,
          border: "none",
          borderRadius: 14,
          cursor: canSubmit ? "pointer" : "not-allowed",
          transition: "background .2s ease",
        }}
      >
        {t.submit}
      </button>
    </section>
  );
}

/* ================= 로딩 ================= */
function Loading({ t, msg }) {
  return (
    <section
      style={{
        paddingTop: 130,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 30,
      }}
    >
      <Seal label={t.loadingSeal} size={84} />
      <div>
        <div style={{ fontFamily: serif, fontSize: 24, fontWeight: 500, marginBottom: 10 }}>
          {msg}
        </div>
        <div style={{ display: "flex", gap: 7, justifyContent: "center" }}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: T.ink,
                animation: `pulseDot 1.2s ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
      <p style={{ fontSize: 13, color: T.muted }}>{t.loadingNote}</p>
    </section>
  );
}

/* ================= 에러 ================= */
function ErrorStage({ t, onRetry, onBack }) {
  return (
    <section style={{ paddingTop: 110, textAlign: "center" }}>
      <div style={{ fontFamily: serif, fontSize: 26, marginBottom: 12 }}>
        {t.errTitle}
      </div>
      <p style={{ fontSize: 14, color: T.muted, marginBottom: 32 }}>{t.errSub}</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button
          onClick={onRetry}
          style={{
            fontSize: 14,
            fontWeight: 600,
            padding: "13px 30px",
            background: T.ink,
            color: T.paper,
            border: "none",
            borderRadius: 999,
            cursor: "pointer",
          }}
        >
          {t.errRetry}
        </button>
        <button
          onClick={onBack}
          style={{
            fontSize: 14,
            fontWeight: 600,
            padding: "13px 30px",
            background: "transparent",
            color: T.ink,
            border: `1px solid ${T.ink}`,
            borderRadius: 999,
            cursor: "pointer",
          }}
        >
          {t.errBack}
        </button>
      </div>
    </section>
  );
}

/* ================= 결과: 조직도 + 온보딩 ================= */
function Results({ t, lang, team, job, kits, loadKit, shareText, onRestart }) {
  const chief = team.members[0];
  const specialists = team.members.slice(1);

  return (
    <section style={{ paddingTop: 48 }}>
      <div
        className="fade-up"
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 20,
          marginBottom: 14,
        }}
      >
        <div>
          <Eyebrow>{t.resultEyebrow}</Eyebrow>
          <h2
            style={{
              fontFamily: serif,
              fontSize: "clamp(28px, 5vw, 40px)",
              fontWeight: 500,
              lineHeight: 1.25,
            }}
          >
            {team.teamName || t.teamFallback}
          </h2>
        </div>
        <Seal label={t.hiredSeal} size={72} delay={300} />
      </div>

      <p
        style={{
          fontSize: 15,
          lineHeight: 1.8,
          color: "#4E4B43",
          maxWidth: 560,
          marginBottom: 44,
        }}
      >
        {team.summary}
      </p>

      {/* 조직도: CEO */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          className="fade-up"
          style={{
            background: T.ink,
            color: T.paper,
            borderRadius: 16,
            padding: "18px 34px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 10.5, letterSpacing: "0.22em", opacity: 0.65, marginBottom: 4 }}>
            {t.ceoLabel}
          </div>
          <div style={{ fontFamily: serif, fontSize: 22, fontWeight: 500 }}>
            {t.you} — {job}
          </div>
        </div>
        <div style={{ width: 1, height: 34, background: T.hairline }} />
      </div>

      {/* 비서실장 (직속 1순위) */}
      <MemberCard t={t} m={chief} idx={0} chief kit={kits[chief.tool]} onOpen={() => loadKit(chief)} />
      {specialists.length === 0 && (
        <div
          style={{
            marginTop: 14,
            textAlign: "center",
            fontSize: 12.5,
            fontWeight: 600,
            letterSpacing: "0.04em",
            color: T.seal,
          }}
        >
          {t.leanBadge}
        </div>
      )}

      {/* 전문가 */}
      {specialists.length > 0 && (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              margin: "34px 0 20px",
            }}
          >
            <div style={{ flex: 1, height: 1, background: T.hairline }} />
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: T.muted,
                textTransform: "uppercase",
              }}
            >
              {t.specialistsDivider}
            </span>
            <div style={{ flex: 1, height: 1, background: T.hairline }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {specialists.map((m, i) => (
              <MemberCard
                key={m.tool + i}
                t={t}
                m={m}
                idx={i + 1}
                kit={kits[m.tool]}
                onOpen={() => loadKit(m)}
              />
            ))}
          </div>
        </>
      )}

      {/* 비교표 */}
      {team.comparison?.length > 1 && (
        <div style={{ marginTop: 64 }}>
          <Eyebrow>{t.compEyebrow}</Eyebrow>
          <div
            style={{
              border: `1px solid ${T.hairline}`,
              borderRadius: 14,
              overflow: "hidden",
              background: "#fff",
            }}
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 13.5,
                  minWidth: 480,
                }}
              >
                <thead>
                  <tr style={{ background: T.paper }}>
                    {t.compHead.map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: "13px 18px",
                          fontWeight: 700,
                          fontSize: 12,
                          letterSpacing: "0.05em",
                          color: T.muted,
                          borderBottom: `1px solid ${T.hairline}`,
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {team.comparison.map((c, i) => (
                    <tr key={c.tool + i}>
                      <td style={tdStyle(i)}>
                        <strong>{c.tool}</strong>
                      </td>
                      <td style={tdStyle(i)}>{c.price}</td>
                      <td style={tdStyle(i)}>{c.strength}</td>
                      <td style={tdStyle(i)}>{c.difficulty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 공유: 링크 + 증명서 + 발표문 */}
      <ShareSection t={t} lang={lang} team={team} job={job} shareText={shareText} />

      <div style={{ textAlign: "center", marginTop: 56 }}>
        <button
          onClick={onRestart}
          style={{
            fontSize: 13.5,
            fontWeight: 600,
            letterSpacing: "0.06em",
            padding: "13px 32px",
            background: "transparent",
            border: `1px solid ${T.ink}`,
            color: T.ink,
            borderRadius: 999,
            cursor: "pointer",
          }}
        >
          {t.restart}
        </button>
      </div>
    </section>
  );
}

const tdStyle = (i) => ({
  padding: "14px 18px",
  borderBottom: `1px solid ${T.hairline}`,
  color: "#3B3931",
  background: i % 2 ? T.paper : "#fff",
});

/* ================= 팀원 카드 ================= */
function MemberCard({ t, m, idx, chief, kit, onOpen }) {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) onOpen();
  };

  return (
    <div
      className="fade-up"
      style={{
        animationDelay: `${idx * 120}ms`,
        border: chief ? `1.5px solid ${T.ink}` : `1px solid ${T.hairline}`,
        borderRadius: 16,
        background: "#fff",
        overflow: "hidden",
        boxShadow: chief ? "0 2px 18px rgba(26,25,23,0.06)" : "none",
      }}
    >
      <div style={{ padding: chief ? "28px 28px 24px" : "24px 26px 22px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: chief ? T.paper : T.seal,
                background: chief ? T.ink : "transparent",
                border: chief ? "none" : `1px solid ${T.seal}`,
                borderRadius: 999,
                padding: "4px 12px",
                marginBottom: 10,
              }}
            >
              {m.rank || (chief ? t.chiefRank : t.specialistRank)}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", color: T.muted, marginBottom: 5 }}>
              {m.role}
            </div>
            <div
              style={{
                fontFamily: serif,
                fontSize: chief ? 32 : 26,
                fontWeight: 600,
                lineHeight: 1.15,
              }}
            >
              {m.tool}
            </div>
            <div style={{ fontSize: 12.5, color: T.muted, marginTop: 5 }}>
              {t.salary} · {m.price}
            </div>
          </div>
          <Seal label={t.hireSealSmall} size={chief ? 56 : 46} delay={500 + idx * 150} />
        </div>

        <p style={{ fontSize: 14, lineHeight: 1.75, color: "#4E4B43", marginTop: 16 }}>
          <strong style={{ fontWeight: 700 }}>{t.reasonLabel}</strong> — {m.reason}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
          {(m.tasks || []).map((x, i) => (
            <span
              key={i}
              style={{
                fontSize: 12,
                fontWeight: 500,
                padding: "6px 13px",
                borderRadius: 999,
                background: T.paper,
                border: `1px solid ${T.hairline}`,
                color: "#5A574E",
              }}
            >
              {x}
            </span>
          ))}
        </div>

        <button
          onClick={toggle}
          style={{
            marginTop: 20,
            width: "100%",
            fontFamily: sans,
            fontSize: 13.5,
            fontWeight: 600,
            letterSpacing: "0.05em",
            padding: "13px 0",
            background: open ? "transparent" : T.ink,
            color: open ? T.ink : T.paper,
            border: `1px solid ${T.ink}`,
            borderRadius: 12,
            cursor: "pointer",
            transition: "all .18s ease",
          }}
        >
          {open ? t.kitClose : t.kitOpen}
        </button>
      </div>

      {open && (
        <div
          style={{
            borderTop: `1px solid ${T.hairline}`,
            background: T.paper,
            padding: "24px 26px 28px",
          }}
        >
          {(!kit || kit === "loading") && (
            <p style={{ fontSize: 13.5, color: T.muted, textAlign: "center", padding: "14px 0" }}>
              {m.tool}
              {t.kitLoading}
            </p>
          )}
          {kit === "error" && (
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <p style={{ fontSize: 13.5, color: T.muted, marginBottom: 12 }}>{t.kitErr}</p>
              <button
                onClick={onOpen}
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  padding: "9px 22px",
                  border: `1px solid ${T.ink}`,
                  background: "transparent",
                  borderRadius: 999,
                  cursor: "pointer",
                  color: T.ink,
                }}
              >
                {t.kitRetry}
              </button>
            </div>
          )}
          {kit && kit !== "loading" && kit !== "error" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              <div>
                <Eyebrow>{t.kitPrompts}</Eyebrow>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {(kit.prompts || []).map((p, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        background: "#fff",
                        border: `1px solid ${T.hairline}`,
                        borderRadius: 12,
                        padding: "14px 16px",
                      }}
                    >
                      <p style={{ fontSize: 13.5, lineHeight: 1.7, flex: 1, color: "#3B3931" }}>{p}</p>
                      <CopyBtn text={p} small t={t} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Eyebrow>{t.kitWeek}</Eyebrow>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {(kit.firstWeek || []).map((d, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
                      <span
                        style={{
                          fontFamily: serif,
                          fontSize: 16,
                          fontWeight: 600,
                          color: T.seal,
                          minWidth: 20,
                        }}
                      >
                        {i + 1}
                      </span>
                      <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#3B3931" }}>{d}</p>
                    </div>
                  ))}
                </div>
              </div>

              {kit.tip && (
                <div style={{ borderLeft: `2.5px solid ${T.seal}`, paddingLeft: 16 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      color: T.seal,
                      marginBottom: 5,
                    }}
                  >
                    {t.kitTip}
                  </div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#3B3931" }}>{kit.tip}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


/* ================= 공유: 링크 · 설립 증명서 ================= */
function encodeTeam(team, job, lang) {
  const payload = {
    v: 1,
    l: lang,
    n: team.teamName || "",
    j: job,
    m: (team.members || []).slice(0, 3).map((m) => ({
      k: m.rank || "",
      r: m.role || "",
      t: m.tool || "",
    })),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function ShareSection({ t, lang, team, job, shareText }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    try {
      setUrl(window.location.origin + "/team?d=" + encodeTeam(team, job, lang));
    } catch {
      setUrl("");
    }
  }, [team, job, lang]);

  return (
    <div
      style={{
        marginTop: 64,
        border: `1px solid ${T.hairline}`,
        borderRadius: 16,
        padding: "28px 26px",
        background: "#fff",
      }}
    >
      <Eyebrow>{t.shareEyebrow}</Eyebrow>
      <p style={{ fontSize: 13.5, color: "#5A574E", lineHeight: 1.7, marginBottom: 16 }}>
        {t.shareHint}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
        {url && <CopyBtn text={url} t={{ copy: t.shareLinkBtn, copied: t.copied }} />}
        <button
          onClick={() => makeCertificate(team, job, lang, t)}
          style={{
            fontFamily: sans,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.06em",
            padding: "8px 18px",
            border: `1px solid ${T.seal}`,
            color: T.seal,
            background: "transparent",
            borderRadius: 999,
            cursor: "pointer",
          }}
        >
          {t.certBtn}
        </button>
      </div>
      <div style={{ borderTop: `1px solid ${T.hairline}`, paddingTop: 18 }}>
        <p
          style={{
            fontSize: 14,
            lineHeight: 1.85,
            whiteSpace: "pre-line",
            color: "#4E4B43",
            marginBottom: 14,
          }}
        >
          {shareText}
        </p>
        <CopyBtn text={shareText} t={t} small />
      </div>
    </div>
  );
}

function fitFont(x, text, base, family, maxWidth) {
  let size = base;
  x.font = `600 ${size}px ${family}`;
  while (x.measureText(text).width > maxWidth && size > 28) {
    size -= 4;
    x.font = `600 ${size}px ${family}`;
  }
  return size;
}

async function makeCertificate(team, job, lang, t) {
  try {
    await document.fonts.ready;
  } catch {}
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  const serifStack = "'Cormorant Garamond','Noto Serif KR',Georgia,serif";
  const sansStack = "'Noto Sans KR',sans-serif";
  const ink = "#1A1917";
  const muted = "#8B877C";
  const seal = "#C0362C";

  // paper + double frame
  x.fillStyle = "#FCFBF7";
  x.fillRect(0, 0, W, H);
  x.strokeStyle = ink;
  x.lineWidth = 3;
  x.strokeRect(48, 48, W - 96, H - 96);
  x.lineWidth = 1;
  x.strokeRect(66, 66, W - 132, H - 132);

  x.textAlign = "center";

  // eyebrow
  x.fillStyle = muted;
  x.font = `600 26px ${sansStack}`;
  const eyebrow = t.certTitle;
  x.fillText(eyebrow, W / 2, 190);
  const ew = x.measureText(eyebrow).width;
  x.strokeStyle = "#E6E2D6";
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(W / 2 - ew / 2 - 60, 182);
  x.lineTo(W / 2 - ew / 2 - 20, 182);
  x.moveTo(W / 2 + ew / 2 + 20, 182);
  x.lineTo(W / 2 + ew / 2 + 60, 182);
  x.stroke();

  // company name
  x.fillStyle = ink;
  const name = team.teamName || "My AI Team";
  const nameSize = fitFont(x, name, 76, serifStack, W - 260);
  x.font = `600 ${nameSize}px ${serifStack}`;
  x.fillText(name, W / 2, 300);

  // founded + CEO
  const now = new Date();
  const founded =
    lang === "ko"
      ? `${t.certFounded} ${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`
      : `${t.certFounded} ${now.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`;
  x.fillStyle = muted;
  x.font = `500 26px ${sansStack}`;
  x.fillText(founded, W / 2, 356);
  x.fillStyle = ink;
  x.font = `500 34px ${sansStack}`;
  x.fillText(`CEO — ${job}`, W / 2, 430);

  // divider
  x.strokeStyle = "#E6E2D6";
  x.beginPath();
  x.moveTo(180, 480);
  x.lineTo(W - 180, 480);
  x.stroke();

  // members
  const members = (team.members || []).slice(0, 3);
  let y = 570;
  members.forEach((m) => {
    x.fillStyle = seal;
    x.font = `700 22px ${sansStack}`;
    x.fillText((m.rank || "").toUpperCase(), W / 2, y);
    x.fillStyle = ink;
    const toolSize = fitFont(x, m.tool || "", 52, serifStack, W - 300);
    x.font = `600 ${toolSize}px ${serifStack}`;
    x.fillText(m.tool || "", W / 2, y + 58);
    x.fillStyle = muted;
    x.font = `500 24px ${sansStack}`;
    x.fillText(m.role || "", W / 2, y + 98);
    y += 180;
  });

  // stats
  x.fillStyle = ink;
  x.font = `600 26px ${sansStack}`;
  x.fillText(t.certStats(1, members.length), W / 2, y + 20);

  // seal stamp
  x.save();
  x.translate(W - 250, H - 265);
  x.rotate((-6 * Math.PI) / 180);
  x.fillStyle = "rgba(192,54,44,0.08)";
  x.fillRect(-78, -78, 156, 156);
  x.strokeStyle = seal;
  x.lineWidth = 7;
  x.strokeRect(-78, -78, 156, 156);
  x.fillStyle = seal;
  x.font = `700 44px ${sansStack}`;
  if (lang === "ko") {
    x.fillText("채용", 0, -6);
    x.fillText("확정", 0, 44);
  } else {
    x.fillText("HIRED", 0, 16);
  }
  x.restore();

  // footer
  x.fillStyle = muted;
  x.font = `600 22px ${sansStack}`;
  x.fillText("ai-hire-v2.vercel.app", W / 2, H - 120);

  const a = document.createElement("a");
  a.download = "ai-hire-certificate.png";
  a.href = c.toDataURL("image/png");
  a.click();
}
