"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  ChartLineUp,
  Crown,
  GameController,
  Lightbulb,
  Medal,
  ShieldCheck,
  ShoppingBag,
  SignIn,
  Star,
  Trophy,
  WifiSlash,
} from "@phosphor-icons/react";
import {
  AdminGame,
  AdminStats,
  ApiBadge,
  ApiRequestError,
  getAdminBadges,
  getAdminGames,
  getAdminStats,
  getMyProgress,
  getMyProgressSummary,
  ProgressItem,
  ProgressSummary,
} from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useSubscriptionStore } from "@/lib/subscription-store";
import { getPlan } from "@/lib/store-content";

const parentTips = [
  "Cùng con đi bộ và chỉ ra biển báo thật trên đường để con ghi nhớ.",
  "Khen ngợi khi con quan sát trước khi sang đường, dù chỉ là thói quen nhỏ.",
  "Luôn làm gương: đội mũ bảo hiểm và dừng đèn đỏ khi chở con.",
];

const emptySummary: ProgressSummary = {
  total_games: 0,
  completed_games: 0,
  total_stars: 0,
  average_best_score: 0,
  total_attempts: 0,
  latest_played_at: null,
  badges: [],
};

export default function ParentDashboardPage() {
  const { user, token } = useAuthStore();
  const plan = useSubscriptionStore((s) => s.plan);
  const currentPlan = getPlan(plan);
  const [summary, setSummary] = useState<ProgressSummary>(emptySummary);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [adminGames, setAdminGames] = useState<AdminGame[]>([]);
  const [adminBadges, setAdminBadges] = useState<Array<ApiBadge & { criteria: string; created_at: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [adminErrorMsg, setAdminErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setSummary(emptySummary);
      setProgress([]);
      return;
    }

    let active = true;
    setLoading(true);
    setErrorMsg(null);

    Promise.all([getMyProgressSummary(token), getMyProgress(token)])
      .then(([summaryRes, progressRes]) => {
        if (!active) return;
        setSummary(summaryRes.summary);
        setProgress(progressRes.progress);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof ApiRequestError
            ? err.message
            : "Chưa tải được dữ liệu tiến độ.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!token || user?.role !== "ADMIN") return;

    let active = true;
    setAdminLoading(true);
    setAdminErrorMsg(null);

    Promise.all([getAdminStats(token), getAdminGames(token), getAdminBadges(token)])
      .then(([statsRes, gamesRes, badgesRes]) => {
        if (!active) return;
        setAdminStats(statsRes.stats);
        setAdminGames(gamesRes.games);
        setAdminBadges(badgesRes.badges);
      })
      .catch((err) => {
        if (!active) return;
        setAdminErrorMsg(
          err instanceof ApiRequestError
            ? err.message
            : "Chưa tải được dữ liệu quản trị.",
        );
      })
      .finally(() => {
        if (active) setAdminLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, user?.role]);

  const stats = useMemo(
    () => [
      {
        label: "Kỹ năng hoàn thành",
        value: `${summary.completed_games}/${summary.total_games || progress.length}`,
        icon: Trophy,
        accent: "#16a34a",
      },
      { label: "Tổng sao đạt được", value: `${summary.total_stars}`, icon: Star, accent: "#f59e0b" },
      { label: "Điểm trung bình", value: `${summary.average_best_score}`, icon: ChartLineUp, accent: "#0284c7" },
    ],
    [progress.length, summary],
  );

  const quickLinks = [
    { href: "/parent/progress", label: "Tiến độ của con", desc: "Xem chi tiết từng kỹ năng", icon: ChartLineUp, accent: "#0284c7" },
    { href: "/learn", label: "Học luật giao thông", desc: "Tra cứu chi tiết theo chủ đề", icon: BookOpen, accent: "#16a34a" },
    { href: "/pricing", label: "Gói Pro & Premium", desc: "Mở khoá nội dung nâng cao", icon: Crown, accent: "#f59e0b" },
    { href: "/store", label: "Cửa hàng sách", desc: "Sách giáo dục giao thông", icon: ShoppingBag, accent: "#7c3aed" },
  ];

  return (
    <main className="campus-shell">
      <section className="section-shell py-12 lg:py-16">
        <div className="overflow-hidden rounded-[28px] border border-white/15 bg-slate-950 text-white shadow-2xl shadow-slate-950/25">
          <div className="grid gap-6 p-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center lg:p-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-sky-300">
                Khu vực phụ huynh
              </p>
              <h1 className="mt-3 font-baloo text-[2.2rem] font-extrabold leading-tight sm:text-[2.8rem]">
                Đồng hành cùng con học an toàn giao thông
              </h1>
              <p className="mt-3 max-w-xl text-base font-semibold leading-relaxed text-slate-300">
                Theo dõi tiến độ, tra cứu luật và lựa chọn nội dung phù hợp cho
                con. Bạn đang dùng gói{" "}
                <span className="font-extrabold text-amber-300">
                  {currentPlan?.name}
                </span>
                .
              </p>
              {!user || !token ? (
                <div className="mt-6 rounded-card border border-white/15 bg-white/10 p-4 text-sm font-semibold text-slate-100">
                  <SignIn size={22} weight="duotone" className="mb-2 text-sky-200" />
                  Đăng nhập để xem thống kê tiến độ thật từ backend.
                </div>
              ) : null}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={user && token ? "/parent/progress" : "/login?next=/parent"} className="btn-primary">
                  {user && token ? "Xem tiến độ của con" : "Đăng nhập"}
                  <ArrowRight size={20} weight="bold" />
                </Link>
                <Link
                  href="/learn"
                  className="inline-flex min-h-button items-center gap-2 rounded-button border border-white/30 bg-white/10 px-7 py-4 font-extrabold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <BookOpen size={20} weight="bold" />
                  Học luật
                </Link>
              </div>
            </motion.div>

            <div className="relative mx-auto hidden aspect-square w-full max-w-xs overflow-hidden rounded-card lg:block">
              <Image
                src="/assets/parent-learn.png"
                alt="Phụ huynh và con cùng học luật giao thông"
                fill
                sizes="320px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {errorMsg ? (
        <section className="section-shell pb-4">
          <div className="flex items-start gap-3 rounded-card border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            <WifiSlash size={22} weight="duotone" className="shrink-0" />
            {errorMsg}
          </div>
        </section>
      ) : null}

      <section className="section-shell pb-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card flex items-center gap-4">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-card text-white"
                  style={{ backgroundColor: s.accent }}
                >
                  <Icon size={28} weight="fill" />
                </span>
                <div>
                  <p className="text-3xl font-extrabold text-slate-950">
                    {loading ? "..." : s.value}
                  </p>
                  <p className="text-sm font-bold text-slate-500">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {user?.role === "ADMIN" ? (
        <section className="section-shell page-band pt-6">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-green">
                Admin dashboard
              </p>
              <h2 className="mt-2 text-h2 font-extrabold text-slate-950">
                Quản trị nội dung và thống kê hệ thống
              </h2>
            </div>
            <span className="rounded-full bg-slate-900 px-4 py-2 text-sm font-extrabold text-white">
              {adminLoading ? "Đang tải..." : `${adminGames.length} game`}
            </span>
          </div>

          {adminErrorMsg ? (
            <div className="mb-5 flex items-start gap-3 rounded-card border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
              <WifiSlash size={22} weight="duotone" className="shrink-0" />
              {adminErrorMsg}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Người chơi", value: adminStats?.total_players ?? 0, icon: Trophy, accent: "#16a34a" },
              { label: "Phiên chơi", value: adminStats?.total_sessions ?? 0, icon: GameController, accent: "#0284c7" },
              { label: "Game active", value: adminStats?.active_games ?? 0, icon: ShieldCheck, accent: "#7c3aed" },
              { label: "Huy hiệu", value: adminBadges.length, icon: Medal, accent: "#f59e0b" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="surface-card p-5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-card text-white" style={{ backgroundColor: item.accent }}>
                    <Icon size={26} weight="fill" />
                  </span>
                  <p className="mt-4 text-3xl font-extrabold text-slate-950">{adminLoading ? "..." : item.value}</p>
                  <p className="text-sm font-bold text-slate-500">{item.label}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
            <div className="surface-card p-5">
              <h3 className="mb-4 text-xl font-extrabold text-slate-950">Mini games</h3>
              <div className="space-y-3">
                {adminGames.map((game) => {
                  const gameStats = adminStats?.per_game.find((item) => item.id === game.id);
                  return (
                    <div key={game.id} className="rounded-card border border-slate-200 bg-white p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-extrabold text-slate-950">{game.title}</p>
                          <p className="text-sm font-semibold text-slate-500">
                            {game.topic} • {game.lessons?.length ?? 0} bài học • {game.traffic_signs?.length ?? 0} biển báo
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs font-extrabold">
                          <span className={game.is_active ? "rounded-full bg-green-100 px-3 py-1 text-green-700" : "rounded-full bg-slate-100 px-3 py-1 text-slate-500"}>
                            {game.is_active ? "Đang bật" : "Đã ẩn"}
                          </span>
                          <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-700">
                            {gameStats?.completed_sessions ?? 0} lượt hoàn thành
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="surface-card p-5">
              <h3 className="mb-4 text-xl font-extrabold text-slate-950">Huy hiệu</h3>
              <div className="space-y-3">
                {adminBadges.slice(0, 6).map((badge) => (
                  <div key={badge.id} className="rounded-card border border-slate-200 bg-slate-50 p-4">
                    <p className="font-extrabold text-slate-950">{badge.name}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-600">{badge.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section-shell page-band">
        <h2 className="mb-6 text-h2 font-extrabold text-slate-950">
          Truy cập nhanh
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {quickLinks.map((l) => {
            const Icon = l.icon;
            return (
              <Link key={l.href} href={l.href} className="game-card flex items-center gap-4 p-5">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card text-white"
                  style={{ backgroundColor: l.accent }}
                >
                  <Icon size={26} weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-slate-950">{l.label}</p>
                  <p className="text-sm font-semibold text-slate-500">
                    {l.desc}
                  </p>
                </div>
                <ArrowRight size={20} weight="bold" className="text-slate-400" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-shell pb-16">
        <div className="rounded-[24px] border border-amber-200 bg-amber-50 p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2 text-amber-700">
            <Lightbulb size={24} weight="fill" />
            <h2 className="text-h3 font-extrabold">Mẹo đồng hành cùng con</h2>
          </div>
          <ul className="space-y-3">
            {parentTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-3 text-base font-semibold text-slate-700">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
