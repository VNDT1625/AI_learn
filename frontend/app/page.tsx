"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  ChartLineUp,
  GameController,
  GraduationCap,
  Robot,
  ShieldCheck,
  Sparkle,
  TrafficSign,
  UsersThree,
} from "@phosphor-icons/react";
import { useModeStore } from "@/lib/mode-store";

const learningPath = [
  { icon: TrafficSign, title: "Quan sát", desc: "Nhận biết biển báo, vạch đường và tín hiệu bằng biểu tượng + chữ." },
  { icon: GameController, title: "Thử thách", desc: "Chơi mini game ngắn theo tình huống đi học hằng ngày." },
  { icon: ChartLineUp, title: "Sổ tiến độ", desc: "Lưu điểm, sao, huy hiệu để phụ huynh đồng hành cùng con." },
];

const features = [
  { icon: GameController, title: "Mini game tình huống", desc: "5 nhiệm vụ an toàn giao thông theo lộ trình đến trường." },
  { icon: BookOpen, title: "Bài học dễ hiểu", desc: "Nội dung ngắn, có icon và nhãn rõ, không phụ thuộc vào màu sắc." },
  { icon: Robot, title: "AI tư vấn an toàn", desc: "Trợ lý trả lời gần gũi, đúng chủ đề và phù hợp với trẻ nhỏ." },
  { icon: ShieldCheck, title: "Thiết kế bao hàm", desc: "Tối ưu cho trẻ mù màu bằng chữ, hình dạng, pattern và tương phản." },
];

