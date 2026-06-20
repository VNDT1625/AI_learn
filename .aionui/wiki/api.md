# api

Backend của Traffic Kids là một REST API được xây dựng trên Express.js (`backend/src/index.ts`), đóng vai trò là bề mặt giao tiếp chính giữa frontend Next.js và cơ sở dữ liệu PostgreSQL thông qua Prisma. Toàn bộ logic nghiệp vụ được phơi bày qua các route HTTP, còn frontend tiêu thụ chúng để xác thực người dùng, chạy phiên chơi game và lưu tiến độ.

### Khởi tạoứng dụng và middleware

Điểm vào của server là `backend/src/index.ts`. File này tạo một instance Express và gắn các lớp middleware bảo vệ trước khi định tuyến request:

- `helmet()` — thiết lập các HTTP header an toàn.
- `cors(corsOptions)` — chỉ cho phép origin là `FRONTEND_URL` (mặc định `http://localhost:3000`) và bật `credentials: true` để hỗ trợ cookie.
- `rateLimit` — giới hạn 100 request mỗi 15 phút cho mỗi IP, kèm thông báo lỗi tiếng Việt khi vượt ngưỡ.
- `cookieParser()` — đọc cookie cho luồng xác thực.

Sau lớp middleware, ba nhóm route được import và gắn vào ứng dụng:

```ts
import authRoutes from './routes/auth';
import gamesRoutes from './routes/games';
import progressRoutes from './routes/progress';
```

Mỗi nhóm tương ứng với một miền nghiệp vụ riêng: xác thực, mini game, và tiến độ người chơi.

### Sơ đồ luồng request

```mermaid
flowchart LR
    FE["Frontend Next.js<br/>(app/, lib/)"] -->|HTTP + cookie| MW["Express middleware<br/>helmet · cors · rateLimit · cookieParser"]
    MW --> AUTH["routes/auth"]
    MW --> GAMES["routes/games"]
    MW --> PROG["routes/progress"]
    AUTH --> PRISMA["Prisma Client"]
    GAMES --> PRISMA
    PROG --> PRISMA
    PRISMA --> DB[("PostgreSQL")]
```

### Nhóm route xác thực (`backend/src/routes/auth.ts`)

Đây là nhóm route đã được xác nhận đầy đủ trong code, với tiền tố `/api/auth`. Router dùng `express.Router()` và một `PrismaClient` để truy cập bảng `User`.

Endpoint xác nhận trong code:

- `POST /api/auth/register` — đăng ký tài khoản mới. Route áp dụng middleware `validate(registerSchema)` trước khi xử lý, kiểm tra email đã tồn tại chưa (`prisma.user.findUnique`), băm mật khẩu bằng `hashPassword`, rồi tạo user mới. Nếu email trùng, trả về lỗi `VALIDATION_ERROR` với HTTP 400 và thông báo "Email đã được sử dụng".

Nhóm route này còn import `loginSchema`, `comparePassword`, `generateToken` và `authenticateToken`, cho thấy luồng đăng nhập cũng nằm trong cùng router: xác thực thông tin đăng nhập, so khớp mật khẩu đã băm và phát hành JWT.

Định dạng lỗi trả về theo một cấu trúc thống nhất, lồng dưới khóa `error`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email đã được sử dụng",
    "details": { "field": "email" }
  }
}
```

### Các tiệních hỗ trợ route

### Xác thực và JWT (`backend/src/utils/auth.ts`)

File này cung cấp các hàm dùng chung cho mọi route cần bảo vệ:

- `generateToken` — phát hành JWT, ký bằng `JWT_SECRET` với thời hạn `JWT_EXPIRES_IN` (mặc định `7d`).
- `hashPassword` / `comparePassword` — băm và đối chiếu mật khẩu qua `bcryptjs`.
- `authenticateToken` — middleware Express dùng để chặn các route yêu cầu đăng nhập.

Đáng chú ý về mặt bảo mật: code "fail fast" trong môi trường production nếu `JWT_SECRET` bị thiếu hoặc còn đểở giá trị mặc định không an toàn, nó sẽ ném lỗi ngay khi khởi động. Ở môi trường phát triển, hệ thống dùng một secret dự phòng kèm cảnh báo trên console.

#### Kiểm tra dữ liệu đầu vào (`backend/src/utils/validation.ts`)

Mọi payload được kiểm tra bằng Zod thông qua middleware `validate`. Các schema định nghĩa sẵn cũng phảnánh hình dạng API của từng miền:

| Schema | Trường | Dùng cho |
|---|---|---|
| `registerSchema` | `name`, `email`, `password`, `role?` (`PLAYER \| `GUARDIAN` \| `ADMIN`) | Đăng ký |
| `loginSchema` | `email`, `password` | Đăng nhập |
| `startGameSessionSchema` | `game_id` (UUID) | Bắt đầu phiên chơi |
| `completeGameSessionSchema` | `score` (0–100, số nguyên), `completed_at` (datetime) | Kết thúc phiên chơi |
| `createGameSchema` | (schema quản trị mini game) | Tạo mini game (Admin) |

Các thông báo lỗi đều viết bằng tiếng Việt thân thiện,ví dụ "Mật khẩu phải có ít nhất 8 ký tự" hay "Điểm tối đa là 100".

### Nhóm route game và tiến độ

Hai nhóm route còn lại được gắn từ `backend/src/index.ts` là `gamesRoutes` (`./routes/games`) và `progressRoutes` (`./routes/progress`). Dựa trên các schema xác thực tương ứng, có thể thấy rõ vai trò của chúng:

- Route game phục vụ vòng đời một `Game_Session`: bắt đầu một phiên với `game_id` (`startGameSessionSchema`) và kết thúc với `score` cùng `completed_at` (`completeGameSessionSchema`). `createGameSchema` phục vụ thao tác quản trị nội dung mini game dành cho `Admin`.
- Route tiến độ phục vụ việc đọc và ghi `Progress` của `Player`, là dữ liệu mà `Guardian` (phụ huynh/giáo viên) có thể xem để theo dõi.

Lưu ý: tôi xác nhận được tiền tố `/api/auth` từ comment trong `backend/src/routes/auth.ts`, còn đường dẫn cụ thể của các route game và progress nằm trong phần file chưa được trích dẫn ở đây, nên tôi không khẳng định path chính xác của chúng.

### Ai gọi API

Frontend Next.js (`frontend/`, theo `frontend/package.json`) là phía tiêu thụ chính. Các trang trong `app/` và tiện ích trong `lib/` gọi đến backend qua HTTP kèm cookie xác thực. Các kiểu dữ liệu trao đổi được chia sẻ qua package `types/` (`types/api.ts`, `types/game.ts`), giúp hợp đồng API giữa frontend và backend đồng nhất về mặt TypeScript. Ba nhóm người dùng nghiệp vụ tương tác qua bề mặt này: `Player` (trẻ 6–11 tuổi) chơi game và tích lũy điểm, `Guardian` xem tiến độ, và `Admin` quản lý nội dung mini game.
