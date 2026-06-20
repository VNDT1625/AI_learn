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
      <main className="bg-slate-50">
        <section className="section-shell page-band">
          <div className="surface-card mx-auto max-w-2xl p-8 text-center">
            <SignIn size={44} weight="duotone" className="mx-auto text-primary-green" />
            <h1 className="mt-4 text-3xl font-extrabold text-slate-950">
              Đăng nhập để xem tiến độ thật
            </h1>
            <p className="mt-3 text-base font-semibold leading-relaxed text-slate-600">
              Trang này đã được nối với API tiến độ. Hãy đăng nhập để xem điểm,
              sao, lượt chơi và huy hiệu được lưu trong cơ sở dữ liệu.
            </p>
            <Link href="/login?next=/progress" className="btn-primary mt-6">
              Đăng nhập
            </Link>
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
