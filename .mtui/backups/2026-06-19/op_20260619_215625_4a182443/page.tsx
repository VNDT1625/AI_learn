"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, CheckCircle, Clock, SignIn, Star, WifiSlash } from "@phosphor-icons/react";
import { GameIcon } from "@/components/GameIcon";
import {
  ApiRequestError,
  getChildProgress,
  getDefaultChildProgress,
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
};

const EXPLICIT_CHILD_ID_PARAM = "childId";

function enrichProgress(items: ProgressItem[]): UiProgressItem[] {
  return items.map((item) => {
    const localGame = trafficGames.find((game) => game.topicKey === item.game.topic);
    return {
      ...item,
      accent: localGame?.accent ?? "#0284c7",
      icon: localGame?.icon ?? "traffic-light",
    };
  });
}

export default function ParentProgressPage() {
  const { user, token } = useAuthStore();
  const searchParams = useSearchParams();
  const explicitChildId = searchParams.get(EXPLICIT_CHILD_ID_PARAM);
  const [progress, setProgress] = useState<UiProgressItem[]>([]);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [childName, setChildName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !user) return;

    let active = true;
    setLoading(true);
    setErrorMsg(null);

    const load = user.role === "GUARDIAN" || user.role === "ADMIN"
      ? getChildProgress(DEMO_CHILD_ID, token)
          .catch(async () => {
            // Seed cũ chưa có quan hệ phụ huynh-con, nên fallback sang tiến độ của tài khoản hiện tại.
            const [progressRes, summaryRes] = await Promise.all([
              getMyProgress(token),
              getMyProgressSummary(token),
            ]);
            return {
              child: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
              },
              progress: progressRes.progress,
              summary: summaryRes.summary,
            };
          })
      : Promise.all([getMyProgress(token), getMyProgressSummary(token)]).then(
          ([progressRes, summaryRes]) => ({
            child: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
            },
            progress: progressRes.progress,
            summary: summaryRes.summary,
          }),
        );

    load
      .then((res) => {
        if (!active) return;
        setChildName(res.child.name);
        setProgress(enrichProgress(res.progress));
        setSummary(res.summary);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof ApiRequestError
            ? err.message
            : "Chưa tải được tiến độ của trẻ.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user]);

  if (!user || !token) {
    return (
      <main className="bg-slate-50">
        <section className="section-shell page-band">
          <Link
            href="/parent"
            className="mb-6 inline-flex items-center gap-2 text-sm font-extrabold text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={18} weight="bold" />
            Về tổng quan
          </Link>

          <div className="surface-card mx-auto max-w-2xl p-8 text-center">
            <SignIn size={44} weight="duotone" className="mx-auto text-primary-green" />
            <h1 className="mt-4 text-3xl font-extrabold text-slate-950">
              Đăng nhập để xem báo cáo tiến độ
            </h1>
            <p className="mt-3 text-base font-semibold leading-relaxed text-slate-600">
              Báo cáo phụ huynh hiện lấy dữ liệu từ API thay vì dữ liệu mẫu tĩnh.
            </p>
            <Link href="/login?next=/parent/progress" className="btn-primary mt-6">
              Đăng nhập
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const completed = summary?.completed_games ?? progress.filter((p) => p.progress.completed).length;
  const total = summary?.total_games || progress.length;

  return (
    <main className="bg-slate-50">
      <section className="section-shell page-band">
        <Link
          href="/parent"
          className="mb-6 inline-flex items-center gap-2 text-sm font-extrabold text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={18} weight="bold" />
          Về tổng quan
        </Link>

        <div className="mb-8">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-green">
            Tiến độ của con
          </p>
          <h1 className="mt-3 text-balance text-[2.2rem] font-extrabold leading-tight text-slate-950 sm:text-[3rem]">
            {childName ?? "Con"} đã hoàn thành {completed}/{total} kỹ năng
          </h1>
          <p className="mt-3 max-w-2xl text-lg font-semibold leading-relaxed text-slate-600">
            Bảng theo dõi chi tiết từng tình huống giao thông, kèm điểm số, số
            sao và số lượt chơi được lấy từ backend.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 flex items-start gap-3 rounded-card border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <WifiSlash size={22} weight="duotone" className="shrink-0" />
            {errorMsg}
          </div>
        )}

        {loading ? (
          <p className="card text-center font-bold text-slate-500">Đang tải báo cáo...</p>
        ) : (
          <div className="grid gap-4">
            {progress.map((item, index) => (
              <motion.div
                key={item.game.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06, duration: 0.35 }}
                className="card"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-card text-white"
                      style={{ backgroundColor: item.accent }}
                    >
                      <GameIcon name={item.icon} size={28} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-lg font-extrabold text-slate-950">
                        {item.game.title}
                      </h2>
                      <p className="text-sm font-semibold text-slate-500">
                        {item.progress.attempt_count} lượt chơi
                        {item.progress.last_played_at
                          ? ` • lần gần nhất ${new Date(item.progress.last_played_at).toLocaleDateString("vi-VN")}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="text-center">
                      <p className="text-2xl font-extrabold text-slate-950">
                        {item.progress.best_score}
                      </p>
                      <p className="text-xs font-bold text-slate-400">điểm cao nhất</p>
                    </div>
                    <div className="flex">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Star
                          key={i}
                          size={22}
                          weight="fill"
                          className={i < item.progress.best_stars ? "text-primary-yellow" : "text-slate-200"}
                        />
                      ))}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${
                        item.progress.completed
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {item.progress.completed ? (
                        <>
                          <CheckCircle size={15} weight="fill" />
                          Hoàn thành
                        </>
                      ) : (
                        <>
                          <Clock size={15} weight="fill" />
                          Đang học
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(item.progress.best_score, 100)}%`, backgroundColor: item.accent }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-card border border-sky-200 bg-sky-50 p-5 text-sm font-semibold text-slate-600">
          Mẹo: Khi con hoàn thành một kỹ năng, hãy cùng con thực hành ngoài đời
          thật để ghi nhớ lâu hơn.
        </div>
      </section>
    </main>
  );
}
