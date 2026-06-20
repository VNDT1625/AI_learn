"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, GameController, Medal, ShieldCheck, Sparkle } from "@phosphor-icons/react";
import { GameIcon } from "@/components/GameIcon";
import { GameRunner } from "@/components/GameRunner";
import { CharacterLessonMode } from "@/components/CharacterLessonMode";
import { getGameBySlug, getStoryScene } from "@/lib/traffic-content";

type GameDetailPageProps = { params: { slug: string } };

export default function GameDetailPage({ params }: GameDetailPageProps) {
  const game = getGameBySlug(params.slug);
  const storyScene = game ? getStoryScene(game.topicKey) : undefined;
  const [mode, setMode] = useState<"story" | "classic">("story");

  if (!game) {
    return (
      <main className="campus-shell">
        <section className="section-shell page-band">
          <div className="glass-panel p-8">
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-slate-500">Không tìm thấy game</p>
            <h1 className="mt-3 text-h1 font-extrabold text-slate-950">Màn chơi này chưa có trong bản demo.</h1>
            <Link href="/games" className="btn-primary mt-6">Quay lại bản đồ</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="campus-shell">
      <section className="section-shell py-10 lg:py-14">
        <Link href="/games" className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm font-extrabold text-slate-600 shadow-sm backdrop-blur-xl transition hover:text-slate-950">
          <ArrowLeft size={18} weight="bold" />
          Quay lại bản đồ
        </Link>

        <div className="glass-panel mb-6 overflow-hidden p-5 lg:p-7">
          <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <div>
              <div className="mb-5 flex items-center gap-4">
                <span className="flex h-18 w-18 items-center justify-center rounded-[24px] bg-slate-950 p-4 text-white shadow-xl">
                  <GameIcon name={game.icon} size={38} />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">Mission briefing</p>
                  <p className="font-extrabold text-slate-700">{game.topic}</p>
                </div>
              </div>
              <h1 className="text-balance text-[2.5rem] font-extrabold leading-tight text-slate-950 sm:text-[4rem]">{game.title}</h1>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur-xl">
              <div className="flex items-start gap-3">
                <ShieldCheck size={30} weight="fill" className="mt-1 shrink-0 text-slate-950" />
                <div>
                  <p className="font-extrabold text-slate-950">Bài học chính</p>
                  <p className="mt-2 text-base font-semibold leading-relaxed text-slate-600">{game.lesson}</p>
                  <p className="mt-3 rounded-2xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600">Tín hiệu học tập luôn có biểu tượng + chữ, không chỉ dựa vào màu.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {storyScene && (
          <div className="mb-6 glass-panel p-3">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">Lộ trình nhiệm vụ</p>
                <p className="mt-1 text-sm font-bold text-slate-600">Học tình huống trước, sau đó chơi nhận sao và lưu tiến độ.</p>
              </div>
              <span className="status-chip border-slate-200 bg-white text-slate-700">2 bước rõ ràng</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" id="btn-story-mode" onClick={() => setMode("story")} className={`flex items-center gap-3 rounded-[22px] border px-4 py-3 text-left text-sm font-extrabold transition-all ${mode === "story" ? "border-slate-950 bg-slate-950 text-white shadow-xl" : "border-slate-200 bg-white/80 text-slate-650 hover:bg-white"}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Sparkle size={21} weight="fill" /></span>
                <span><span className="block">Bước 1: Xem tình huống</span><span className={`text-xs ${mode === "story" ? "text-white/80" : "text-slate-500"}`}>Học cùng Bé An ✨</span></span>
              </button>
              <button type="button" id="btn-classic-mode" onClick={() => setMode("classic")} className={`flex items-center gap-3 rounded-[22px] border px-4 py-3 text-left text-sm font-extrabold transition-all ${mode === "classic" ? "border-slate-950 bg-slate-950 text-white shadow-xl" : "border-slate-200 bg-white/80 text-slate-650 hover:bg-white"}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15"><GameController size={21} weight="fill" /></span>
                <span><span className="block">Bước 2: Chơi nhận sao</span><span className={`text-xs ${mode === "classic" ? "text-white/80" : "text-slate-500"}`}>Đăng nhập để lưu điểm</span></span>
              </button>
            </div>
          </div>
        )}

        {mode === "story" && storyScene ? <CharacterLessonMode scene={storyScene} /> : <GameRunner game={game} />}

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <div className="campus-card"><div className="flex items-start gap-3"><BookOpen size={28} weight="fill" className="mt-1 shrink-0 text-slate-950" /><div><p className="font-extrabold text-slate-950">Mục tiêu chơi</p><p className="mt-2 text-base font-semibold leading-relaxed text-slate-600">{game.objective}</p></div></div></div>
          <div className="campus-card"><div className="flex items-start gap-3"><Medal size={28} weight="fill" className="mt-1 shrink-0 text-slate-950" /><div><p className="font-extrabold text-slate-950">Huy hiệu đạt được</p><p className="mt-2 text-base font-semibold leading-relaxed text-slate-600">{game.badge} — mở khi bạn hoàn thành màn chơi với thao tác đúng.</p></div></div></div>
        </div>
      </section>
    </main>
  );
}
