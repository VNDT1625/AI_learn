"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  BookOpen,
  CheckCircle,
  GameController,
  Medal,
  ShieldStar,
  SignIn,
  Star,
  Trophy,
  WifiSlash,
} from "@phosphor-icons/react";
import { GameIcon } from "@/components/GameIcon";
import {
  ApiRequestError,
  getMyProgress,
  getMyProgressSummary,
  ProgressItem,
  ProgressSummary,
} from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { trafficGames, type GameIconName } from "@/lib/traffic-content";

type UiProgressItem = ProgressItem & {
  accent: string;
  icon: GameIconName;
  lesson: string;
};

const fallbackSummary: ProgressSummary = {
  total_games: 0,
  completed_games: 0,
  total_stars: 0,
  average_best_score: 0,
  total_attempts: 0,
  latest_played_at: null,
  badges: [],
};

function enrichProgress(items: ProgressItem[]): UiProgressItem[] {
  return items.map((item) => {
    const localGame = trafficGames.find((game) => game.topicKey === item.game.topic);
    return {
      ...item,
      accent: localGame?.accent ?? "#0284c7",
      icon: localGame?.icon ?? "traffic-light",
      lesson: localGame?.lesson ?? item.game.description,
    };
  });
}

export default function ProgressPage() {
  const { user, token } = useAuthStore();
  const [progress, setProgress] = useState<UiProgressItem[]>([]);
  const [summary, setSummary] = useState<ProgressSummary>(fallbackSummary);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setProgress([]);
      setSummary(fallbackSummary);
      return;
    }

    let active = true;
    setLoading(true);
    setErrorMsg(null);

    Promise.all([getMyProgress(token), getMyProgressSummary(token)])
      .then(([progressRes, summaryRes]) => {
        if (!active) return;
        setProgress(enrichProgress(progressRes.progress));
        setSummary(summaryRes.summary);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof ApiRequestError
            ? err.message
            : "Chưa tải được tiến độ học tập.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const unlockedLessons = useMemo(
    () => progress.filter((item) => item.progress.completed || item.progress.best_score > 0),
    [progress],
  );

  if (!user || !token) {
    return (
      <main className="overflow-hidden bg-slate-50">
        <section className="section-shell page-band">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-500 via-sky-500 to-amber-400 p-1 shadow-2xl">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
            <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
            <div className="relative rounded-[24px] bg-white/92 p-7 text-center backdrop-blur sm:p-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] bg-primary-green text-white shadow-xl shadow-green-600/20">
                <ShieldStar size={42} weight="fill" />
              </div>
              <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.18em] text-primary-green">
                Sổ tiến độ của bé
              </p>
              <h1 className="mx-auto mt-3 max-w-2xl text-balance font-baloo text-[2.4rem] font-extrabold leading-tight text-slate-950 sm:text-[3.4rem]">
                Lưu lại điểm, sao và huy hiệu sau mỗi trò chơi.
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base font-semibold leading-relaxed text-slate-600">
                Bé vẫn có thể học thử ngay. Khi đăng nhập, hệ thống sẽ ghi lại
                kết quả chơi để phụ huynh theo dõi tiến bộ từng kỹ năng an toàn giao thông.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                  <Star size={28} weight="fill" className="mx-auto text-primary-yellow" />
                  <p className="mt-2 text-sm font-extrabold text-slate-700">Sao đạt được</p>
                </div>
                <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                  <Trophy size={28} weight="fill" className="mx-auto text-sky-600" />
                  <p className="mt-2 text-sm font-extrabold text-slate-700">Điểm cao nhất</p>
                </div>
                <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                  <Medal size={28} weight="fill" className="mx-auto text-amber-500" />
                  <p className="mt-2 text-sm font-extrabold text-slate-700">Huy hiệu mới</p>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/login?next=/progress" className="btn-primary">
                  <SignIn size={22} weight="bold" />
                  Đăng nhập để lưu tiến độ
                </Link>
                <Link href="/games" className="btn-secondary">
                  <GameController size={22} weight="bold" />
                  Chơi thử trước
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="bg-slate-50">
      <section className="section-shell page-band">
        <div className="mb-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-green">
              Tiến độ học tập
            </p>
            <h1 className="mt-3 text-balance text-[2.6rem] font-extrabold leading-tight text-slate-950 sm:text-[4rem]">
              Theo dõi điểm, sao và bài học đã mở.
            </h1>
            <p className="mt-3 text-base font-semibold text-slate-600">
              Xin chào {user.name}! Dữ liệu bên dưới được lấy trực tiếp từ API tiến độ.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              label="Đã hoàn thành"
              value={`${summary.completed_games}/${summary.total_games || progress.length}`}
              icon={CheckCircle}
              color="text-primary-green"
            />
            <StatCard
              label="Tổng sao"
              value={`${summary.total_stars}`}
              icon={Star}
              color="text-primary-yellow"
            />
            <StatCard
              label="Điểm TB"
              value={`${summary.average_best_score}`}
              icon={Trophy}
              color="text-sky-600"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="mb-5 flex items-start gap-3 rounded-card border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <WifiSlash size={22} weight="duotone" className="shrink-0" />
            {errorMsg}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="surface-card p-5">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-slate-500">
                  Bảng tiến độ
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-950">
                  Kỹ năng theo mini game
                </h2>
              </div>
              <ShieldStar size={34} weight="duotone" className="text-sky-600" />
            </div>

            {loading ? (
              <p className="rounded-card bg-slate-50 p-5 text-center font-bold text-slate-500">
                Đang tải tiến độ...
              </p>
            ) : (
              <div className="space-y-4">
                {progress.map((item, index) => (
                  <motion.div
                    key={item.game.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.06 }}
                    className="rounded-card border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card text-white"
                          style={{ backgroundColor: item.accent }}
                        >
                          <GameIcon name={item.icon} size={26} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-extrabold text-slate-950">
                            {item.game.title}
                          </p>
                          <p className="text-sm font-semibold text-slate-500">
                            {item.progress.attempt_count} lượt chơi • điểm cao nhất {item.progress.best_score}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex text-primary-yellow">
                          {Array.from({ length: 3 }).map((_, starIndex) => (
                            <Star
                              key={starIndex}
                              size={20}
                              weight={starIndex < item.progress.best_stars ? "fill" : "bold"}
                              className={
                                starIndex < item.progress.best_stars
                                  ? "text-primary-yellow"
                                  : "text-slate-300"
                              }
                            />
                          ))}
                        </div>
                        <span className="min-w-[72px] rounded-full bg-slate-100 px-3 py-2 text-center text-sm font-extrabold text-slate-700">
                          {item.progress.best_score}đ
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(item.progress.best_score, 100)}%` }}
                        transition={{ duration: 0.6, delay: 0.2 + index * 0.04 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-5">
            <div className="surface-card p-5">
              <div className="flex items-center gap-3">
                <Medal size={32} weight="duotone" className="text-primary-yellow" />
                <div>
                  <p className="font-extrabold text-slate-950">Huy hiệu nổi bật</p>
                  <p className="text-sm font-semibold text-slate-500">
                    {summary.badges.length} huy hiệu đã nhận
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-3">
                {summary.badges.length > 0 ? (
                  summary.badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="rounded-card border border-slate-200 bg-slate-50 p-4"
                    >
                      <p className="font-extrabold text-slate-950">{badge.name}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-600">
                        {badge.description}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-card bg-slate-50 p-4 text-sm font-semibold text-slate-500">
                    Chưa có huy hiệu. Hãy hoàn thành một mini game để mở huy hiệu đầu tiên nhé!
                  </p>
                )}
              </div>
            </div>

            <div className="surface-card p-5">
              <div className="flex items-center gap-3">
                <BookOpen size={32} weight="duotone" className="text-sky-600" />
                <div>
                  <p className="font-extrabold text-slate-950">Bài học đã mở</p>
                  <p className="text-sm font-semibold text-slate-500">
                    Nội dung ngắn để ôn cùng trẻ
                  </p>
                </div>
              </div>
              <ul className="mt-5 space-y-3">
                {(unlockedLessons.length > 0 ? unlockedLessons : progress).map((item) => (
                  <li
                    key={item.game.id}
                    className="flex gap-3 text-sm font-semibold leading-relaxed text-slate-600"
                  >
                    <CheckCircle
                      size={19}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-primary-green"
                    />
                    {item.lesson}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

type StatCardProps = {
  label: string;
  value: string;
  icon: typeof CheckCircle;
  color: string;
};

function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  return (
    <div className="surface-card p-4">
      <Icon size={28} weight="duotone" className={color} />
      <p className="mt-3 text-3xl font-extrabold text-slate-950">{value}</p>
      <p className="text-sm font-bold text-slate-500">{label}</p>
    </div>
  );
}