export default function LandingPage() {
  const setMode = useModeStore((s) => s.setMode);

  return (
    <main className="campus-shell">
      <span className="campus-orb left-[-8rem] top-20 h-80 w-80 bg-blue-300/30" />
      <span className="campus-orb right-[-10rem] top-16 h-96 w-96 bg-teal-300/25" />
      <span className="campus-orb bottom-20 left-1/3 h-72 w-72 bg-amber-200/30" />

      <section className="section-shell relative grid min-h-[calc(100vh-80px)] gap-6 py-6 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:py-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="campus-kicker">
            <GraduationCap size={19} weight="fill" />
            Trường học giao thông tương lai
          </div>
          <h1 className="mt-4 text-balance font-baloo text-[2.8rem] font-extrabold leading-[0.95] text-blue-900 sm:text-[4rem] lg:text-[4.5rem]">
            Học an toàn giao thông như một chuyến phiêu lưu đến trường.
          </h1>
          <p className="mt-4 max-w-2xl text-base font-bold leading-relaxed text-slate-650 sm:text-lg">
            Mini game, AI tư vấn và sổ tiến độ giúp trẻ hình thành thói quen an toàn mỗi ngày — giao diện mặc định thân thiện với trẻ mù màu bằng icon, chữ, hình dạng và độ tương phản rõ.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/kids" onClick={() => setMode("kids")} className="btn-primary">
              <GameController size={22} weight="fill" />
              Bé bắt đầu hành trình
              <ArrowRight size={20} weight="bold" />
            </Link>
            <Link href="/parent" onClick={() => setMode("parent")} className="btn-secondary">
              <UsersThree size={22} weight="fill" />
              Phụ huynh xem tiến độ
            </Link>
          </div>

          <div className="mt-6 grid max-w-2xl gap-3 sm:grid-cols-2">
            <div className="campus-card accessible-pattern border-blue-200 p-4">
              <p className="font-extrabold text-blue-800">✨ Học thử ngay</p>
              <p className="mt-1 text-xs font-semibold text-slate-600">Không cần tài khoản để xem tình huống và khám phá bản đồ.</p>
            </div>
            <div className="campus-card border-blue-200 p-4">
              <p className="font-extrabold text-blue-800">⭐ Lưu khi đăng nhập</p>
              <p className="mt-1 text-xs font-semibold text-slate-600">Điểm, sao, huy hiệu và tiến độ được lưu vào backend.</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, rotateX: 10, rotateY: -10, y: 30 }}
          animate={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="relative mx-auto w-full max-w-xl [perspective:1200px]"
        >
          <div className="glass-panel relative overflow-hidden p-5 [transform:rotateY(-7deg)_rotateX(4deg)] border-blue-200">
            <div className="absolute inset-0 safe-grid opacity-60" />
            <div className="relative rounded-[24px] bg-gradient-to-br from-blue-700 to-sky-600 p-5 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sky-200">Campus Map</p>
                  <h2 className="mt-1 text-2xl font-extrabold">Đường đến trường an toàn</h2>
                </div>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">Accessible</span>
              </div>
              <div className="mt-6 h-3 rounded-full bg-white/15"><div className="road-line h-full rounded-full bg-white/10" /></div>
              <div className="mt-6 grid gap-3">
                {learningPath.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-md"><Icon size={25} weight="fill" /></span>
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-200">Bước {index + 1}</p>
                        <p className="font-extrabold">{item.title}</p>
                        <p className="text-sm font-semibold text-sky-100">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="absolute -right-4 bottom-10 hidden rounded-3xl border border-blue-200 bg-white p-4 shadow-2xl backdrop-blur-2xl sm:block">
            <p className="text-sm font-extrabold text-blue-800">🏅 Huy hiệu mới</p>
            <p className="text-xs font-bold text-slate-500">Qua đường an toàn</p>
          </div>
        </motion.div>
      </section>

      <section className="section-shell relative py-10 lg:py-16">
        <div className="mb-8 text-center">
          <div className="campus-kicker mx-auto"><Sparkle size={18} weight="fill" /> Chọn không gian học</div>
          <h2 className="mt-4 text-balance text-[2.4rem] font-extrabold leading-tight text-blue-900 sm:text-[3.2rem]">Một nền tảng, hai trải nghiệm rõ ràng.</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Link href="/kids" onClick={() => setMode("kids")} className="campus-card campus-card-hover group relative overflow-hidden p-7 border-blue-100">
            <div className="absolute inset-0 accessible-pattern opacity-40" />
            <div className="relative">
              <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-xl"><GameController size={34} weight="fill" /></span>
              <h3 className="mt-5 font-baloo text-3xl font-extrabold text-blue-900">👦 Bé vào học</h3>
              <p className="mt-3 font-semibold leading-relaxed text-slate-600">Khám phá bản đồ nhiệm vụ, học tình huống bằng câu chuyện, chơi để nhận sao và huy hiệu.</p>
              <div className="mt-5 flex flex-wrap gap-2 text-sm font-extrabold"><span className="status-chip border-blue-200 bg-blue-50 text-blue-800">Icon + chữ</span><span className="status-chip border-teal-200 bg-teal-50 text-teal-800">Không phụ thuộc màu</span></div>
              <span className="mt-6 inline-flex items-center gap-2 font-extrabold text-blue-650">Bắt đầu chơi <ArrowRight className="transition group-hover:translate-x-1" size={20} weight="bold" /></span>
            </div>
          </Link>
          <Link href="/parent" onClick={() => setMode("parent")} className="campus-card campus-card-hover group overflow-hidden bg-gradient-to-br from-emerald-600 to-teal-600 p-7 text-white border-emerald-500">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-emerald-600 shadow-xl"><UsersThree size={34} weight="fill" /></span>
            <h3 className="mt-5 font-baloo text-3xl font-extrabold text-white">👨‍👩‍👧 Phụ huynh</h3>
            <p className="mt-3 font-semibold leading-relaxed text-emerald-55">Theo dõi tiến độ thật, xem kỹ năng đã hoàn thành và cùng con ôn luật giao thông.</p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm font-extrabold"><span className="status-chip border-white/20 bg-white/10 text-white">Dashboard</span><span className="status-chip border-white/20 bg-white/10 text-white">Báo cáo API</span></div>
            <span className="mt-6 inline-flex items-center gap-2 font-extrabold text-yellow-200">Vào khu phụ huynh <ArrowRight className="transition group-hover:translate-x-1" size={20} weight="bold" /></span>
          </Link>
        </div>
      </section>

      <section className="section-shell py-12 lg:py-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="campus-card campus-card-hover h-full border-blue-100">
                <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600"><Icon size={25} weight="fill" /></span>
                <h3 className="text-lg font-extrabold text-blue-900">{feature.title}</h3>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-650">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
