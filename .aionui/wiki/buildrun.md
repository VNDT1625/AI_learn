# buildRun

Traffic Kids được tổ chức theo dạng monorepo dùng npm workspaces. File `package.json` ở thư mục gốc khai báo ba workspace là `frontend`, `backend` và `types`, đồng thời cung cấp các script điều phối để chạy và build toàn bộ dự án từ một nơi duy nhất. Phần này mô tả cách cài đặt, chạy, kiểm thử và đóng góp cho codebase, dựa trên các manifest và file cấu hình thực tế.

### Yêu cầu môi trường

Dựa theo `README.md` và `.kiro/specs/traffic-kids-education-app/tasks.md`, môi trường phát triển cần:

- Node.js 18+ (backend khai báo runtime Node.js 18+).
- npm với hỗ trợ workspaces (trường `workspaces` trong `package.json` gốc).
- PostgreSQL cho cơ sở dữ liệu, được truy cập qua Prisma ORM (`backend/prisma/schema.prisma`).

Backend cần biến môi trường được nạp qua `dotenv` (xem `backend/src/index.ts`). Có một template `backend/.env.example` được nhắc tới trong `IMPLEMENTATION_STATUS.md`. Các biến quan trọng được code đọc trực tiếp gồm:

- `PORT` — cổng của Express server, mặc định `3001` (`backend/src/index.ts`).
- `FRONTEND_URL` — origin được phép cho CORS, mặc định `http://localhost:3000` (`backend/src/index.ts`).
- `JWT_SECRET` — khóa ký JWT. Theo `backend/src/utils/auth.ts`, ở môi trường `production` server sẽ ném lỗi và dừng nếu biến này thiếu hoặc còn để giá trị mặc định không an toàn; ở môi trường dev, code dùng một fallback không an toàn kèm cảnh báo.
- `JWT_EXPIRES_IN` — thời hạn token, mặc định `7d` (`backend/src/utils/auth.ts`).
- `NODE_ENV` — quyết định hành vi kiểm tra bảo mật của JWT.

Lưu ý bảo mật: vì `JWT_SECRET` ở dev có fallback, bạn vẫn chạy được mà không đặt biến này, nhưng tuyệt đối phải đặt một giá trị mạnh, duy nhất trước khi deploy production — nếu không, server sẽ từ chối khởi động đúng theo thiết kế fail-fast trong `backend/src/utils/auth.ts`.

### Cài đặt

Script `install:all` trong `package.json` gốc cài dependencies cho cả root và hai workspace `frontend`, `backend`:

```bash
npm run install:all
```

Script này lần lượt chạy `npm install` ở root, rồi vào `frontend` và `backend` để cài tiếp. Lưu ý workspace `types` (`types/package.json`) không có dependency cài thêm — nó chỉ export các type dùng chung từ `types/index.ts`.

### Chạy ở môi trường phát triển

Từ thư mục gốc, script `dev` chạy đồng thời frontend và backend thông qua `concurrently`:

```bash
npm run dev
```

Bên trong, lệnh này gọi hai script con (`package.json` gốc):

- `dev:frontend` → `cd frontend && npm run dev`, tức `next dev` (`frontend/package.json`), phục vụ tại `http://localhost:3000`.
- `dev:backend` → `cd backend && npm run dev`, tức `tsx watch src/index.ts` (`backend/package.json`), lắng nghe ở `PORT` (mặc định `3001`).

Nếu chỉ muốn chạy riêng một bên, có thể gọi trực tiếp `npm run dev:frontend` hoặc `npm run dev:backend`.

```mermaid
flowchart TD
    A["npm run dev (root)"] --> B["concurrently"]
    B --> C["dev:frontend → next dev :3000"]
    B --> D["dev:backend → tsx watch src/index.ts :3001"]
    D --> E["dotenv.config() nạp biến môi trường"]
    D --> F["Express app: helmet, cors, rateLimit, cookieParser"]
```

### Thiết lập cơ sở dữ liệu

Các tác vụ Prisma được expose ở root để tiện thao tác, mỗi lệnh chuyển tiếp xuống workspace `backend` (`package.json` gốc và `backend/package.json`):

```bash
npm run prisma:generate   # backend: prisma generate
npm run prisma:migrate    # backend: prisma migrate dev
npm run prisma:seed       # backend: tsx prisma/sed.ts
```

