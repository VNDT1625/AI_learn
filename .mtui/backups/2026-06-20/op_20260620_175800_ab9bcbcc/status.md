---
name: ui-redesign-goal-all-status
description: Trạng thái phiên thiết kế lại UI production-grade
updated: 2026-06-20
---

# GOAL-ALL Status — UI Redesign Production Grade

## Phase 1 — Phân tích query
- Mục tiêu: redesign toàn diện Future School Campus, glassmorphism, CSS 3D nhẹ, accessible-by-default cho trẻ mù màu, giữ chức năng cũ.
- Ràng buộc: không hỏi lại, không commit/push, không xóa hàng loạt, bám stack thực tế Next.js + Tailwind + motion/react + Phosphor.

## Phase 2 — Data
- Đã chạy `mtui --json map intent` và đọc các file chính bằng IDE tools: globals, layout, AppFrame, landing, kids, games, game detail, progress, parent, parent progress, learn, pricing, store, advisor, QuestionPopup, ResultScreen.

## Phase 3 — Skills / strategy
- `.claude/skills/SKILLS_GUIDE.md` không tồn tại; áp dụng guideline `andrej-karpathy-skills.md` và best practices accessibility/visual.
- Visual strategy: Thay thế các màu tối (slate-950/black) cũ bằng bảng màu tươi sáng lấy cảm hứng từ Đèn giao thông và Trường học:
  * Xanh dương trường học sáng sủa (`text-blue-900`, `bg-blue-600`, gradient xanh).
  * Đỏ đèn giao thông thân thiện (`bg-red-500`, `text-red-500`).
  * Vàng/Amber đèn giao thông nổi bật (`bg-amber-500`, `text-amber-600`).
  * Xanh lá đèn giao thông an toàn (`bg-emerald-600`, `text-emerald-700`).
  * Tất cả nút bấm và thẻ được bọc thiết kế tươi vui với độ tương phản cao, kết hợp hình dạng & icon rõ ràng giúp trẻ mù màu dễ học.

## Phase 4 — Plan
1. Thay đổi biến màu css gốc và các class nút bấm/text trong `globals.css` từ màu tối xỉn sang màu tươi sáng.
2. Tái cấu trúc màu sắc Landing Page (`page.tsx`) sử dụng gradient xanh trường học và các icon nổi bật.
3. Thay thế các thẻ và badge của `kids/page.tsx` và `games/page.tsx` sang màu xanh dương, ngọc lục bảo và hổ phách.
4. Chạy build kiểm thử frontend với webpack compiler.

## Phase 5 — Sub-agent optimization
- Không dùng sub-agent vì task UI liên kết chặt, cần giữ visual consistency; xử lý tuần tự theo file và checkpoint lint.

## Phase 6 — Implementation status
- [x] CSS visual system utilities: Thay đổi toàn bộ slate-950 tối bằng tone xanh dương/emerald trường học tươi tắn.
- [x] AppFrame/header glass shell + login/logout giữ nguyên.
- [x] Landing page redesign Future School Campus.
- [x] Kids home redesign.
- [x] Games map redesign.
- [x] Game detail mission briefing redesign.
- [x] Progress passport redesign.
- [x] Parent progress redesign.
- [x] QuestionPopup accessible feedback polish.
- [x] Learn page visual consistency.
- [x] Pricing page partial visual consistency.
- [x] Store page partial visual consistency.
- [x] Parent page partial visual consistency.
- [x] Advisor page visual consistency.
- [x] ResultScreen visual consistency.

## Tests / Verification
- `npm run lint`: PASS after every major edited group, final checkpoint PASS.
- `npx tsc --noEmit`: PASS.
- `npm run build:frontend`: PASS sau khi sửa các lỗi opacity tùy ý không được hỗ trợ bởi webpack css-loader. Các trang tĩnh được xuất thành công.

## Definition of Done
- [x] UI chính có visual system thống nhất ở các route chính.
- [x] Accessibility color-blind-safe được áp dụng ở UI chính: icon, chữ, hình dạng, pattern và tương phản; không chỉ màu.
- [x] Chức năng cũ được giữ nguyên trong các file đã sửa.
- [x] Lint sạch.
- [x] Typecheck sạch.
- [x] Build frontend sạch với `NODE_ENV=production`.
- [x] Quick tracker final không phát hiện lỗi runtime.

## Task board
- [x] Phase 2: Data.
- [x] Phase 3: Skills/strategy.
- [x] Phase 4: Planning.
- [x] Phase 5: Optimization.
- [x] Phase 6A: CSS utilities.
- [x] Phase 6B: AppFrame/header.
- [x] Phase 6C: Landing.
- [x] Phase 6D: Kids + Games.
- [x] Phase 6E: Game detail.
- [x] Phase 6F: Progress + Parent progress.
- [x] Phase 6G: Parent/Learn/Pricing/Store/Advisor consistency.
- [x] Phase 6H: Feedback components.
- [x] Phase 7/8: Final lint/typecheck/build/quick tracker.
