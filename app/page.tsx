// app/page.tsx
"use client";
import { useState } from "react";
import ResultView from "@/app/components/ResultView";
import ProLock from "@/app/components/ProLock";
import UpgradeBanner from "@/app/components/UpgradeBanner";

type Beat = {
  index: number;
  title: string;
  summary: string;
  word_goal: number;
};
type Character = { name: string; hook: string };
type Schedule = {
  cadence: "daily" | "3x_week" | "weekly";
  episodes: number;
  total_weeks: number;
};
type Result = {
  beats: Beat[];
  cliffhangers: string[];
  characters: Character[];
  schedule: Schedule | null;
  tags: string[];
};

export default function Home() {
  const [synopsis, setSynopsis] = useState("");
  const [genre, setGenre] = useState("로맨스");
  const [tone, setTone] = useState("밝음");
  const [cadencePreference, setCadencePreference] = useState("auto");
  const [episodesGoal, setEpisodesGoal] = useState("16");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [raw, setRaw] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setRaw("");
    try {
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          synopsis,
          genre,
          tone,
          cadencePreference,
          episodesGoal,
        }),
      });

      // 중요: 텍스트로 먼저 받고, 그 다음 JSON 파싱
      const text = await r.text();
      setRaw(text.slice(0, 1200)); // 개발자용 패널에 원문 일부 표시

      let data: unknown = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error("서버 응답이 JSON이 아님: " + (e as Error).message);
      }

      if (!r.ok) {
        const errorData = data as { error?: string };
        throw new Error(errorData.error || "생성 실패");
      }
      setResult(data as Result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="mx-auto max-w-4xl p-6 md:p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            웹소설 비트·클리프행어 생성기
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
            AI가 당신의 시놉시스를 완성된 연재 계획으로 변환합니다
          </p>
        </div>

        {/* Upgrade Banner */}
        <UpgradeBanner />

        {/* Form Card */}
        <form
          onSubmit={onSubmit}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 mb-8 border border-gray-200 dark:border-slate-700"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                시놉시스
              </label>
              <textarea
                className="w-full border-2 border-gray-200 dark:border-slate-600 rounded-xl p-4 min-h-[140px] focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="시놉시스를 3~6문장으로 적어주세요"
                value={synopsis}
                onChange={(e) => setSynopsis(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  장르
                </label>
                <select
                  className="w-full border-2 border-gray-200 dark:border-slate-600 rounded-xl p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                >
                  {["로맨스", "판타지", "현대", "스릴러", "무협", "로판"].map(
                    (g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  톤
                </label>
                <select
                  className="w-full border-2 border-gray-200 dark:border-slate-600 rounded-xl p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                >
                  {["밝음", "감성", "다크", "코믹"].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  연재 빈도 선택
                </label>
                <select
                  className="w-full border-2 border-gray-200 dark:border-slate-600 rounded-xl p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
                  value={cadencePreference}
                  onChange={(e) => setCadencePreference(e.target.value)}
                >
                  <option value="auto">자동 추천</option>
                  <option value="daily">매일</option>
                  <option value="3x_week">주 3회</option>
                  <option value="weekly">주 1회</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  총 회차 선택
                </label>
                <select
                  className="w-full border-2 border-gray-200 dark:border-slate-600 rounded-xl p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100"
                  value={episodesGoal}
                  onChange={(e) => setEpisodesGoal(e.target.value)}
                >
                  <option value="12">12회</option>
                  <option value="16">16회</option>
                  <option value="20">20회</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl px-6 py-4 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  생성 중...
                </span>
              ) : (
                "✨ 생성하기"
              )}
            </button>
            <div className="w-full flex justify-center mt-2">
              <a
                href="https://www.patreon.com/c/teaju_app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-gray-500 dark:text-white/60 hover:text-purple-500 dark:hover:text-purple-400 hover:underline transition"
              >
                ☕ 후원해주시면 개발자에게 큰 힘이 됩니다
              </a>
            </div>
          </div>
        </form>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6">
            <p className="font-medium">오류: {error}</p>
          </div>
        )}

        {result && (
          <>
            <ResultView result={result} />
            {/* Pro Actions */}
            <div className="flex gap-3 justify-center mt-6 flex-wrap">
              <ProLock label="자동 저장" />
              <ProLock label="다음 비트를 씬으로 확장" />
            </div>
            {/* Download Button */}
            <div className="text-center mt-6">
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(result, null, 2)], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "novel_plan.json";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-800 hover:to-black text-white font-semibold rounded-xl px-8 py-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                JSON 다운로드
              </button>
            </div>
          </>
        )}

        {raw && (
          <details className="mt-4 border rounded p-3 bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
            <summary className="cursor-pointer font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100">
              🔧 개발자 패널(서버 원문)
            </summary>
            <pre className="text-xs whitespace-pre-wrap mt-2 text-gray-600 dark:text-gray-400 overflow-auto max-h-96">
              {raw}
            </pre>
          </details>
        )}
      </div>
    </main>
  );
}
