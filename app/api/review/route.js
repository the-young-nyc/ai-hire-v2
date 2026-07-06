// Server-side review endpoint.
// - The Anthropic API key stays here (env var), never in the browser.
// - Model: Claude Haiku 4.5 (lowest-cost current-generation model).
// - Prompt caching: the static rules block is marked cacheable, so if it
//   exceeds the model's minimum cacheable size it is billed at 10% on hits.
// - Rate limit: best-effort in-memory limit per IP per day. For strict
//   limits across all serverless instances, add Vercel KV / Upstash later.

const MODEL = "claude-haiku-4-5-20251001";
const DAILY_LIMIT = 20; // calls per IP per day (1 full session uses ~4)

const hits = new Map(); // ip -> { day, count }

function rateLimited(ip) {
  const day = new Date().toISOString().slice(0, 10);
  const rec = hits.get(ip);
  if (!rec || rec.day !== day) {
    hits.set(ip, { day, count: 1 });
    return false;
  }
  rec.count += 1;
  return rec.count > DAILY_LIMIT;
}

/* ---------- prompt builders (static rules separated for caching) ---------- */

function teamRules(lang) {
  if (lang === "en") {
    return `You are a headhunter who staffs teams of AI tools. Someone posted a job opening — review it and recommend their AI team.

Team-building principles (must follow):
1. Team size is 1-3. members[0] must have rank "Chief of Staff": one general-purpose AI assistant (ChatGPT, Claude, Gemini, etc.) best suited to this user's work and budget. It anchors the team and covers the most tasks.
2. Add rank "Specialist" members ONLY when a task is something a general assistant structurally cannot do, or where a dedicated tool is clearly superior (e.g. video editing, automatic meeting recording and notes, cross-app workflow automation, voice generation, professional design). When unsure, do not add one.
3. If one general assistant covers everything, honestly return only the Chief of Staff — and make its reason and tasks deeper and more specific instead.
4. Recommend only mainstream AI services that actually exist as of 2026. Respect the budget. Tie every explanation to the user's actual tasks.
5. Write ALL text in concise English. Never use Korean.
6. Output ONLY the JSON below. No markdown, no preamble, no greetings.

{"teamName":"a witty team name","summary":"2 sentences on why this exact team fits this user (if solo, explain why one hire is enough)","members":[{"rank":"Chief of Staff or Specialist","role":"job title, e.g. Head of Research","tool":"service name","price":"free, or short price summary","reason":"1 sentence tied directly to the user's tasks","tasks":["task 1","task 2"]}],"comparison":[{"tool":"service name","price":"price","strength":"key strength in under 5 words","difficulty":"Easy|Medium|Steep"}]}

comparison must include only the hired tools.`;
  }
  return `당신은 AI 도구 전문 헤드헌터입니다. 채용공고를 낸 사람에게 AI 서비스로 구성된 팀을 추천하세요.

조직 구성 원칙 (반드시 준수):
1. 팀은 1~3명. members[0]은 반드시 rank가 "비서실장"인 범용 AI 어시스턴트 1명 (ChatGPT, Claude, Gemini 등 중 이 사용자의 업무·예산에 가장 맞는 하나). 팀의 중심이며 가장 많은 업무를 담당.
2. rank "전문가"는 범용 AI가 구조적으로 못 하거나 전문 도구가 압도적으로 나은 업무가 있을 때만 추가 (예: 영상 편집, 회의 자동 녹음·정리, 앱 간 워크플로 자동화, 음성 생성, 전문 디자인 등). 확신이 없으면 추가하지 말 것.
3. 범용 AI 하나로 모든 업무가 충분하면 정직하게 members를 비서실장 1명만 구성하고, 대신 reason과 tasks를 더 깊고 구체적으로.
4. 2026년 현재 실제 존재하는 대중적인 AI 서비스만. 예산 조건 준수. 사용자의 업무에 구체적으로 연결해 설명.
5. 모든 텍스트는 간결한 한국어로 작성.
6. 아래 JSON만 출력. 마크다운, 설명, 인사말 절대 금지.

{"teamName":"위트 있는 팀 이름","summary":"이 팀 구성이 왜 이 사용자에게 최적인지 2문장 (1인 팀이면 왜 그것으로 충분한지 설명)","members":[{"rank":"비서실장 또는 전문가","role":"직함 (예: 리서치 총괄)","tool":"서비스명","price":"무료 또는 가격 요약","reason":"채용 사유 1문장 — 사용자 업무와 직접 연결","tasks":["담당 업무 1","담당 업무 2"]}],"comparison":[{"tool":"서비스명","price":"가격","strength":"핵심 강점 5단어 이내","difficulty":"쉬움|보통|도전"}]}

comparison은 채용된 팀원의 도구만 포함.`;
}

