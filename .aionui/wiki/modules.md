# modules

Traffic Kids được tổ chức theo dạng monorepo, với các package được khai báo trong `package.json` ở thư mục gốc thông qua trường `workspaces`:

```json
"workspaces": [
    "frontend",
    "backend",
    "types"
]
```

Ba workspace chính thức là `frontend`, `backend` và `types`. Ngoài ra repo còn chứa thư mục `shared/` cũng định nghĩa kiểu dùng chung nhưng không nằm trong danh sách workspace. Phần dưới đây mô tả trách nhiệm và các file quan trọng của từng thư mục.

### Bản đồ module

```mermaid
graph TD
    Root["package.json (root)<br/>workspaces + scripts orchestration"]
    Root --> FE["frontend/<br/>Next.js 14 App Router"]
    Root --> BE["backend/<br/>Express.js API"]
    Root --> TY["types/<br/>@traffic-kids/types"]
    Shared["shared/<br/>@traffic-kids/shared<br/>(ngoài workspaces)"]

    BE -->|PrismaClient| DB[("PostgreSQL")]
    FE -.->|REST API| BE
    TY -.->|shared contracts| FE
    TY -.->|shared contracts| BE
```

### frontend

Đây là ứng dụng web hướng tới người dùng cuối (trẻ em, phụ huynh, giáo viên), được khởi tạo bằng `create-next-app` với Next.js 14 và App Router. Trách nhiệm chính là render giao diện game hub, các mini game và xử lý tương tác client.

Tech stack được khai báo trong `frontend/package.json`:
- `next` 14.2.35 và `react`/`react-dom` 18 cho khung ứng dụng.
- `phaser` 3.87.0 làm game engine 2D cho 5 mini game.
- `motion` (Framer Motion) cho animation UI.
- `zustand` cho quản lý state.
- `@phosphor-icons/react` cho bộ icon, `zod` cho validation phía client.
- `tailwindcss` 3.4.1 cho styling.

Cấu trúc thư mục theo App Router gồm `app/` (các trang), `components/` (React components), `lib/` (tiện ích) và `public/` (tài nguyên tĩnh), như mô tả trong `README.md`. File `frontend/tsconfig.json` cấu hình `strict` mode, `moduleResolution: "bundler"` và các path alias `@/*`, `@/components/*`, `@/lib/*`, `@/types/*` để import gọn hơn. Các script vận hành nằm trong `frontend/package.json`: `dev`, `build`, `start`, `lint`.

### backend

Đây là API server xây dựng trên Express.js, chịu trách nhiệm xác thực người dùng, quản lý dữ liệu game/điểm số/tiến độ và giao tiếp với PostgreSQL qua Prisma.

Điểm khởi đầu là `backend/src/index.ts`. File này khởi tạo Express application, đăng ký các middleware bảo mật và mount ba nhóm route:

```typescript
import authRoutes from './routes/auth';
import gamesRoutes from './routes/games';
import progressRoutes from './routes/progress';
```

Server lắng nghe trên `process.env.PORT || 3001` và cấu hình các middleware quan trọng:
- `helmet()` cho HTTP security headers.
- `cors` với `origin` lấy từ `process.env.FRONTEND_URL` (mặc định `http://localhost:3000`) và `credentials: true`.
- `express-rate-limit` giới hạn 100 request mỗi 15 phút trên mỗi IP.
- `cookie-parser` để đọc cookie.

Các file quan trọng khác:
- `backend/src/routes/auth.ts` — route đăng ký/đăng nhập, dùng `PrismaClient` cùng các helper từ `../utils/auth` (`generateToken`, `hashPassword`, `comparePassword`, `authenticateToken`).
- `backend/src/utils/auth.ts` — quản lý JWT và băm mật khẩu bằng `bcryptjs`. File này fail-fast trong production nếu `JWT_SECRET` thiếu hoặc còn ở giá trị mặc định không an toàn, và chỉ dùng `DEV_FALLBACK_SECRET` (kèm cảnh báo) ở môi trường dev.
- `backend/src/utils/validation.ts` — các schema Zod (`registerSchema`, `loginSchema`, `startGameSessionSchema`, `completeGameSessionSchema`, `createGameSchema`...) để kiểm tra input.

Dependencies trong `backend/package.json` phản ánh đúng vai trò này: `express`, `@prisma/client`, `bcryptjs`, `jsonwebtoken`, `cors`, `helmet`, `express-rate-limit`, `cookie-parser`, `zod`. `backend/tsconfig.json` biên dịch sang `commonjs`, target `ES2022`, xuất ra `dist/` từ `rootDir` `src`, với `strict` cùng các cờ kiểm tra nghiêm ngặt như `noUnusedLocals` và `noImplicitReturns`. Scripts gồm `dev` (chạy `tsx watch src/index.ts`), `build` (`tsc`), `start`, cùng các lệnh Prisma (`prisma:generate`, `prisma:migrate`, `prisma:push`, `seed`).

### types

Package `@traffic-kids/types` là nguồn kiểu TypeScript dùng chung giữa frontend và backend, theo `IMPLEMENTATION_STATUS.md` được tạo ở Task 1.4 để chia sẻ API contracts. Đây là một workspace chính thức nhưng nhẹ: `types/package.json` trỏ `main` và `types` thẳng vào `index.ts` (không có bước build).

File `types/index.ts` re-export các nhóm kiểu:

```typescript
export * from './api';
export * from './game';
```

Trong đó `types/api.ts` định nghĩa API contracts và `types/game.ts` định nghĩa các kiểu liên quan đến game, đúng như mô tả trong `IMPLEMENTATION_STATUS.md`.

### shared

Thư mục `shared/` định nghĩa package `@traffic-kids/shared`, cũng chứa các kiểu và tiện ích dùng chung nhưng có cấu trúc đầy đủ hơn `types/` và không được liệt kê trong `workspaces` của repo gốc. Khác với `types`, package này có bước build riêng: `shared/package.json` khai báo script `build` (`tsc`) và `watch` (`tsc --watch`), đồng thời cấu hình các trường `main` và `types` trỏ tới output biên dịch trong thư mục `dist/` (chưa được sinh ra sẵn trong repo, mà tạo ra sau khi chạy build). File `shared/tsconfig.json` biên dịch sang `commonjs`, target `ES2022`, từ `rootDir` `src` ra `dist`, có bật `declaration` để các package khác tiêu thụ kiểu.

Điểm vào `shared/src/index.ts` gom các nhóm type theo domain:

```typescript
export * from './types/user';
export * from './types/game';
export * from './types/progress';
export * from './types/traffic-sign';
export * from './types/api';
```

Lưu ý: trong repo tồn tại cả `types/` và `shared/` với vai trò chồng lấn nhau (cùng cung cấp kiểu chung). Chỉ `types/` được khai báo là workspace; `shared/` đứng ngoài cơ chế workspace. Tài liệu hiện có không nêu rõ ranh giới sử dụng giữa hai package, nên đây là điểm cần xác nhận thêm khi mở rộng codebase để tránh trùng lặp định nghĩa kiểu.
