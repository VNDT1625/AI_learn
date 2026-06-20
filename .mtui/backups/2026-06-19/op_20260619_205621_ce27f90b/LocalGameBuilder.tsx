"use client";

import { FormEvent, useState } from "react";
import { Crosshair, MapPin, Sparkle, WarningCircle } from "@phosphor-icons/react";
import { analyzeLocalPlace } from "@/lib/api";
import type { GeneratedLocalGameScene, SelectedPlace } from "@/types/local-game";
import { LocalGameScene } from "./LocalGameScene";

export function LocalGameBuilder() {
  const [placeName, setPlaceName] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [scene, setScene] = useState<GeneratedLocalGameScene | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function buildPayload(): SelectedPlace {
    return {
      placeName: placeName.trim() || undefined,
      address: address.trim() || undefined,
      lat: lat.trim() ? Number(lat) : undefined,
      lng: lng.trim() ? Number(lng) : undefined,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = buildPayload();
      const result = await analyzeLocalPlace(payload);
      setScene(result.scene);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chưa thể tạo game. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Trình duyệt chưa hỗ trợ lấy vị trí hiện tại.");
      return;
    }

    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLng(position.coords.longitude.toFixed(6));
        setPlaceName((current) => current || "Vị trí hiện tại của bé");
        setLocating(false);
      },
      () => {
        setError("Không lấy được vị trí. Bé có thể nhập địa chỉ hoặc tọa độ thủ công.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  if (scene) {
    return <LocalGameScene scene={scene} onReset={() => setScene(null)} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
      <form onSubmit={handleSubmit} className="surface-card p-6">
        <div className="mb-6 flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card bg-primary-green text-white">
            <MapPin size={26} weight="fill" />
          </span>
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary-green">
              Chọn môi trường của bé
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-950">
              Tạo game từ địa điểm thật
            </h2>
            <p className="mt-2 font-semibold leading-relaxed text-slate-600">
              Nhập cổng trường, công viên, ngã tư gần nhà hoặc dùng vị trí hiện tại để tạo bài học cá nhân hóa.
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          <label className="grid gap-2 font-bold text-slate-800">
            Tên địa điểm
            <input
              value={placeName}
              onChange={(event) => setPlaceName(event.target.value)}
              placeholder="Ví dụ: Cổng trường của bé"
              className="min-h-button rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-primary-green focus:ring-4 focus:ring-green-100"
            />
          </label>

          <label className="grid gap-2 font-bold text-slate-800">
            Địa chỉ hoặc mô tả
            <textarea
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Ví dụ: Ngã tư gần nhà, có vạch qua đường và đèn giao thông"
              rows={3}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-primary-green focus:ring-4 focus:ring-green-100"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 font-bold text-slate-800">
              Latitude
              <input
                value={lat}
                onChange={(event) => setLat(event.target.value)}
                placeholder="10.762622"
                inputMode="decimal"
                className="min-h-button rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-primary-green focus:ring-4 focus:ring-green-100"
              />
            </label>
            <label className="grid gap-2 font-bold text-slate-800">
              Longitude
              <input
                value={lng}
                onChange={(event) => setLng(event.target.value)}
                placeholder="106.660172"
                inputMode="decimal"
                className="min-h-button rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-primary-green focus:ring-4 focus:ring-green-100"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={locating || loading}
            className="min-h-button rounded-full border border-sky-200 bg-sky-50 px-5 py-3 font-extrabold text-sky-800 transition hover:-translate-y-0.5 hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Crosshair size={22} weight="bold" />
              {locating ? "Đang lấy vị trí..." : "Dùng vị trí hiện tại"}
            </span>
          </button>

          {error ? (
            <div className="flex gap-2 rounded-2xl bg-rose-50 p-4 font-semibold text-rose-900">
              <WarningCircle size={24} weight="fill" />
              <p>{error}</p>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="min-h-button rounded-full bg-slate-950 px-6 py-4 font-extrabold text-white shadow-xl transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Sparkle size={22} weight="fill" className="text-primary-yellow" />
              {loading ? "AI đang tạo bối cảnh..." : "Tạo game từ nơi này"}
            </span>
          </button>
        </div>
      </form>

      <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-emerald-50 via-sky-50 to-yellow-50 p-6 shadow-sm">
        <div className="rounded-[1.5rem] bg-white/85 p-5 shadow-sm">
          <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary-green">
            Cách hoạt động
          </p>
          <h3 className="mt-2 text-3xl font-extrabold text-slate-950">
            Bản đồ → Gemini → game cá nhân hóa
          </h3>
          <div className="mt-5 grid gap-3">
            {[
              "Bé/phụ huynh chọn địa điểm quen thuộc.",
              "Backend chuẩn bị ảnh/ngữ cảnh Google Maps hoặc fallback.",
              "Gemini-ready service phân tích rủi ro và sinh câu hỏi.",
              "Nhân vật có sẵn hướng dẫn bé qua hội thoại và motion.",
            ].map((item, index) => (
              <div key={item} className="flex gap-3 rounded-2xl bg-slate-50 p-4 font-bold text-slate-700">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-yellow text-slate-950">
                  {index + 1}
                </span>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
