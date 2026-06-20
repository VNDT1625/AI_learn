"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import {
  BookOpen,
  ChartBar,
  ChatCircleDots,
  Crown,
  GameController,
  House,
  Robot,
  ShoppingBag,
  SignIn,
  SignOut,
  Sparkle,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { AdvisorPanel } from "@/components/AdvisorPanel";
import { WelcomeModal } from "@/components/WelcomeModal";
import { useAuthStore } from "@/lib/auth-store";
import { useCharacterStore } from "@/lib/character-store";

type AppFrameProps = {
  children: ReactNode;
};

// Điều hướng chế độ trẻ em
const navItems = [
  { href: "/kids", label: "Trang chủ", icon: House },
  { href: "/games", label: "Game", icon: GameController },
  { href: "/progress", label: "Tiến độ", icon: ChartBar },
  { href: "/advisor", label: "AI tư vấn", icon: ChatCircleDots },
];

// Điều hướng chế độ phụ huynh
const parentNavItems = [
  { href: "/parent", label: "Tổng quan", icon: UsersThree },
  { href: "/parent/progress", label: "Tiến độ của con", icon: ChartBar },
  { href: "/learn", label: "Học luật", icon: BookOpen },
  { href: "/pricing", label: "Gói Pro", icon: Crown },
  { href: "/store", label: "Cửa hàng", icon: ShoppingBag },
];

export function AppFrame({ children }: AppFrameProps) {
  const pathname = usePathname();
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const { user, token, logout } = useAuthStore();
  const characterName = useCharacterStore((s) => s.characterName);
  const resetOnboarding = useCharacterStore((s) => s.resetOnboarding);

  // Landing page (/) hiển thị chrome tối giản, không nav theo chế độ
  const isLanding = pathname === "/";
  // Khu vực phụ huynh dùng nav riêng
  const isParentMode =
    pathname.startsWith("/parent") ||
    pathname.startsWith("/learn") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/store");

  const activeNav = isParentMode ? parentNavItems : navItems;
  const homeHref = isParentMode ? "/parent" : isLanding ? "/" : "/kids";

  // Modal chào & nút AI nổi chỉ dành cho chế độ trẻ em
  const isKidsMode = !isLanding && !isParentMode;
  const showFloatingAdvisor = isKidsMode && !pathname.startsWith("/advisor");

  return (
    <div className="min-h-screen bg-[#f7fbff] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/72 shadow-lg shadow-slate-900/5 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link href={homeHref} className="group flex min-w-0 items-center gap-3">
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px] bg-slate-950 text-white shadow-xl shadow-slate-900/20 transition group-hover:-rotate-3 group-hover:scale-105">
              <span className="absolute inset-1 rounded-[14px] border border-white/15" />
              <Sparkle size={24} weight="fill" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-baloo text-xl font-extrabold leading-none text-slate-950">
                Bé Vui Giao Thông
              </span>
              <span className="block truncate text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
                Future School Campus
              </span>
            </span>
          </Link>

          {/* Character name badge in header */}
          {isKidsMode && characterName && (
            <button
              type="button"
              title="Đổi tên nhân vật"
              onClick={resetOnboarding}
              className="hidden items-center gap-2 rounded-full border-2 border-green-200 bg-green-50 px-3 py-1.5 text-sm font-extrabold text-green-700 transition hover:border-green-400 hover:bg-green-100 sm:flex"
            >
              <span>⭐</span>
              <span>{characterName}</span>
              <span className="text-xs text-green-500">✏️</span>
            </button>
          )}

          {isLanding ? (
            <div className="flex items-center gap-2">
              <Link
                href="/parent"
                className="hidden min-h-[44px] items-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-extrabold text-slate-600 transition hover:bg-slate-200 sm:flex"
              >
                <UsersThree size={18} weight="bold" />
                Phụ huynh
              </Link>
              {user && token ? (
                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex min-h-[44px] items-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5"
                >
                  <SignOut size={18} weight="bold" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-sm font-extrabold text-primary-green shadow-lg ring-1 ring-green-100 transition hover:-translate-y-0.5"
                >
                  <SignIn size={18} weight="bold" />
                  <span className="hidden sm:inline">Đăng nhập</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
              <nav className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/70 bg-white/60 p-1 shadow-inner backdrop-blur-xl">
                {activeNav.map((item) => {
                  const active =
                    item.href === "/parent"
                      ? pathname === "/parent"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 text-sm font-extrabold transition ${
                        active
                          ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                          : "text-slate-600 hover:bg-white/80 hover:text-slate-950"
                      }`}
                    >
                      <Icon size={18} weight={active ? "fill" : "bold"} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {user && token ? (
                <div className="hidden shrink-0 items-center gap-2 rounded-full border border-green-100 bg-white px-3 py-1.5 shadow-sm lg:flex">
                  <span className="max-w-[120px] truncate text-xs font-extrabold text-slate-700">
                    {user.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                    aria-label="Đăng xuất"
                    title="Đăng xuất"
                  >
                    <SignOut size={16} weight="bold" />
                  </button>
                </div>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(pathname)}`}
                  className="hidden min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-slate-950 px-4 text-sm font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 lg:flex"
                >
                  <SignIn size={18} weight="bold" />
                  Đăng nhập
                </Link>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Welcome / name modal — chỉ ở chế độ trẻ em, lần đầu truy cập */}
      {isKidsMode && <WelcomeModal />}

      {children}

      <footer className="border-t border-white/70 bg-white/70 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-extrabold text-slate-800">
            Bé Vui Giao Thông — Future School Campus cho mọi trẻ em.
          </p>
          <p>Accessible-by-default: icon, chữ, hình dạng và tương phản rõ ràng.</p>
        </div>
      </footer>

      {showFloatingAdvisor && (
        <div className="fixed bottom-5 right-5 z-50">
          {advisorOpen && (
            <div className="mb-3 h-[560px] max-h-[calc(100vh-120px)] w-[min(380px,calc(100vw-40px))] overflow-hidden rounded-card border border-slate-200 bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <Robot size={20} weight="duotone" className="text-sky-600" />
                  Trợ lý tư vấn
                </div>
                <button
                  type="button"
                  onClick={() => setAdvisorOpen(false)}
                  aria-label="Đóng trợ lý tư vấn"
                  className="btn-icon h-10 min-h-10 w-10 min-w-10"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>
              <AdvisorPanel compact />
            </div>
          )}

          <button
            type="button"
            onClick={() => setAdvisorOpen((open) => !open)}
            className="flex min-h-button items-center gap-3 rounded-full bg-slate-950 px-5 font-extrabold text-white shadow-2xl shadow-slate-900/25 transition hover:-translate-y-1"
          >
            <ChatCircleDots size={24} weight="fill" className="text-sky-300" />
            AI tư vấn
          </button>
        </div>
      )}
    </div>
  );
}
