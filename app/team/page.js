import Link from "next/link";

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

function decode(d) {
  try {
    let s = String(d || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const team = JSON.parse(Buffer.from(s, "base64").toString("utf8"));
    if (!team || !Array.isArray(team.m) || !team.m.length) return null;
    team.m = team.m.slice(0, 3);
    return team;
  } catch {
    return null;
  }
}

export async function generateMetadata({ searchParams }) {
  const d = searchParams?.d || "";
  const team = decode(d);
  const ko = team?.l === "ko";
  const title = team?.n ? `${team.n} — AI-Hire` : "AI-Hire — Hire Your AI Team";
  const description = team
    ? ko
      ? `${team.j} CEO가 이끄는 ${team.m.length + 1}인 팀 (사람 1 · AI ${team.m.length})`
      : `A team of ${team.m.length + 1}, led by a ${team.j} CEO (1 human · ${team.m.length} AI)`
    : "Post a job opening for your work and hire your AI team.";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        { url: `/api/og?d=${encodeURIComponent(d)}`, width: 1200, height: 630 },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function TeamPage({ searchParams }) {
  const team = decode(searchParams?.d);
  const ko = team?.l === "ko";

  if (!team) {
    return (
      <Shell>
        <div style={{ textAlign: "center", paddingTop: 90 }}>
          <h1 style={{ fontFamily: serif, fontSize: 34, fontWeight: 500, color: T.ink }}>
            This team link seems broken.
          </h1>
          <Cta label="Build your own AI team" />
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div style={{ textAlign: "center", paddingTop: 56 }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.22em",
            color: T.muted,
            marginBottom: 12,
          }}
        >
          {ko ? "OFFICIAL TEAM ROSTER — 팀 로스터" : "OFFICIAL TEAM ROSTER"}
        </div>
        <h1
          style={{
            fontFamily: serif,
            fontSize: "clamp(34px, 7vw, 54px)",
            fontWeight: 600,
            color: T.ink,
            lineHeight: 1.2,
            margin: 0,
          }}
        >
          {team.n || (ko ? "나의 AI 팀" : "My AI Team")}
        </h1>

        {/* CEO */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 36 }}>
          <div
            style={{
              background: T.ink,
              color: T.paper,
              borderRadius: 16,
              padding: "16px 32px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: "0.22em", opacity: 0.65, marginBottom: 4 }}>
              CHIEF EXECUTIVE OFFICER
            </div>
            <div style={{ fontFamily: serif, fontSize: 21, fontWeight: 500 }}>
              {ko ? "CEO" : "CEO"} — {team.j}
            </div>
          </div>
          <div style={{ width: 1, height: 30, background: T.hairline }} />
        </div>

        {/* Members */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 560, margin: "0 auto" }}>
          {team.m.map((m, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 14,
                border: `1px solid ${i === 0 ? T.ink : T.hairline}`,
                borderRadius: 14,
                background: "#fff",
                padding: "18px 22px",
                textAlign: "left",
              }}
            >
              <div>
                <div
                  style={{
                    display: "inline-block",
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    color: i === 0 ? T.paper : T.seal,
                    background: i === 0 ? T.ink : "transparent",
                    border: i === 0 ? "none" : `1px solid ${T.seal}`,
                    borderRadius: 999,
                    padding: "3px 10px",
                    marginBottom: 8,
                  }}
                >
                  {m.k}
                </div>
                <div style={{ fontFamily: serif, fontSize: 25, fontWeight: 600, color: T.ink }}>
                  {m.t}
                </div>
                <div style={{ fontFamily: sans, fontSize: 12.5, color: T.muted, marginTop: 2 }}>
                  {m.r}
                </div>
              </div>
              <div
                style={{
                  width: 46,
                  height: 46,
                  border: `2.5px solid ${T.seal}`,
                  borderRadius: 8,
                  background: T.sealSoft,
                  color: T.seal,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: sans,
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: "0.08em",
                  transform: "rotate(-6deg)",
                  flexShrink: 0,
                  whiteSpace: "pre-line",
                  textAlign: "center",
                  lineHeight: 1.25,
                }}
              >
                {ko ? "채용\n확정" : "HIRED"}
              </div>
            </div>
          ))}
        </div>

        <p style={{ fontFamily: sans, fontSize: 13.5, color: "#5A574E", marginTop: 30 }}>
          {ko
            ? `구성원 ${team.m.length + 1}명 — 사람 1 · AI ${team.m.length}`
            : `${team.m.length + 1} members — 1 human · ${team.m.length} AI`}
        </p>

        <Cta label={ko ? "나도 내 AI 팀 만들기 →" : "Build your own AI team →"} />
      </div>
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: T.paper, fontFamily: sans }}>
      <header style={{ maxWidth: 760, margin: "0 auto", padding: "26px 24px 0" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            paddingBottom: 16,
          }}
        >
          <Link
            href="/"
            style={{
              fontFamily: serif,
              fontSize: 21,
              fontWeight: 600,
              letterSpacing: "0.04em",
              color: T.ink,
              textDecoration: "none",
            }}
          >
            AI-HIRE
          </Link>
          <span style={{ fontSize: 10.5, letterSpacing: "0.2em", color: T.muted, fontWeight: 500 }}>
            HIRE YOUR AI TEAM
          </span>
        </div>
        <div style={{ height: 1, background: T.hairline }} />
      </header>
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px 90px" }}>{children}</main>
    </div>
  );
}

function Cta({ label }) {
  return (
    <div style={{ marginTop: 40 }}>
      <Link
        href="/"
        style={{
          display: "inline-block",
          fontFamily: sans,
          fontSize: 14.5,
          fontWeight: 600,
          letterSpacing: "0.08em",
          padding: "15px 40px",
          background: T.ink,
          color: T.paper,
          borderRadius: 999,
          textDecoration: "none",
        }}
      >
        {label}
      </Link>
    </div>
  );
}
