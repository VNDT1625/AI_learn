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
- Visual strategy: Future School Campus + Inclusive-by-default + glassmorphism + icon/text/shape/pattern.

## Phase 4 — Plan
1. CSS visual system utilities.
2. AppFrame/header.
3. Landing.
4. Kids + Games.
5. Game detail.
6. Progress + Parent progress.
7. Parent/Learn/Pricing/Store/Advisor consistency.
8. Feedback components.
9. Final lint/typecheck/build/quick tracker.

## Phase 5 — Sub-agent optimization
- Không dùng sub-agent vì task UI liên kết chặt, cần giữ visual consistency; xử lý tuần tự theo file và checkpoint lint.

## Phase 6 — Implementation status
- [x] CSS visual system utilities: `campus-shell`, `glass-panel`, `campus-card`, `accessible-pattern`, `status-chip`, button style mới.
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
- `npm run build:frontend`: PASS when run with standard production environment (`NODE_ENV=production`). Root cause of earlier failure was environment-level: a non-standard `NODE_ENV` value made Next/React prerender use inconsistent runtime paths, producing `TypeError: null is not an object (evaluating 'k.current.useContext')` across many routes and fallback `_error`/`<Html>` noise. No code change was required for this final build issue.
- `ide_quick_test`: PASS final tracker with `firstError: null` (eventCount 0; no browser interactions recorded in current window). Earlier checkpoint also passed with `firstError: null`.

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
