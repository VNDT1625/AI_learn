# overview

Traffic Kids (tên tiếng Việt: *Bé Vui Giao Thông*) là một web app giáo dục giúp trẻ em từ 6 đến 11 tuổi học các quy tắc an toàn giao thông đường bộ thông qua các mini game tương tác. Theo `README.md`, ứng dụng được xây dựng dưới dạng "game hub" với 5 trò chơi nhỏ, hệ thống điểm/sao/huy hiệu và các bài họcngắn hiển thị sau mỗi lượt chơi.

### Vấn đề dự án giải quyết

Dạy an toàn giao thông cho trẻ tiểu học đòi hỏi nội dung trực quan, nhẹ nhàng và không gây sợ hãi. Như nêu trong `.kiro/specs/traffic-kids-education-app/requirements.md`, mục tiêu là giúp trẻ hình thành thói quen tham gia giao thông an toàn qua việc học đèn tín hiệu, biển báo, kỹ năng quan sát và đội mũ bảo hiểm đúng cách. Triết lý thiết kế trong `.kiro/specs/traffic-kids-education-app/design.md` nhấn mạnh giao tiếpưu tiên hình ảnh, củng cố tích cực, giảm tải nhận thức và một môi trường học tập an toàn — không có hình ảnh bạo lực hay nội dung đe dọa.

### 5 Mini Game

Theo `README.md`, ứng dụng bao gồm:

1. **Đèn Xanh Qua Đường** – Học về đèn giao thông
2. **Nhìn Trái Nhìn Phải** – Kỹ năng quan sát trước khi sang đường
3. **Đội Mũ Xinh** – Tầm quan trọng của mũ bảo hiểm
4. **Biển Báo Vui Nhộn** – Nhận biết các biển báo giao thông
5. **Đường Đến Trường An Toàn** – Lựa chọn đường đi an toàn

### Công nghệ chính

Dự án được tổ chức theo dạng monorepo với npm workspaces. File `package.json` ở thư mục gốc khai báoba workspace: `frontend`, `backend` và `types`.

Frontend (theo `frontend/package.json` và `README.md`):
- **Next.js 14** với App Router (`next` 14.2.35)
- **TypeScript** ở chế độ strict
- **Tailwind CSS v3.4** cho giao diện thân thiện với trẻ em
- **Phaser.js 3.x** (`phaser` ^3.87.0) làm game engine 2D
- **Motion / Framer Motion** (`motion` ^11.15.0) cho animation
- **Zustand** (`zustand` ^5.0.2) để quản lý state
- **Phosphor Icons** (`@phosphor-icons/react`) cho biểu tượng

Backend (theo `backend/package.json`):
- **Node.js 18+** với **Express.js** (`express` ^4.21.2)
- **TypeScript** biên dịch sang CommonJS qua `tsc`
- **Prisma ORM** (`@prisma/client` ^5.22.0) với **PostgreSQL**
- **JWT + bcrypt** cho xác thực (`jsonwebtoken`, `bcryptjs`)
- **Zod** (`zod` ^3.24.1) để validate dữ liệu

Như thấy trong `backend/src/index.ts`, server Express bật sẵn các middleware bảo mật và vận hành: `helmet`, `cors` (chỉ cho phép domain frontend qua `FRONTEND_URL`), `express-rate-limit` (giới hạn 100 request mỗi 15 phút) và `cookie-parser`. Các nhóm route được tách thành `auth`, `games` và `progress`.

Gói `types` (`types/package.json`) chứa các kiểu TypeScript dùng chung giữa frontend và backend, được export qua `types/index.ts` (`api`, `game`). Repo còn có một package `shared` (`shared/package.json`, `@traffic-kids/shared`) với cấu trúc kiểu ch tiết hơn (user, game, progress, traffic-sign, api).

### Cách chạy dự án

Các script ở `package.json` gốc điều phối toàn bộ monorepo:

```bash
# Cài đặt tất cả dependencies (root + frontend + backend)
npm run install:all

# Chạy đồng thời frontend và backend ở chế độ dev
npm run dev

# Hoặc chạy riêng từng phần
npm run dev:frontend   # Next.js dev server (mặc định http://localhost:3000)
npm run dev:backend    # Express server (mặc định PORT 3001)
```

Backend dùng `tsx watch src/index.ts` cho dev và lắng nghe trên `process.env.PORT || 3001` (theo `backend/src/index.ts`). Frontend chạy `next dev` trên `http://localhost:3000` (theo `frontend/README.md`).

Để chuẩn bị cơ sở dữ liệu, các lệnh Prisma được uỷ quyền xuống workspace backend:

```bash
npm run prisma:generate   #isma generate
npm run prisma:migrate    # prisma migrate dev
npm run prisma:seed       # tsx prisma/seed.ts
```

Khi build cho production:

```bash
npm run build             # build cả frontend và backend
```

Lưu ý về cấu hình: backend yêu cầu biến môi trường `JWT_SECRET`. Theo `backend/src/utils/auth.ts`, ở môi trường production server sẽ chủ động báo lỗi (fail fast) nếu `JWT_SECRET` bị thiếu hoặc đểở giá trị mặc định không an toàn; trong môi trường dev nó dùng fallback tạm và in cảnh báo. File `backend/.env.example` được dùng làm template cho các biến môi trường này.

Mức độ hoàn thiện được theo dõi trong `IMPLEMENTATION_STATUS.md`, ghi nhận Phase 1 (setup hạ tầng) và Phase 2 (database & backend core với schema Prisma) đã hoàn thành.
