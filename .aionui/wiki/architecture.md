# architecture

### Tổng quan kiến trúc

Traffic Kids áp dụng kiến trúc client-server quen thuộc, tách bạch rõ giữa frontend Next.js và backend Express.js, giao tiếp qua REST API. Toàn bộ mã nguồn được tổ chức dưới dạng monorepo với npm workspaces, khai báo trong `package.json` ở thư mục gốc:

```json
"workspaces": [
    "frontend",
    "backend",
    "types"
]
```

Cách tổ chức này cho phép frontend và backend dùng chung định nghĩa kiểu dữ liệu (API contracts, game types) thông qua package `types`, giảm sai lệch giữa hai phía khi hợp đồng dữ liệu thay đổi.

### Các tầng chính

Hệ thống chia thành bốn vùng trách nhiệm rõ ràng:

- Tầng giao diện (Frontend): Next.js 14 với App Router, TypeScript và Tailwind CSS v3.4. Đây là nơi hiển thị game hub, các màn hình UI và phản hồi tức thì cho trẻ. Animation UI dùng `motion` (Framer Motion), state cục bộ dùng `zustand`, icon dùng `@phosphor-icons/react`.
- Tầng game engine: Các mini game2D chạy bằng `phaser` (Phaser.js 3.x) nhúng trong frontend. Đây là tầng xử lý gameplay tương tác, tách biệt với logic render UI thông thường của React.
- Tầng API/Backend: Express.js trên Node.js, viết bằng TypeScript. Backend tiếp nhận request, xác thực, kiểm tra dữ liệu đầu vào và điều phối tới các route nghiệp vụ. Điểm vào là `backend/src/index.ts`.
- Tầng dữ liệu: PostgreSQL truy cập qua Prisma ORM. Schema dữ liệu được khai báo trong `backend/prisma/schema.prisma` (User, MiniGame, GameScore, Lesson, Badge...).

Bao quanh các tầng này là package kiểu dùng chung (`types`), cung cấp các định nghĩa TypeScript chia sẻ giữa frontend và backend.

### Sơ đồ thành phần cấp cao

```mermaid
flowchart TB
    subgraph Client["Frontend - Next.js 14 (App Router)"]
        UI["UI Layer<br/>React + Tailwind + Motion<br/>Zustand state"]
        Game["Game Engine<br/>Phaser.js 3.x mini games"]
    end

    subgraph Shared["Shared contracts"]
        Types["types/<br/>API & Game types"]
    end

    subgraph Server["Backend - Express.js (Node.js)"]
        MW["Middleware<br/>helmet · CORS · rate limit · cookie-parser"]
        Routes["Routes<br/>auth · games · progress"]
        Logic["Auth & Validation<br/>JWT + bcrypt · Zod"]
    end

    DB[("PostgreSQL")]

    UI ->|REST API / JSON| MW
    Game --> UI
    MW --> Routes
    Routes --> Logic
    Logic ->|Prisma ORM| DBTypes -.dùng chung.- UI
    Types -.dùng chung.- Routes
```

### Luồng điều khiển và dữ liệu

Một request điển hình đi qua các chặng sau ở backend, theo đúng thứ tự middleware được đăngký trong `backend/src/index.ts`:

1. Tầng bảo mật `helmet()` thiết lập các HTTP header an toàn.
2. CORS chỉ cho phép origin của frontend (`process.env.FRONTEND_URL`, mặc định `http://localhost:3000`) với `credentials: true`, phù hợp với cơ chế cookie.
3. Rate limiting giới hạn 100 request mỗi 15 phút cho mỗi IP, kèm thông điệp tiếng Việt khi vượt ngưỡng.
4. Request được định tuyến tới một trong ba nhóm route: `authRoutes`, `gamesRoutes`, `progressRoutes`.

Trong từng route, dữ liệu đầu vào được kiểm tra bằng các schema Zod trước khi chạm tới tầng dữ liệu. Ví dụ trong `backend/src/routes/auth.ts`, route đăng ký dùng middleware `validate(registerSchema)`; các schema này định nghĩa tại `backend/src/utils/validation.ts` (chẳng hạn `registerSchema`, `loginSchema`, `startGameSessionSchema`). Sau khi qua kiểm tra, route gọi Prisma Client để đọc/ghi PostgreSQL,ví dụ `prisma.user.findUnique(...)` để chống trùng email.

Xác thực dựa trên JWT. Logic ký token, băm mật khẩu bằng bcrypt và middleware `authenticateToken` đặt tại `backend/src/utils/auth.ts`. File này áp dụng nguyên tắc fail-fast: ở môi trường production, nếu `JWT_SECRET` thiếu hoặc còn để giá trị mặc định không an toàn, server sẽ ném lỗi ngay khi khởi động thay vì chạy với cấu hình yếu.

Ở phía client, frontend gọi REST API và nhận về JSON. Trạng thái phiên chơi và tương tác gameplay nằm trong tầng Phaser.js; kết quả (điểm số, tiến độ) được gửi lên backend qua các route `games` và `progress` để lưu trữ.

### Các quyết định thiết kế chính

Monorepo với workspaces được chọn để gom frontend, backend và kiểu dữ liệu dùng chung vào một repo, giúp đồng bộ hợp đồng API. Root `package.json` cung cấp các script điều phối như `dev` (chạy song frontend và backend bằng `concurrently`), `build`, và nhóm script `prisma:*` ủy quền xuống backend.

TypeScript strict mode được bật ở cả hai phía. `backend/tsconfig.json` đặt `"strict": true` kèm `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`; `frontend/tsconfig.json` cũng bật `strict` và dùng path alias (`@/components/*`, `@/lib/*`, `@/types/*`) để import gọn gàng. Lựa chọn này nhất quán với định hướng ưu tiên sản phẩm dễ bảo trì nêu trong `guide.md`.

Tách game engine khỏi UI là một quyết định có chủ đích: Phaser.js đảm nhận gameplay 2D đòi hỏi vòng lặp render riêng, trong khi React/Next.js lo phần điều hướng, layout và các thành phần UI tĩnh hơn. Cách tách này giữ cho mỗi tầng tập trung vào đúng việc của nó.

Validation tập trung bằng Zod ở backend đảm bảo mọi dữ liệu trước khi vào database đều được kiểm tra, với thông điệp lỗi thân thiện bằng tiếng Việt — phù hợp đối tượng người dùng là trẻ em và phụ huynh. Kết hợp với Prisma ORM, tầng dữ liệu có ranh giới rõ ràng và truy vấn được sinh kiểu an toàn.

Về mặt vận hành mặc định, frontend chạy ở cổng 3000 còn backend ở cổng 3001 (`const PORT = process.env.PORT || 3001`), giữ hai tiến trình độc lập trong quá trình phát triển.
