"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ChartBar,
  CheckCircle,
  GameController,
  MapTrifold,
  ShieldCheck,
  Star,
} from "@phosphor-icons/react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { GameIcon } from "@/components/GameIcon";
import { progressItems, trafficGames } from "@/lib/traffic-content";

const headlineStats = [
  { label: "Mini game", value: "5", icon: GameController, note: "nhiệm vụ" },
  { label: "Bài học", value: "5", icon: ShieldCheck, note: "kỹ năng" },
  { label: "Huy hiệu", value: "8+", icon: Star, note: "thành tích" },
];

export default function KidsHomePage() {
  return (
    <main className="campus-shell">
      <section className="section-shell relative grid min-h-[calc(100vh-76px)] gap-10 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <div className="campus-kicker">
            <ShieldCheck size={18} weight="fill" />
            Khuôn viên học tập của bé
          </div>
          <h1 className="mt-6 text-balance font-baloo text-[3rem] font-extrabold leading-[0.96] text-blue-900 sm:text-[4.7rem] lg:text-[5.4rem]">
            Hôm nay con sẽ đi học thật an toàn.
          </h1>
          <p className="mt-6 max-w-2xl text-xl font-bold leading-relaxed text-slate-600">
            Chọn điểm trên bản đồ, xem tình huống cùng Bé An, rồi chơi thử thách để nhận sao. Mọi tín hiệu đều có icon và chữ để trẻ mù màu vẫn học tốt.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/games" className="btn-primary">
              <MapTrifold size={22} weight="fill" />
              Vào bản đồ nhiệm vụ
              <ArrowRight size={22} weight="bold" />
            </Link>
            <Link href="/advisor" className="btn-secondary">
              Hỏi AI tư vấn
            </Link>
          </div>

          <div className="mt-10 grid max-w-2xl grid-cols-3 gap-3">
            {headlineStats.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="campus-card p-4 text-center border-blue-100">
                  <Icon size={27} weight="fill" className="mx-auto text-blue-600" />
                  <p className="mt-3 text-3xl font-extrabold text-blue-900">{item.value}</p>
                  <p className="text-sm font-extrabold text-slate-600">{item.label}</p>
                  <p className="text-xs font-bold text-slate-400">{item.note}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, rotateY: -8 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative [perspective:1200px]"
        >
          <div className="glass-panel overflow-hidden p-3 border-blue-200">
            <div className="relative aspect-[16/11] overflow-hidden rounded-[24px]">
              <Image src="/assets/city-game-map.png" alt="Bản đồ thành phố mini game an toàn giao thông" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 via-blue-900/5 to-white/10" />
              <div className="absolute left-5 top-5 rounded-3xl border border-blue-200 bg-white/90 p-4 shadow-xl backdrop-blur-xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-500">Campus map</p>
                <p className="font-extrabold text-blue-900">5 điểm an toàn</p>
              </div>
              <div className="absolute bottom-5 left-5 right-5 grid gap-2 sm:grid-cols-3">
                {trafficGames.slice(0, 3).map((game) => (
                  <div key={game.slug} className="rounded-2xl border border-blue-100 bg-white/95 p-3 shadow-lg backdrop-blur-xl">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600"><GameIcon name={game.icon} size={20} /></span>
                      <span className="text-xs font-extrabold text-slate-800">{game.shortTitle}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="section-shell py-12 lg:py-20">
        <AnimatedSection className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="campus-kicker"><GameController size={18} weight="fill" /> 5 mini game</div>
            <h2 className="mt-4 text-balance text-[2.2rem] font-extrabold leading-tight text-blue-900 sm:text-[3rem]">
              Chơi ngắn, có nhãn rõ, phản hồi ngay.
            </h2>
          </div>
          <Link href="/progress" className="btn-secondary">
            <ChartBar size={22} weight="bold" />
            Xem sổ tiến độ
          </Link>
        </AnimatedSection>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {trafficGames.map((game, index) => (
            <AnimatedSection key={game.slug} delay={index * 0.05}>
              <Link href={`/games/${game.slug}`} className="campus-card campus-card-hover block h-full p-5 border-blue-100">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 shadow-md">
                    <GameIcon name={game.icon} size={30} />
                  </span>
                  <span className="status-chip border-blue-200 bg-blue-50/60 text-blue-700">{game.difficulty}</span>
                </div>
                <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-slate-400">{game.topic}</p>
                <h3 className="mt-2 text-xl font-extrabold text-blue-900">{game.title}</h3>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-slate-600">{game.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                  <Star size={18} weight="fill" className="text-amber-500" /> {game.badge}
                </span>
              </Link>
            </AnimatedSection>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-r from-blue-700 to-sky-650 py-12 text-white lg:py-20">
        <div className="section-shell grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
          <AnimatedSection>
            <div className="campus-kicker border-white/20 bg-white/10 text-white"><ChartBar size={18} weight="fill" /> Sổ tiến độ</div>
            <h2 className="mt-4 text-balance text-[2.2rem] font-extrabold leading-tight text-white sm:text-[3rem]">Phụ huynh nhìn thấy kỹ năng, không chỉ nhìn điểm số.</h2>
            <p className="mt-4 text-lg font-semibold leading-relaxed text-blue-100">Mỗi game có điểm, sao, huy hiệu và bài học rút ra. Trạng thái dùng icon + chữ để dễ nhận biết với mọi trẻ.</p>
          </AnimatedSection>
          <div className="grid gap-3">
            {progressItems.slice(0, 4).map((item) => (
              <div key={item.game.slug} className="rounded-[22px] border border-white/10 bg-white/10 p-4 backdrop-blur-xl">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-600"><GameIcon name={item.game.icon} size={24} /></span>
                    <div className="min-w-0"><p className="truncate font-extrabold">{item.game.title}</p><p className="text-sm font-bold text-sky-100">{item.score} điểm • {item.stars} sao</p></div>
                  </div>
                  <CheckCircle size={22} weight="fill" className="text-emerald-300" />
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white" style={{ width: `${item.score}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
