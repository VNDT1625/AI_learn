"use client";

import { useMemo, useState } from "react";
import { CheckCircle, MapPin, Sparkle, WarningCircle, XCircle } from "@phosphor-icons/react";
import type { GeneratedLocalGameScene, LocalGameQuestion } from "@/types/local-game";

function optionClass(isSelected: boolean, isCorrect: boolean, hasAnswered: boolean) {
  if (!hasAnswered) return "border-slate-200 bg-white hover:border-primary-green hover:bg-green-50";
  if (isSelected && isCorrect) return "border-emerald-400 bg-emerald-50 text-emerald-900";
  if (isSelected && !isCorrect) return "border-rose-300 bg-rose-50 text-rose-900";
  if (isCorrect) return "border-emerald-300 bg-emerald-50/70 text-emerald-900";
  return "border-slate-200 bg-slate-50 text-slate-500";
}

function QuestionCard({ question, index }: { question: LocalGameQuestion; index: number }) {
  const [selected, setSelected] = useState<string | null>(null);
  const hasAnswered = selected !== null;
  const isCorrect = selected === question.correctAnswer;

  return (
    <div className="rounded-card border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary-green">
        Câu hỏi {index + 1}
      </p>
      <h3 className="mt-2 text-xl font-extrabold text-slate-950">{question.question}</h3>
      <div className="mt-4 grid gap-3">
        {question.options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={hasAnswered}
            onClick={() => setSelected(option)}
            className={`min-h-button rounded-2xl border px-4 py-3 text-left font-bold transition ${optionClass(
              selected === option,
              option === question.correctAnswer,
              hasAnswered,
            )}`}
          >
            {option}
          </button>
        ))}
      </div>

      {hasAnswered && (
        <div className={`mt-4 flex gap-2 rounded-2xl p-4 font-semibold ${isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          {isCorrect ? <CheckCircle size={24} weight="fill" /> : <XCircle size={24} weight="fill" />}
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
  );
}

function sourceLabel(source: GeneratedLocalGameScene["source"]) {
  if (source === "gemini") return "Gemini đã phân tích ảnh địa điểm.";
  if (source === "openrouter") return "OpenRouter/9router đã phân tích ảnh địa điểm.";
  return "Đang dùng bài học fallback an toàn.";
}

export function LocalGameScene({ scene, onReset }: { scene: GeneratedLocalGameScene; onReset?: () => void }) {
  const locationLabel = useMemo(
    () => scene.place.placeName || scene.place.address || "địa điểm bé chọn",
    [scene.place.address, scene.place.placeName],
  );

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl">
        <div className="relative min-h-[360px] bg-gradient-to-br from-sky-200 via-emerald-100 to-yellow-100">
          {scene.backgroundImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={scene.backgroundImageUrl} alt={`Bối cảnh bản đồ tại ${locationLabel}`} className="absolute inset-0 h-full w-full object-cover" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/15 to-white/10" />

          <div className="absolute left-5 top-5 rounded-full bg-white/92 px-4 py-2 text-sm font-extrabold text-slate-800 shadow-lg backdrop-blur">
            <span className="inline-flex items-center gap-2">
              <MapPin size={18} weight="fill" className="text-primary-green" />
              {locationLabel}
            </span>
          </div>

          <div className="absolute bottom-5 left-5 right-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="rounded-[1.5rem] bg-white/94 p-5 shadow-xl backdrop-blur">
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary-green">
                Game từ môi trường thật
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-950">
                {scene.analysis.lessonTitle}
              </h2>
              <p className="mt-2 font-semibold leading-relaxed text-slate-600">
                {scene.analysis.summary}
              </p>
            </div>

            <div className="rounded-[1.5rem] bg-primary-yellow p-5 text-slate-950 shadow-xl">
              <div className="text-5xl">🦊</div>
              <p className="mt-2 max-w-[220px] font-extrabold">
                Mascot sẽ chỉ cho bé cách quan sát an toàn!
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-card border border-sky-200 bg-sky-50 p-5 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2 font-extrabold text-slate-950">
            <Sparkle size={24} weight="fill" className="text-sky-600" />
            Góc nhìn của bé
          </div>
          <p className="font-semibold leading-relaxed text-slate-700">{scene.analysis.childPerspective}</p>
        </div>
        <div className="rounded-card border border-amber-200 bg-amber-50 p-5">
          <div className="mb-3 flex items-center gap-2 font-extrabold text-slate-950">
            <WarningCircle size={24} weight="fill" className="text-amber-600" />
            Nguồn nội dung
          </div>
          <p className="font-semibold text-slate-700">
            {scene.source === "gemini" ? "Gemini đã phân tích ảnh địa điểm." : "Đang dùng bài học fallback an toàn."}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-rose-100 bg-white p-5 shadow-sm">
          <h3 className="text-xl font-extrabold text-slate-950">Điểm cần chú ý</h3>
          <ul className="mt-3 space-y-2 font-semibold text-slate-650">
            {scene.analysis.trafficRisks.map((risk) => (
              <li key={risk} className="rounded-2xl bg-rose-50 px-4 py-3 text-rose-900">{risk}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-card border border-emerald-100 bg-white p-5 shadow-sm">
          <h3 className="text-xl font-extrabold text-slate-950">Hành động an toàn</h3>
          <ul className="mt-3 space-y-2 font-semibold text-slate-650">
            {scene.analysis.safeActions.map((action) => (
              <li key={action} className="rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-900">{action}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-card bg-slate-950 p-5 text-white">
        <h3 className="text-xl font-extrabold">Motion & hội thoại nhân vật</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {scene.analysis.motionPlan.map((step, index) => (
            <div key={`${step.motion}-${index}`} className="rounded-2xl bg-white/10 p-4">
              <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary-yellow">{step.motion}</p>
              <p className="mt-2 font-semibold leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {scene.analysis.questions.map((question, index) => (
          <QuestionCard key={question.question} question={question} index={index} />
        ))}
      </div>

      {onReset ? (
        <button type="button" onClick={onReset} className="min-h-button rounded-full bg-slate-950 px-6 py-3 font-extrabold text-white transition hover:-translate-y-0.5">
          Tạo game từ địa điểm khác
        </button>
      ) : null}
    </div>
  );
}
