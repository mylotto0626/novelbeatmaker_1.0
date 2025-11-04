import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import {
  getClientIP,
  getEmailFromCookie,
  isPro,
  checkQuota,
  bumpUsage,
  autoSave,
} from "@/app/lib/plan";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type Cadence = "daily" | "3x_week" | "weekly";

interface GenerateRequest {
  synopsis: string;
  genre: string;
  tone: string;
  cadencePreference?: "auto" | "daily" | "3x_week" | "weekly";
  episodesGoal?: number;
}

interface Beat {
  index: number;
  title: string;
  summary: string;
  word_goal: number;
}

interface Character {
  name: string;
  hook: string;
}

interface Schedule {
  cadence: Cadence;
  episodes: number;
  total_weeks: number;
}

interface GenerateResponse {
  beats: Beat[];
  cliffhangers: [string, string, string];
  characters: Character[];
  schedule: Schedule;
  tags: string[];
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function toNumber(v: unknown, def = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
}

function toCadence(v: unknown): Cadence {
  const s = typeof v === "string" ? v : "";
  return s === "daily" || s === "3x_week" || s === "weekly" ? s : "weekly";
}

function sanitizeResponse(anyData: unknown): GenerateResponse {
  const data =
    typeof anyData === "object" && anyData
      ? (anyData as Record<string, unknown>)
      : {};

  const beatsIn = Array.isArray(data.beats) ? data.beats : [];
  const beats: Beat[] = beatsIn
    .map((b) => {
      const bb =
        typeof b === "object" && b ? (b as Record<string, unknown>) : {};
      const index = toNumber(bb.index, NaN);
      const title = isNonEmptyString(bb.title) ? bb.title.trim() : "";
      const summary = isNonEmptyString(bb.summary) ? bb.summary.trim() : "";
      const word_goal = toNumber(bb.word_goal, NaN);
      if (
        !Number.isFinite(index) ||
        !title ||
        !summary ||
        !Number.isFinite(word_goal)
      )
        return null;
      return { index, title, summary, word_goal };
    })
    .filter(Boolean) as Beat[];

  const cliffIn = Array.isArray(data.cliffhangers) ? data.cliffhangers : [];
  const cliff = cliffIn
    .map((c) => (isNonEmptyString(c) ? c.trim() : ""))
    .filter(Boolean)
    .slice(0, 3);

  while (cliff.length < 3) cliff.push("");
  const cliffhangers = [cliff[0], cliff[1], cliff[2]] as [
    string,
    string,
    string
  ];

  const charsIn = Array.isArray(data.characters) ? data.characters : [];
  const characters: Character[] = charsIn
    .map((c) => {
      const cc =
        typeof c === "object" && c ? (c as Record<string, unknown>) : {};
      const name = isNonEmptyString(cc.name) ? cc.name.trim() : "";
      const hook = isNonEmptyString(cc.hook) ? cc.hook.trim() : "";
      if (!name || !hook) return null;
      return { name, hook };
    })
    .filter(Boolean) as Character[];

  const sch =
    typeof data.schedule === "object" && data.schedule
      ? (data.schedule as Record<string, unknown>)
      : {};
  const schedule: Schedule = {
    cadence: toCadence(sch.cadence),
    episodes: toNumber(sch.episodes, 0),
    total_weeks: toNumber(sch.total_weeks, 0),
  };

  const tagsIn = Array.isArray(data.tags) ? data.tags : [];
  const tags = tagsIn
    .map((t) => (isNonEmptyString(t) ? t.trim() : ""))
    .filter(Boolean);

  return { beats, cliffhangers, characters, schedule, tags };
}

function buildPrompts(p: GenerateRequest) {
  const seed = Math.floor(Math.random() * 1e9).toString(36);

  const system = `너는 한국 웹소설 연재 설계를 돕는 보조작가다.
오직 JSON만 출력해. 코드블록/주석/설명 금지.
스키마:
{
  "beats": [{"index":1,"title":"...","summary":"...","word_goal":1200}, ... 12~20개],
  "cliffhangers": ["...","...","..."],
  "characters": [{"name":"...","hook":"..."}],
  "schedule": {"cadence":"daily"|"3x_week"|"weekly","episodes":정수,"total_weeks":정수},
  "tags": ["키워드1","키워드2","..."]
}
규칙:
- 한국어만 사용.
- beats 각 word_goal은 1200~1800.
- schedule은 아래 원칙으로 설정:
  * 사용자가 cadencePreference를 지정하면 그대로 사용.
  * "auto"일 경우, 장르/톤/목표회차 기준으로 자동 추천.
    - 로맨스/단편형은 daily 피하고 3x_week 또는 weekly 선호.
    - 장편/서사중심은 3x_week 또는 daily.
  * episodes는 사용자가 입력했으면 그 값, 없으면 beats 길이에 따라 12~20.
  * total_weeks 계산:
    - daily: ceil(episodes / 7)
    - 3x_week: ceil(episodes / 3)
    - weekly: episodes
- 동일 입력이라도 seed=${seed} 값에 따라 일정이 달라짐.`;

  const pref = p.cadencePreference ?? "auto";
  const epGoal = p.episodesGoal ? `${p.episodesGoal}` : "(자동)";

  const user = `시놉시스: ${p.synopsis}
장르: ${p.genre}
톤: ${p.tone}
연재 빈도 지정: ${pref}
목표 회차: ${epGoal}

위 스키마 JSON만 출력하라.`;

  return { system, user };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<GenerateRequest>;

    if (!isNonEmptyString(body.synopsis))
      return NextResponse.json({ error: "synopsis는 필수" }, { status: 400 });

    if (!isNonEmptyString(body.genre))
      return NextResponse.json({ error: "genre는 필수" }, { status: 400 });

    if (!isNonEmptyString(body.tone))
      return NextResponse.json({ error: "tone은 필수" }, { status: 400 });

    if (!process.env.OPENAI_API_KEY)
      return NextResponse.json(
        { error: "OPENAI_API_KEY 미설정" },
        { status: 500 }
      );

    const episodesGoal = toNumber(body.episodesGoal, 16);
    const cadencePreference = body.cadencePreference || "auto";

    const payload: GenerateRequest = {
      synopsis: body.synopsis.trim(),
      genre: body.genre.trim(),
      tone: body.tone.trim(),
      cadencePreference,
      episodesGoal,
    };

    console.log("[/api/generate] body:", payload);

    // 플랜 체크 및 할당량 확인
    const email = await getEmailFromCookie();
    const ip = await getClientIP();
    const pro = await isPro(email);

    if (!pro) {
      const { remaining, limit } = await checkQuota({ email, ip });
      if (remaining <= 0) {
        return NextResponse.json(
          {
            error: `무료 ${limit}회 초과. Pro 업그레이드가 필요합니다.`,
          },
          { status: 402 }
        );
      }
    }

    // 모델 및 토큰 제한 선택
    const model = pro ? "gpt-5o" : "gpt-4o-mini";
    const MAX_OUTPUT_TOKENS = pro ? 3000 : 1500;

    const { system, user } = buildPrompts(payload);

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.8,
      response_format: { type: "json_object" },
    });

    const content = completion.choices?.[0]?.message?.content ?? "";

    console.log(
      "[/api/generate] finish_reason:",
      completion.choices?.[0]?.finish_reason
    );
    console.log("[/api/generate] content head:", content.slice(0, 200));

    let parsed: unknown = {};

    try {
      parsed = JSON.parse(content);
    } catch {
      // 2) 실패 시 Responses API로 엄격 변환(1회)
      const resp2 = await openai.responses.create({
        model,
        input: [
          {
            role: "system",
            content: "오직 유효한 JSON만 출력해. 코드블록/설명/주석 금지.",
          },
          {
            role: "user",
            content: content + "\n\n위 내용을 유효한 JSON 객체로만 재출력.",
          },
        ],
        max_output_tokens: MAX_OUTPUT_TOKENS,
        temperature: 0.2,
      });

      // ResponseOutputItem에서 텍스트 추출
      const extractText = (output: typeof resp2.output): string => {
        if (!output || output.length === 0) return "";
        const item = output[0];
        if (item && "message" in item && item.message) {
          const msg = item.message as {
            content?: string | Array<{ type?: string; text?: string }>;
          };
          if (msg.content) {
            if (Array.isArray(msg.content)) {
              const textPart = msg.content.find((c) => c.type === "text");
              return textPart?.text ?? "";
            }
            if (typeof msg.content === "string") return msg.content;
          }
        }
        return "";
      };

      const text2 = extractText(resp2.output);

      console.log("[/api/generate] resp2 head:", text2.slice(0, 200));

      parsed = JSON.parse(text2);
    }

    const cleaned = sanitizeResponse(parsed);

    // 사용자 입력에 따라 스케줄 조정
    let finalCadence: Cadence;
    if (cadencePreference === "auto") {
      // AI가 반환한 값을 사용하되, daily이고 회차가 16 이하면 3x_week로 변경
      const aiCadence = cleaned.schedule?.cadence || "weekly";
      if (aiCadence === "daily") {
        const ep = cleaned.schedule.episodes || cleaned.beats?.length || 16;
        if (ep <= 16) {
          finalCadence = "3x_week";
        } else {
          finalCadence = aiCadence;
        }
      } else {
        finalCadence = aiCadence;
      }
    } else {
      finalCadence = toCadence(cadencePreference);
    }

    // 회차 목표에 맞게 조정
    const finalEpisodes = episodesGoal;

    // 스케줄 업데이트
    cleaned.schedule.cadence = finalCadence;
    cleaned.schedule.episodes = finalEpisodes;

    // total_weeks 계산
    const ep = cleaned.schedule.episodes;
    const cad = cleaned.schedule.cadence;
    cleaned.schedule.total_weeks =
      cad === "daily"
        ? Math.ceil(ep / 7)
        : cad === "3x_week"
        ? Math.ceil(ep / 3)
        : ep;

    // beats 개수가 목표와 다르면 조정 (간단한 처리)
    if (cleaned.beats.length !== finalEpisodes) {
      if (cleaned.beats.length > finalEpisodes) {
        cleaned.beats = cleaned.beats.slice(0, finalEpisodes);
      } else {
        // 부족하면 마지막 beat를 복사하여 채움
        while (cleaned.beats.length < finalEpisodes) {
          const lastBeat = cleaned.beats[cleaned.beats.length - 1];
          if (lastBeat) {
            cleaned.beats.push({
              ...lastBeat,
              index: cleaned.beats.length + 1,
            });
          } else {
            break;
          }
        }
      }
    }

    // 사용량 기록 또는 자동 저장
    if (!pro) {
      await bumpUsage({ email, ip });
    } else {
      // Pro 자동 저장
      const title = cleaned.beats?.[0]?.title || "새 작품";
      await autoSave({
        email: email!,
        genre: payload.genre,
        tone: payload.tone,
        title,
        result: cleaned,
      });
    }

    return NextResponse.json(cleaned, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    console.error("[/api/generate] ERROR:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
