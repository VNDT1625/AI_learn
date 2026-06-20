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
  - [ ] Build frontend/backend/root PASS ổn định.
  - [ ] Backend auth/games/progress routes được kiểm thử tự động hoặc script smoke test.
  - [ ] Frontend route chính compile/typecheck/lint sạch.
  - [ ] Luồng game quan trọng có thể start/complete session và lưu tiến độ.
  - [ ] Game modes quan trọng không chỉ là placeholder; tối thiểu có template tương tác đủ cho 5 game.
  - [ ] Parent dashboard/progress hiển thị dữ liệu thật hoặc fallback an toàn.
  - [ ] Có test/smoke script hoặc kiểm chứng lặp lại được cho phần quan trọng.

## Phase 2 — Data
- Đã chạy `mtui --json map intent` theo yêu cầu. Lần đầu sai cú pháp do shell tách dấu cách; lần sau chạy qua PowerShell không lỗi nhưng stdout rỗng.
- Đã dùng IDE context/map/info để xác định file trọng tâm: `backend/src/routes/auth.ts`, `backend/src/routes/games.ts`, `backend/src/routes/progress.ts`, `frontend/lib/api.ts`, `frontend/app/games/[slug]/page.tsx`, `frontend/app/parent/page.tsx`, `frontend/app/parent/progress/page.tsx`, seed/schema.

## Phase 3 — Skills / bổ sung năng lực
- `.claude/skills/SKILLS_GUIDE.md` không tồn tại trong repo; không kích hoạt được skill ngoài. Announce at start: dùng systematic-debugging + repo-intelligence + smoke-test-first theo tool hiện có.
- Quyết định: ưu tiên ổn định build/API/progress/game loop trước UI polish vì ảnh hưởng trực tiếp demo và bàn giao.

## Phase 4 — Plan
1. [ ] Kiểm tra schema/seed/routes backend và tạo smoke test khép kín cho auth → games → start session → complete session → progress.
2. [ ] Sửa lỗi API/backend nếu smoke fail; chạy typecheck/build backend.
3. [ ] Kiểm tra frontend API client và game detail save-progress flow; sửa nếu mismatch response/schema.
4. [ ] Hoàn thiện 5 game templates quan trọng ở frontend nếu còn placeholder.
5. [ ] Kiểm tra parent dashboard/progress với dữ liệu thật/fallback.
6. [ ] Chạy lint/typecheck/build/test final; ghi kết quả.

## Phase 5 — Sub-agent optimization
- Chưa dùng sub-agent/team vì user yêu cầu bắt đầu ngay, repo nhỏ (69 files), và các điểm quan trọng phụ thuộc chung API/schema. Xử lý tuần tự để giảm rủi ro clobber.

## Phase 6 — Implementation status
- [ ] Backend smoke coverage.
- [ ] Backend fixes.
- [ ] Frontend API/game flow fixes.
- [ ] Five game templates.
- [ ] Parent dashboard/progress fixes.
- [ ] Final verification.

## Phase 7/8 — Test log
- Đang bắt đầu checkpoint đầu tiên.

## Phase 9 — Error log / root cause
- Chưa có lỗi mới trong vòng hiện tại.