Backend còn có thêm `prisma:push` (`prisma db push`) khai báo trực tiếp trong `backend/package.json` nếu bạn muốn đẩy schema mà không tạo migration. Trường `prisma.seed` trong `backend/package.json` trỏ tới `tsx prisma/seed.ts`, nên `prisma db seed` cũng dùng cùng script seed.

Quy trình khởi động lần đầu thường là: cài dependencies → cấu hình `.env` cho backend → `prisma:generate` → `prisma:migrate` → `prisma:seed` → `npm run dev`.

### Build cho production

Script `build` ở root build cả hai phần:

```bash
npm run build             # build:frontend && build:backend
```

- `build:frontend` chạy `next build` (`frontend/package.json`).
- `build:backend` chạy `tsc` (`backend/package.json`), biên dịch TypeScriptra thư mục `dist` theo `backend/tsconfig.json` (`outDir: ./dist`, `rootDir: ./src`).

Sau khi build backend, chạy bản đã biên dịch bằng `npm run start` trong `backend`. Lệnh này khởi chạy đầu ra biên dịch do `tsc` tạo trong thư mục `dist`, đúng với trường `start` và `main` được khai báo trong `backend/package.json`. Frontend chạy production bằng `next start` (`frontend/package.json`). Workspace `types` không có bước build (`types/package.json` có `scripts` rỗng) vì nó chỉ chứa type được import trực tiếp.

### Cấu hình TypeScript

Mỗi phần có `tsconfig.json` riêng phù hợp với mục đích:

- `backend/tsconfig.json`: target `ES2022`, module `commonjs`, `strict: true`, kèm các kiểm tra nghiêm ngặt như `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch`. File test (`**/*.test.ts`) được loại khỏi quá trình build.
- `frontend/tsconfig.json`: cấu hình kiểu Next.js với `noEmit: true`, `moduleResolution: bundler`, plugin `next`, và path alias `@/*`, `@/components/*`, `@/lib/*`, `@/types/*` để import gọn gàng.

Cả hai đều bật `strict: true`, nên code mới cần tuân thủ kiểu chặt chẽ trước khi build qua được.

### Kiểm thử và chuẩn hóa code

Frontend cung cấp script lint dùng cấu hình của Next.js (`frontend/package.json`):

```bash
cd frontend && npm run lint   # next lint
```

Lưu ý trung thực về trạng thái: spec đề xuất Jest/Vitest cho unit test, Playwright cho E2E và ESLint + Prettier (xem `guide1.md`), nhưng trong các manifest hiện có, chỉ `frontend/package.json` khai báo `eslint` cùng `eslint-config-next` và script `lint`. Không có script test runner nào (Jest, Vitest, Playwright) được khai báo trong các `package.json` của workspace. Vì vậy, kiểm thử tự động hiện chưa được nối dây ở mức script; `backend/tsconfig.json` có loại trừ `**/*.test.ts` để dành chỗ cho test trong tương lai, nhưng đó là cấu hình chứ không phải một bộ test đang chạy. Nếu cần bổ sung test, hãy theo lựa chọn đã nêu trong spec và thêm script tương ứng vào workspace phù hợp.

### Quy trình đóng góp

`guide.md` và `andrej-karpathy-skills.md` đặt ra các nguyên tắc làm việc khi sửa code. Tóm tắt thực hành:

- Đọc cấu trúc repo và xác định phần đã có, phần còn thiếu, file dự kiến thay đổi trước khi sửa (`guide.md`).
- Nâng cấp theo từng lát nhỏ, kiểm soát ảnh hưởng giữa frontend, backend, database và game logic; không tự ý xóa phần đã làm nếu không có lý do kỹ thuật rõ ràng (`guide.md`).
- Nêu rõ giả định, trình bày đánh đổi và hỏi lại khi yêu cầu chưa rõ thay vì đoán (`andrej-karpathy-skills.md`).
- Ưu tiên giải pháp gọn, tránh thổi phồng abstraction và dọ dead code khi cần (`andrej-karpathy-skills.md`).

Với mỗi thay đổi, nên chạy `npm run dev` để kiểm tra cục bộ, chạy `npm run build` để chắc chắn cả frontend và backend biên dịch sạch, và chạy `npm run lint` ở frontend trước khi đưa code lên. Khi thay đổi liên quan tới schema dữ liệu, đừng quên `prisma:migrate` và cập nhật sed nếu cần.
