# Requirements - Local Map Gemini Game

## 1. Mục tiêu

Xây dựng chức năng cho phép người dùng chọn một địa điểm thật trên bản đồ, hệ thống lấy ảnh/ngữ cảnh từ Google Maps, dùng Gemini phân tích môi trường, sau đó tạo một mini game/bài học giáo dục cá nhân hóa với nhân vật và motion có sẵn.

Mục tiêu giáo dục: dạy trẻ kỹ năng an toàn giao thông và quan sát môi trường trong chính bối cảnh sống quen thuộc của trẻ.

## 2. User stories

### US-01: Chọn địa điểm
Là phụ huynh/trẻ, tôi muốn chọn một địa điểm bằng tọa độ, địa chỉ hoặc vị trí hiện tại để tạo bài học từ môi trường thật.

Acceptance criteria:
- Có trang nhập/chọn địa điểm.
- Có thể nhập tên địa điểm/địa chỉ.
- Có thể nhập lat/lng thủ công.
- Có thể dùng geolocation nếu trình duyệt cho phép.
- UI không crash nếu thiếu quyền vị trí.

### US-02: Tạo game từ địa điểm
Là người dùng, tôi muốn bấm nút tạo game để hệ thống sinh ra một bài học tương tác.

Acceptance criteria:
- Frontend gọi backend route phân tích địa điểm.
- Backend trả về scene dùng được dù thiếu API key.
- Scene có tiêu đề, tóm tắt bối cảnh, hành động an toàn, câu hỏi và giải thích.

### US-03: Gemini phân tích ảnh Google Map/Street View
Là hệ thống, tôi muốn gửi ảnh/ngữ cảnh địa điểm cho Gemini để AI nhận biết rủi ro và tạo bài học phù hợp.

Acceptance criteria:
- Có service Gemini riêng ở backend.
- Không gọi Gemini trực tiếp từ frontend.
- Có fallback khi thiếu GEMINI_API_KEY hoặc Gemini lỗi.
- Output được chuẩn hóa về JSON an toàn.

### US-04: Render mini game cá nhân hóa
Là trẻ em, tôi muốn thấy nhân vật, bối cảnh và câu hỏi dễ hiểu để học trực tiếp từ môi trường quen thuộc.

Acceptance criteria:
- Có background map/street view hoặc fallback background.
- Có ít nhất 1 nhân vật/mascot.
- Có motion/dialogue theo từng bước.
- Có ít nhất 3 câu hỏi.
- Có feedback đúng/sai nhẹ nhàng.

## 3. Non-functional requirements

- Phù hợp trẻ 6-11 tuổi.
- Không mô tả tai nạn nghiêm trọng, máu me, nội dung gây sợ hãi.
- Không gửi dữ liệu cá nhân trẻ em cho Gemini.
- API key chỉ nằm ở backend.
- Có fallback để demo offline/mock.
- Có cấu trúc sẵn để nâng cấp cache, rate limit, async jobs.

## 4. Out of scope MVP

- AR/camera realtime.
- Multiplayer.
- Lưu scene dài hạn vào database.
- Google Maps interactive picker hoàn chỉnh nếu chưa có frontend key.
- Motion engine 3D phức tạp.
