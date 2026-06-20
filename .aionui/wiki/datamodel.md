# dataModel

Mô hình dữ liệu của Traffic Kids được định nghĩa hoàn toàn ở backend bằng Prisma ORM, với file lược đồ trung tâm là `backend/prisma/schema.prisma`. Theo `IMPLEMENTATION_STATUS.md`, lược đồ này gồm 7 model, được sinh ra dưới dạng PostgreSQL tables và cũng phản chiếu sang các kiểu TypeScript chia sẻ trong `types/` để frontend và backend dùng chung hợp đồng dữ liệu.

### Các thực thể chính

Dưới đây là các thực thể được xác nhận trực tiếp từ `backend/prisma/schema.prisma` và bảng thuật ngữ trong `.kiro/specs/traffic-kids-education-app/requirements.md`:

- User — tài khoản người dùng, có trường phân quyền theo enum Role.
- MiniGame — một trong các mini game của game hub (Đèn Xanh, Nhìn Trái Phải, Đội Mũ, Biển Báo, Đường Đến Trường).
- GameScore — điểm số mà người dùng đạt được khi chơi một MiniGame.
- Lesson — bài học giáo dục giao thông hiển thị sau mỗi lượt chơi.
- Badge — huy hiệu thành tích người dùng nhận được.

> Lưu ý: `IMPLEMENTATION_STATUS.md`ghi nhận tổng cộng 7 model, nhưng phần liệt kê trong tài liệu bị cắt sau Badge nên hai model còn lại không được nêu tên rõ ràng trong nguồn đã kiểm chứng. Phần này chỉ mô tả 5 model được xác nhận chắc chn.

### Vai trò người dùng (Role enum)

Phân quyền của `User` dựa trên một enum được phảnánh nhất quán trong tầng kiểm tra dữ liệu. Trong `backend/src/utils/validation.ts`, `registerSchema` ràng buộc trường `role` vào ba giá trị:

```ts
role: z.enum(['PLAYER', 'GUARDIAN', 'ADMIN']).optional(),
```

Ánh xạ sang bảng thuật ngữ trong `requirements.md`:

- PLAYER — trẻ em từ 6-11 tuổi sử dụng ứng dụng.
- GUARDIAN — giáo viên hoặc phụ huynh giám sát tiến độ của người chơi.
- ADMIN — quản trị viên quản lý nội dung và dữ liệu.

### Các trường vàràng buộc đã xác nhận

Một số trường và ràng buộc của model có thể được xác nhận gián tiếp qua các Zod schema trong `backend/src/utils/validation.ts`, là tầng validate trước khi dữ liệu đi vào Prisma:

- User: `name` (2-50 ký tự), `email` (định dạng email hợp lệ, tối đa 255 ký tự, là duy nhất — `auth.ts` dùng `prisma.user.findUnique({ where: { email } })`), mật khẩu được lưu dưới dạng hash (`password_hash` sinh từ `hashPassword`), và `role`.
- MiniGame: được tham chiếu qua `game_id` dạng UID trong `startGameSessionSchema` (`z.string().uuid(...)`), cho thấy khóa chính của MiniGame là UUID.
- GameScore: trường `score` là số nguyên trong khoảng0-100 và có thời điểm hoàn thành `completed_at` dạng datetime, theo `completeGameSessionSchema`.

### Quan hệ giữa các thực thể

Dựa trên bảng thuật ngữ và luồng nghiệp vụ được mô tả trong `requirements.md` (một lượt chơi tạo ra Score và Star, Leson hiển thị sau mỗi Game_Session, Progress theo dõi mức hoàn thành các Mini_Game của Player), các quan hệ chính như sau:

```mermaid
erDiagram
    User||--o{ GameScore : "ghi nhận điểm"
    MiniGame ||--o{ GameScore : "được chơi trong"
    MiniGame ||--o{ Lesson : "kèm bài học"
    User }o--o{ Badge : "nhận được"

    User {
        uid id PK
        string name
        string email UK
        string password_hash
        Role role
    }
    MiniGame {
        uuid id PK}
    GameScore {
        int score
        datetime completed_at
    }
    Lesson {
        uid id PK
    }
    Badge {
        uuid id PK
    }
```

Trong sơ đồ trên, các trường được liệt kê là những trường đã được xác nhận từ schema validation và logic xác thực; những trường khác của từng model tồn tại trong `backend/prisma/schema.prisma` nhưng không nằm trong các trích đoạn đã kiểm chứng nên không được liệt kê ở đây để tránh suy đoán.

### Chia sẻ kiểu dữ liệu giữa các tầng

Mô hình dữ liệu không chỉ sống ở database. Workspace `types/` (khai báo trong `package.json` gốc) export các kiểu dùng chung qua `types/index.ts`:

```ts
export * from './api';
export * from './game';
```

Ngoài ra còn có package `@traffic-kids/shared` với điểm vào `shared/src/index.ts`, tổ chức kiểu theo từng nhóm thực thể tương ứng với mô hình dữ liệu: `user`, `game`, `progress`, `traffic-sign`, và `api`. Cách tách này giúp các định nghĩa thực thể (User, Game, Progress, Traffic Sign) được dùng nhất quán giữa frontend Next.js và backend Express, giảm sai lệch hợp đồng dữ liệu giữa hai tầng.
