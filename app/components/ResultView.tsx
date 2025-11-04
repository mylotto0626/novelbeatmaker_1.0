type Beat = {
  index: number;
  title: string;
  summary: string;
  word_goal: number;
};

type Character = {
  name: string;
  hook: string;
};

type Schedule = {
  cadence: "daily" | "3x_week" | "weekly";
  episodes: number;
  total_weeks: number;
} | null;

type ResultViewProps = {
  result: {
    beats: Beat[];
    cliffhangers: string[];
    characters: Character[];
    schedule: Schedule;
    tags: string[];
  };
};

export default function ResultView({ result }: ResultViewProps) {
  return (
    <section className="space-y-6 animate-in fade-in duration-500">
      {/* 스토리 비트 */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
          <span className="text-purple-600 dark:text-purple-400">📖</span>
          스토리 비트
        </h2>
        <div className="grid gap-4">
          {result.beats?.map((b) => (
            <div
              key={b.index}
              className="border-l-4 border-purple-500 bg-gradient-to-r from-purple-50 to-transparent dark:from-purple-900/20 dark:to-transparent rounded-r-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-lg">
                  {b.index}. {b.title}
                </h3>
                <span className="text-xs font-medium bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full whitespace-nowrap">
                  {b.word_goal}자
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {b.summary}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 클리프행어 */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
          <span className="text-red-500 dark:text-red-400">⚡</span>
          클리프행어
        </h2>
        <ol className="space-y-3">
          {result.cliffhangers?.map((c, i) => (
            <li
              key={i}
              className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border-l-4 border-red-500"
            >
              <span className="font-bold text-red-600 dark:text-red-400 text-lg">
                {i + 1}.
              </span>
              <span className="text-gray-700 dark:text-gray-300 font-medium">
                {c}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* 캐릭터 */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
          <span className="text-blue-500 dark:text-blue-400">🧑‍🎨</span>
          캐릭터
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {result.characters?.map((c, i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800"
            >
              <h3 className="font-bold text-blue-700 dark:text-blue-300 text-lg mb-1">
                {c.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                {c.hook}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 연재 일정 */}
      {result.schedule && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200 dark:border-slate-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <span className="text-green-500 dark:text-green-400">📅</span>
            연재 일정
          </h2>
          <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-4">
            <div className="flex items-center justify-between text-sm md:text-base">
              <span className="text-gray-600 dark:text-gray-400">빈도:</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {result.schedule.cadence === "daily"
                  ? "매일"
                  : result.schedule.cadence === "3x_week"
                  ? "주 3회"
                  : "주 1회"}
              </span>
            </div>
            <div className="flex items-center justify-between mt-2 text-sm md:text-base">
              <span className="text-gray-600 dark:text-gray-400">회차:</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {result.schedule.episodes}회
              </span>
            </div>
            <div className="flex items-center justify-between mt-2 text-sm md:text-base">
              <span className="text-gray-600 dark:text-gray-400">기간:</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {result.schedule.total_weeks}주
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 태그 */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200 dark:border-slate-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
          <span className="text-orange-500 dark:text-orange-400">🏷️</span>
          태그
        </h2>
        <div className="flex flex-wrap gap-2">
          {result.tags?.map((t, i) => (
            <span
              key={i}
              className="bg-gradient-to-r from-orange-100 to-pink-100 dark:from-orange-900/40 dark:to-pink-900/40 text-orange-700 dark:text-orange-300 px-3 py-1.5 rounded-full text-sm font-medium border border-orange-200 dark:border-orange-800"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

