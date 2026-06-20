"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, CheckCircle, Clock, SignIn, Star, Trophy, WifiSlash } from "@phosphor-icons/react";
import { GameIcon } from "@/components/GameIcon";
import { ApiRequestError, getChildProgress, getDefaultChildProgress, getMyProgress, getMyProgressSummary, ProgressItem, ProgressSummary } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { trafficGames, type GameIconName } from "@/lib/traffic-content";

type UiProgressItem = ProgressItem & { accent: string; icon: GameIconName };
const EXPLICIT_CHILD_ID_PARAM = "childId";

function enrichProgress(items: ProgressItem[]): UiProgressItem[] {
  return items.map((item) => { const localGame = trafficGames.find((game) => game.topicKey === item.game.topic); return { ...item, accent: localGame?.accent ?? "#0284c7", icon: localGame?.icon ?? "traffic-light" }; });
}

function ParentProgress() {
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
    const load = user.role === "GUARDIAN" || user.role === "ADMIN" ? explicitChildId ? getChildProgress(explicitChildId, token) : getDefaultChildProgress(token) : Promise.all([getMyProgress(token), getMyProgressSummary(token)]).then(([progressRes, summaryRes]) => ({ child: { id: user.id, name: user.name, email: user.email, role: user.role }, progress: progressRes.progress, summary: summaryRes.summary }));
    load.then((res) => { if (!active) return; setChildName(res.child.name); setProgress(enrichProgress(res.progress)); setSummary(res.summary); }).catch((err) => { if (!active) return; setErrorMsg(err instanceof ApiRequestError ? err.message : "Chưa tải được tiến độ của trẻ."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [explicitChildId, token, user]);

  if (!user || !token) {
    return (
      <main className="campus-shell"><section className="section-shell py-12 lg:py-16"><Link href="/parent" className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm font-extrabold text-slate-600 shadow-sm backdrop-blur-xl"><ArrowLeft size={18} weight="bold" />Về tổng quan</Link><div className="glass-panel mx-auto max-w-2xl p-8 text-center"><SignIn size={48} weight="fill" className="mx-auto text-slate-950" /><h1 className="mt-4 text-3xl font-extrabold text-slate-950">Đăng nhập để xem báo cáo tiến độ</h1><p className="mt-3 text-base font-semibold leading-relaxed text-slate-600">Báo cáo phụ huynh lấy dữ liệu thật từ API, có icon và nhãn rõ cho từng kỹ năng.</p><Link href="/login?next=/parent/progress" className="btn-primary mt-6">Đăng nhập</Link></div></section></main>
    );
  }

  const completed = summary?.completed_games ?? progress.filter((p) => p.progress.completed).length;
  const total = summary?.total_games || progress.length;

  return (
    <main className="campus-shell">
      <section className="section-shell py-12 lg:py-16">
        <Link href="/parent" className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm font-extrabold text-slate-600 shadow-sm backdrop-blur-xl transition hover:text-slate-950"><ArrowLeft size={18} weight="bold" />Về tổng quan</Link>
        <div className="mb-8 grid gap-5 lg:grid-cols-[1fr_0.55fr] lg:items-end">
          <div><div className="campus-kicker"><Trophy size={18} weight="fill" /> Tiến độ của con</div><h1 className="mt-4 text-balance text-[2.4rem] font-extrabold leading-tight text-slate-950 sm:text-[3.4rem]">{childName ?? "Con"} đã hoàn thành {completed}/{total} kỹ năng</h1><p className="mt-3 max-w-2xl text-lg font-semibold leading-relaxed text-slate-600">Bảng theo dõi từng tình huống, điểm số, sao và lượt chơi từ backend. Trạng thái có icon + chữ, không chỉ dùng màu.</p></div>
          <div className="campus-card accessible-pattern"><p className="text-sm font-extrabold uppercase tracking-[0.16em] text-slate-500">Tổng quan</p><p className="mt-2 text-4xl font-extrabold text-slate-950">{completed}/{total}</p><p className="text-sm font-semibold text-slate-600">kỹ năng hoàn thành</p></div>
        </div>
        {errorMsg && <div className="mb-5 flex items-start gap-3 rounded-[22px] border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800"><WifiSlash size={22} weight="fill" className="shrink-0" />{errorMsg}</div>}
        {loading ? <p className="campus-card text-center font-bold text-slate-500">Đang tải báo cáo...</p> : <div className="grid gap-4">{progress.map((item, index) => <motion.div key={item.game.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.35 }} className="campus-card"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-center gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-white"><GameIcon name={item.icon} size={28} /></span><div className="min-w-0"><h2 className="text-lg font-extrabold text-slate-950">{item.game.title}</h2><p className="text-sm font-semibold text-slate-500">{item.progress.attempt_count} lượt chơi{item.progress.last_played_at ? ` • lần gần nhất ${new Date(item.progress.last_played_at).toLocaleDateString("vi-VN")}` : ""}</p></div></div><div className="flex flex-wrap items-center gap-4"><div className="text-center"><p className="text-2xl font-extrabold text-slate-950">{item.progress.best_score}</p><p className="text-xs font-bold text-slate-400">điểm cao nhất</p></div><div className="flex" aria-label={`${item.progress.best_stars} sao`}>{Array.from({ length: 3 }).map((_, i) => <Star key={i} size={22} weight={i < item.progress.best_stars ? "fill" : "bold"} className={i < item.progress.best_stars ? "text-slate-950" : "text-slate-300"} />)}</div><span className="status-chip border-slate-200 bg-white text-slate-700">{item.progress.completed ? <><CheckCircle size={15} weight="fill" />Hoàn thành</> : <><Clock size={15} weight="fill" />Đang học</>}</span></div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-slate-950" style={{ width: `${Math.min(item.progress.best_score, 100)}%` }} /></div></motion.div>)}</div>}
        <div className="mt-8 campus-card text-sm font-semibold text-slate-600">Mẹo: Khi con hoàn thành một kỹ năng, hãy cùng con thực hành ngoài đời thật để ghi nhớ lâu hơn.</div>
      </section>
    </main>
  );
}

export default function ParentProgressPage() { return <Suspense fallback={<p className="py-10 text-center font-bold text-slate-500">Đang tải...</p>}><ParentProgress /></Suspense>; }