function teamPosting(f, lang) {
  if (lang === "en") {
    return `[Job posting]
- Role: ${f.job}
- Most time-consuming tasks: ${(f.tasks || []).filter(Boolean).join(", ")}
- Goal: ${f.goal || "Higher productivity"}
- Budget: ${f.budget}`;
  }
  return `[채용공고]
- 직무: ${f.job}
- 시간을 가장 많이 뺏는 업무: ${(f.tasks || []).filter(Boolean).join(", ")}
- 이루고 싶은 것: ${f.goal || "생산성 향상"}
- 예산: ${f.budget}`;
}

function kitPrompt(f, m, lang) {
  if (lang === "en") {
    return `User — role: ${f.job}, key tasks: ${(f.tasks || [])
      .filter(Boolean)
      .join(", ")}, goal: ${f.goal || "Higher productivity"}.
They just hired "${m.tool}" as their "${m.role}" (${m.rank}).
Create an onboarding kit they can put to work immediately.

Rules: Write EVERYTHING in English, never Korean. Output ONLY the JSON below, no markdown. The prompts must reflect this user's actual work context and be specific enough to copy and use as-is.

{"prompts":["ready-to-use prompt 1 (1-3 sentences)","ready-to-use prompt 2","ready-to-use prompt 3"],"firstWeek":["Day 1-2: what to do","Day 3-4: what to do","Day 5-7: what to do"],"tip":"one-sentence pro tip for using this tool like a power user"}`;
  }
  return `사용자 정보 — 직무: ${f.job}, 주요 업무: ${(f.tasks || [])
    .filter(Boolean)
    .join(", ")}, 목표: ${f.goal || "생산성 향상"}.
이 사용자가 방금 "${m.tool}"을(를) "${m.role}" (${m.rank}) 역할로 고용했습니다.
바로 실무에 투입할 수 있는 온보딩 킷을 만드세요.

규칙: 모든 텍스트는 한국어로. 아래 JSON만 출력. 마크다운 금지. 프롬프트는 이 사용자의 실제 업무 맥락을 반영해 복사 즉시 쓸 수 있게 구체적으로.

{"prompts":["실전 프롬프트 1 (1-3문장)","실전 프롬프트 2","실전 프롬프트 3"],"firstWeek":["Day 1-2: 할 일","Day 3-4: 할 일","Day 5-7: 할 일"],"tip":"이 도구를 고수처럼 쓰는 꿀팁 1문장"}`;
}

/* ---------- Anthropic call ---------- */

async function callClaude(blocks, maxTokens) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      messages: [{ role: "user", content: blocks }],
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`anthropic ${res.status}: ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  const clean = text.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no-json");
  return JSON.parse(clean.slice(start, end + 1));
}

/* ---------- handler ---------- */

export async function POST(req) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Server is missing ANTHROPIC_API_KEY" },
      { status: 500 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const lang = body.lang === "en" ? "en" : "ko";
  const f = {
    job: String(body.job || "").slice(0, 120),
    tasks: (Array.isArray(body.tasks) ? body.tasks : [])
      .slice(0, 3)
      .map((t) => String(t).slice(0, 160)),
    goal: String(body.goal || "").slice(0, 160),
    budget: String(body.budget || "").slice(0, 60),
  };

  try {
    if (body.type === "team") {
      const result = await callClaude(
        [
          {
            type: "text",
            text: teamRules(lang),
            cache_control: { type: "ephemeral" },
          },
          { type: "text", text: teamPosting(f, lang) },
        ],
        1200
      );
      return Response.json(result);
    }
    if (body.type === "kit" && body.member) {
      const m = {
        tool: String(body.member.tool || "").slice(0, 80),
        role: String(body.member.role || "").slice(0, 80),
        rank: String(body.member.rank || "").slice(0, 40),
      };
      const result = await callClaude(
        [{ type: "text", text: kitPrompt(f, m, lang) }],
        800
      );
      return Response.json(result);
    }
    return Response.json({ error: "bad_request" }, { status: 400 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "generation_failed" }, { status: 502 });
  }
}
