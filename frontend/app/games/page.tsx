"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, MapPin, Star, TrafficSign } from "@phosphor-icons/react";
import { GameIcon } from "@/components/GameIcon";
import { trafficGames } from "@/lib/traffic-content";

export default function GamesPage() {
  return (
    <main className="campus-shell">
      <section className="section-shell py-12 lg:py-16">
        <div className="mb-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <div className="campus-kicker"><MapPin size={18} weight="fill" /> Bản đồ mini game</div>
            <h1 className="mt-4 text-balance text-[2.7rem] font-extrabold leading-tight text-blue-900 sm:text-[4rem]">
              Chọn một trạm an toàn trong khu phố học tập.
            </h1>
          </div>
          <p className="max-w-2xl text-lg font-semibold leading-relaxed text-slate-600 lg:justify-self-end">
            Mỗi hotspot là một nhiệm vụ có icon, nhãn chữ và hình dạng riêng — phù hợp cho trẻ mù màu, không yêu cầu phân biệt đỏ/xanh để hiểu bài.
          </p>
        </div>

        <div className="glass-panel overflow-hidden p-3 border-blue-200">
          <div className="relative aspect-[16/9] min-h-[430px] overflow-hidden rounded-[24px]">
            <Image src="/assets/city-game-map.png" alt="Bản đồ thành phố mini game an toàn giao thông" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 via-transparent to-white/20" />
            <div className="absolute left-4 top-4 rounded-3xl border border-blue-200 bg-white/90 p-4 shadow-xl backdrop-blur-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-500">Mission map</p>
              <p className="font-extrabold text-blue-900">5 kỹ năng an toàn</p>
            </div>

            {trafficGames.map((game, index) => (
              <motion.div
                key={game.slug}
                initial={{ opacity: 0, scale: 0.86, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.35 }}
                className="absolute"
                style={{ top: `${game.mapPosition.top}%`, left: `${game.mapPosition.left}%`, transform: "translate(-50%, -50%)" }}
              >
                <Link href={`/games/${game.slug}`} className="group flex min-h-button min-w-button items-center gap-2 rounded-full border border-blue-200 bg-white/95 px-3 py-2 font-extrabold text-blue-900 shadow-2xl backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-600 shadow-lg"><GameIcon name={game.icon} size={24} /></span>
                  <span className="hidden whitespace-nowrap pr-2 text-sm sm:block">{game.shortTitle}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell pb-16">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {trafficGames.map((game) => (
            <Link key={game.slug} href={`/games/${game.slug}`} className="campus-card campus-card-hover block p-5 border-blue-100">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><GameIcon name={game.icon} size={26} /></span>
                <span className="status-chip border-blue-200 bg-blue-50/60 text-blue-700">{game.difficulty}</span>
              </div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">{game.topic}</p>
              <h2 className="mt-2 text-xl font-extrabold text-blue-900">{game.title}</h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-650">{game.description}</p>
              <div className="mt-5 flex items-center justify-between text-sm font-extrabold">
                <span className="inline-flex items-center gap-1 text-amber-600"><Star size={18} weight="fill" className="text-amber-500" />{game.badge}</span>
                <span className="inline-flex items-center gap-1 text-blue-650">Chơi<ArrowRight size={17} weight="bold" /></span>
              </div>
            </Link>
          ))}
        </div>

        <Link href="/local-game" className="campus-card campus-card-hover mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between border-blue-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><MapPin size={26} weight="fill" /></span>
            <div>
              <p className="font-extrabold text-blue-900">Tạo game từ nơi bé đang sống</p>
              <p className="text-sm font-semibold text-slate-600">Chọn địa điểm thật trên bản đồ để AI tạo bối cảnh, nhân vật, motion và câu hỏi học an toàn.</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-extrabold text-white">Tạo local game<ArrowRight size={17} weight="bold" /></span>
        </Link>

        <div className="mt-8 rounded-[24px] border border-blue-200 bg-blue-50/80 p-5 backdrop-blur-xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm"><TrafficSign size={26} weight="fill" /></span>
            <div>
              <p className="font-extrabold text-blue-900">Thiết kế dễ phân biệt</p>
              <p className="text-sm font-semibold text-slate-650">Hotspot luôn có icon + tên nhiệm vụ; màu chỉ là trang trí, không phải tín hiệu duy nhất.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
