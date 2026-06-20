"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BookOpen, Crown, LockSimple } from "@phosphor-icons/react";
import { lawTopics } from "@/lib/law-content";
import { useSubscriptionStore } from "@/lib/subscription-store";

export default function LearnPage() {
  const plan = useSubscriptionStore((s) => s.plan);
  const isPro = plan !== "free";

  return (
    <main className="campus-shell">
      <section className="section-shell py-12 lg:py-16">
        <div className="mb-8">
          <div className="campus-kicker"><BookOpen size={18} weight="fill" /> Học luật giao thông</div>
          <h1 className="mt-4 text-balance text-[2.4rem] font-extrabold leading-tight text-slate-950 sm:text-[3.4rem]">Thư viện luật theo chủ đề</h1>
          <p className="mt-3 max-w-2xl text-lg font-semibold leading-relaxed text-slate-600">Mỗi chủ đề có phần giải thích đơn giản cho bé và phần chi tiết cho phụ huynh. Icon, nhãn và số bài giúp trẻ dễ nhận biết mà không phụ thuộc màu.</p>
        </div>

        {!isPro && <div className="campus-card mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><Crown size={26} weight="fill" className="text-slate-950" /><p className="text-sm font-bold text-slate-700">Bạn đang dùng gói Miễn phí. Mở khoá toàn bộ bài học nâng cao với gói Pro.</p></div><Link href="/pricing" className="btn-primary shrink-0 px-5 py-3">Nâng cấp Pro</Link></div>}

        <div className="grid gap-4 sm:grid-cols-2">
          {lawTopics.map((topic, index) => {
            const proCount = topic.lessons.filter((l) => l.tier === "pro").length;
            return <motion.div key={topic.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.35 }}><Link href={`/learn/${topic.slug}`} className="campus-card campus-card-hover flex h-full flex-col p-6"><div className="mb-4 flex items-center justify-between"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-3xl text-white">{topic.icon}</span>{proCount > 0 && !isPro && <span className="status-chip border-slate-200 bg-white text-slate-700"><LockSimple size={13} weight="fill" />{proCount} bài Pro</span>}</div><h2 className="text-xl font-extrabold text-slate-950">{topic.title}</h2><p className="mt-2 flex-1 text-sm font-semibold leading-relaxed text-slate-600">{topic.summary}</p><div className="mt-5 flex items-center justify-between text-sm font-extrabold"><span className="inline-flex items-center gap-1.5 text-slate-500"><BookOpen size={17} weight="fill" />{topic.lessons.length} bài học</span><span className="inline-flex items-center gap-1 text-slate-950">Học ngay<ArrowRight size={16} weight="bold" /></span></div></Link></motion.div>;
          })}
        </div>
      </section>
    </main>
  );
}
