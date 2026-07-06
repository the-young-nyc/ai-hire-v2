import { ImageResponse } from "next/og";

export const runtime = "edge";

const PAPER = "#FCFBF7";
const INK = "#1A1917";
const MUTED = "#8B877C";
const HAIR = "#E6E2D6";
const SEAL = "#C0362C";

function decode(d) {
  try {
    let s = String(d || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const team = JSON.parse(new TextDecoder().decode(bytes));
    if (!team || !Array.isArray(team.m) || !team.m.length) return null;
    team.m = team.m.slice(0, 3);
    return team;
  } catch {
    return null;
  }
}

// Load a Korean-capable font subset for exactly the glyphs we render,
// so Korean team names don't break in the preview image.
async function loadFont(text) {
  try {
    const css = await (
      await fetch(
        "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700&text=" +
          encodeURIComponent(text),
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 6.1; rv:10.0) Gecko/20100101 Firefox/10.0",
          },
        }
      )
    ).text();
    const m = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/);
    if (!m) return null;
    return await (await fetch(m[1])).arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const team = decode(searchParams.get("d"));
  const ko = team?.l === "ko";

  const title = team?.n || "AI-Hire";
  const ceoLine = team
    ? `CEO — ${team.j}`
    : ko
    ? "당신의 AI 팀을 꾸리세요"
    : "Hire your AI team";
  const sealText = ko ? "채용 확정" : "HIRED";
  const members = team?.m || [];
  const statLine = team
    ? ko
      ? `구성원 ${members.length + 1}명 — 사람 1 · AI ${members.length}`
      : `${members.length + 1} members — 1 human · ${members.length} AI`
    : "";

  const glyphs = [
    "OFFICIAL TEAM ROSTER",
    title,
    ceoLine,
    sealText,
    statLine,
    "ai-hire-v2.vercel.app",
    ...members.flatMap((m) => [m.k || "", m.t || "", m.r || ""]),
  ].join("");
  const font = await loadFont(glyphs);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: PAPER,
          padding: 52,
          fontFamily: font ? "NotoKR" : "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            border: `3px solid ${INK}`,
            padding: 44,
          }}
        >
          {/* Left: identity */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1.4,
              paddingRight: 40,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  fontSize: 20,
                  letterSpacing: 6,
                  color: MUTED,
                  marginBottom: 18,
                }}
              >
                OFFICIAL TEAM ROSTER
              </div>
              <div
                style={{
                  fontSize: title.length > 14 ? 52 : 66,
                  color: INK,
                  lineHeight: 1.15,
                  marginBottom: 20,
                }}
              >
                {title}
              </div>
              <div style={{ fontSize: 28, color: INK }}>{ceoLine}</div>
              {statLine ? (
                <div style={{ fontSize: 22, color: MUTED, marginTop: 14 }}>
                  {statLine}
                </div>
              ) : null}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ fontSize: 22, color: MUTED }}>
                ai-hire-v2.vercel.app
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 120,
                  height: 120,
                  border: `6px solid ${SEAL}`,
                  borderRadius: 10,
                  color: SEAL,
                  fontSize: ko ? 30 : 26,
                  transform: "rotate(-6deg)",
                  background: "rgba(192,54,44,0.08)",
                  textAlign: "center",
                }}
              >
                {sealText}
              </div>
            </div>
          </div>

          {/* Right: members */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              borderLeft: `1px solid ${HAIR}`,
              paddingLeft: 40,
              gap: 22,
            }}
          >
            {members.length ? (
              members.map((m, i) => (
                <div
                  key={i}
                  style={{ display: "flex", flexDirection: "column" }}
                >
                  <div
                    style={{
                      fontSize: 17,
                      letterSpacing: 3,
                      color: SEAL,
                      marginBottom: 4,
                    }}
                  >
                    {(m.k || "").toUpperCase()}
                  </div>
                  <div style={{ fontSize: 36, color: INK }}>{m.t}</div>
                  <div style={{ fontSize: 19, color: MUTED }}>{m.r}</div>
                </div>
              ))
            ) : (
              <div style={{ fontSize: 30, color: INK }}>
                {ko ? "1분 만에 첫 채용" : "Your first hire takes a minute"}
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: font
        ? [{ name: "NotoKR", data: font, weight: 700, style: "normal" }]
        : [],
    }
  );
}
