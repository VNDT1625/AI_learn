---
name: complete-critical-features-status
description: Trạng thái phiên hoàn thiện chức năng quan trọng Bé Vui Giao Thông
updated: 2026-06-20
---

# GOAL Status — Hoàn thiện chức năng quan trọng tới 99–100%

## Phase 1 — Phân tích query
- Mục tiêu chính: hoàn thiện các phần quan trọng nhất của dự án tới mức tiệm cận 100%, sau đó tiếp tục với phần ít quan trọng hơn.
- Ràng buộc: tự chạy vòng lặp làm → kiểm tra → sửa → phát triển tiếp; không hỏi lại; không commit/push; không xóa dữ liệu hàng loạt; không đụng production; trả lời tiếng Việt; cập nhật trạng thái theo task.
- Stack thực tế của repo: Next.js 14 App Router + Tailwind + motion/react + Phosphor ở frontend; Express + Prisma + SQLite ở backend. Ghi nhận ràng buộc Arco/UnoCSS/i18n trong prompt không khớp repo này, nên áp dụng tương đương theo stack thực tế để tránh thêm framework sai.
- Definition of Done tự suy ra:
  - [x] Build frontend/backend/root PASS ổn định.
  - [x] Backend auth/games/progress routes được kiểm thử tự động hoặc script smoke test.
  - [x] Frontend route chính compile/typecheck/lint sạch.
  - [x] Luồng game quan trọng có thể start/complete session và lưu tiến độ.
  - [x] Game modes quan trọng không chỉ là placeholder; hiện có Story Mode và Classic flow dùng chung StoryGame tương tác đủ cho 5 game; Phaser traffic-light riêng còn tồn tại.
  - [x] Parent dashboard/progress hiển thị dữ liệu thật hoặc fallback an toàn qua `/api/progress/children/default`.
  - [x] Có test/smoke script hoặc kiểm chứng lặp lại được cho phần quan trọng.

## Phase 2 — Data
- Đã chạy `mtui --json map intent` theo yêu cầu. Lần đầu sai cú pháp do shell tách dấu cách; lần sau chạy qua PowerShell không lỗi nhưng stdout rỗng.
- Đã dùng IDE context/map/info/read để xác định và đọc file trọng tâm: `backend/src/routes/auth.ts`, `backend/src/routes/games.ts`, `backend/src/routes/progress.ts`, `backend/prisma/schema.prisma`, `backend/prisma/seed.ts`, `frontend/lib/api.ts`, `frontend/components/GameRunner.tsx`, `frontend/components/StoryGame.tsx`, `frontend/components/CharacterLessonMode.tsx`, `frontend/lib/traffic-content.ts`, `frontend/app/games/[slug]/page.tsx`, `frontend/app/parent/page.tsx`, `frontend/app/parent/progress/page.tsx`.

## Phase 3 — Skills / bổ sung năng lực
- `.claude/skills/SKILLS_GUIDE.md` không tồn tại trong repo; không kích hoạt được skill ngoài. Announce at start: dùng systematic-debugging + repo-intelligence + smoke-test-first theo tool hiện có.
- Quyết định: ưu tiên ổn định build/API/progress/game loop trước UI polish vì ảnh hưởng trực tiếp demo và bàn giao.

## Phase 4 — Plan
1. [x] Kiểm tra schema/seed/routes backend và tạo smoke test khép kín cho auth → games → start session → complete session → progress.
2. [x] Sửa lỗi API/backend nếu smoke fail; chạy typecheck/build backend.
3. [x] Kiểm tra frontend API client và game detail save-progress flow; sửa nếu mismatch response/schema.
4. [x] Kiểm tra 5 game templates quan trọng ở frontend: `traffic-content.ts` có đủ 5 topic và mỗi scene có 3 câu hỏi tương tác.
5. [x] Kiểm tra parent dashboard/progress với dữ liệu thật/fallback.
6. [x] Chạy lint/typecheck/build/test final; ghi kết quả.

## Phase 5 — Sub-agent optimization
- Không dùng sub-agent/team vì user yêu cầu bắt đầu ngay, repo nhỏ (69 files), và các điểm quan trọng phụ thuộc chung API/schema. Xử lý tuần tự để giảm rủi ro clobber.

## Phase 6 — Implementation status
- [x] Backend smoke coverage: thêm `backend/scripts/smoke-backend.js`.
- [x] Backend package script: thêm `npm run smoke`.
- [x] Backend fixes: smoke script dùng `BACKEND_DIR` theo `__dirname` và `SMOKE_PORT=3101` để tránh đụng server đang chạy.
- [x] Frontend build stability: thêm `frontend/components/AppFrameGate.tsx` và dùng trong `app/layout.tsx` để ổn định prerender/hydration chrome.
- [x] Frontend package: build ép `NODE_ENV=production` qua `cross-env` để tránh cảnh báo/lỗi runtime do môi trường lẫn dev/prod.
- [x] Five game templates: xác nhận 5 topic trong `traffic-content.ts`, StoryGame có scoring/onFinish, GameRunner lưu điểm qua API.
- [x] Parent dashboard/progress fixes: backend guardian endpoint smoke PASS.
- [x] Final verification.

## Phase 7/8 — Test log
- `npm install --prefix frontend`: PASS, thêm `cross-env`; còn npm audit báo 5 vulnerabilities (1 moderate, 4 high) trong dependency tree, chưa dùng `--force` vì có thể breaking change.
- `npm --prefix frontend run build`: PASS, Next.js build 16/16 static pages, dynamic routes OK.
- `npm --prefix frontend run lint`: PASS, no warnings/errors.
- `frontend/node_modules/.bin/tsc.cmd --noEmit -p frontend/tsconfig.json`: PASS.
- `npm --prefix backend run smoke`: PASS, output `{"ok":true,"games":5,"completedScore":95,"completedStars":3,"progressItems":5,"completedGames":4,"child":"be.an@traffickids.com"}`.
- `npm run build` ở root: PASS, frontend + backend build sạch.

## Phase 9 — Error log / root cause
- Lỗi ban đầu: backend smoke chạy từ root làm server spawn với `cwd=process.cwd()` nên tìm sai `dist/index.js`; fix dùng `BACKEND_DIR = path.resolve(__dirname, '..')`.
- Lỗi tiềm ẩn: port 3001 có thể đang bị app người dùng/dev server chiếm; fix smoke dùng port riêng 3101 qua `SMOKE_PORT`.
- Lỗi frontend trước đó: build/prerender từng báo React context/null hoặc mixed environment; fix AppFrameGate + `cross-env NODE_ENV=production`. Kết quả build/lint/typecheck hiện PASS.
- Không chạy `npm audit fix --force` vì đây là thay đổi dependency breaking tiềm ẩn, không an toàn trong vòng tự động.
