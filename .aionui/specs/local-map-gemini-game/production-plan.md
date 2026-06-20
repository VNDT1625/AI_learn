# Production Plan - Local Map Gemini Game

## 1. Production goals

Nâng MVP thành tính năng ổn định, nhanh, an toàn dữ liệu vị trí trẻ em, có kiểm soát chi phí Google/Gemini API và có khả năng mở rộng.

## 2. Phased rollout

### Stage A - MVP internal
- Fallback scene hoạt động không cần key.
- Backend route sync.
- Manual test trên vài địa điểm.

### Stage B - AI beta
- Bật Gemini thật cho internal users.
- Giới hạn quota theo IP/user.
- Log latency/error nhưng không log địa chỉ đầy đủ.

### Stage C - Production
- Cache + rate limit.
- Async jobs cho request lạnh.
- Street View/Static Map fallback đầy đủ.
- Monitoring API cost.

## 3. Performance budget

MVP:
- Fallback generation: dưới 1 giây.
- Gemini sync cold call: mục tiêu dưới 15 giây.
- Frontend không block UI; luôn có loading state.

Production:
- Job accepted: dưới 500ms.
- Cached scene: dưới 300ms.
- AI cold result: dưới 10-15s hoặc async poll.
- Initial page load `/local-game`: dưới 2s trên mạng ổn định.

## 4. Caching strategy

Cache key ưu tiên:

```txt
placeId nếu có
else round(lat, 5):round(lng, 5)
else normalized address hash
```

TTL đề xuất:
- Static scene: 1-7 ngày.
- Failed Gemini result: 5-15 phút.

Không cache dữ liệu định danh trẻ em cùng tọa độ.

## 5. Privacy and child safety

- Không gửi tên trẻ, tuổi cụ thể, thông tin cá nhân cho Gemini.
- Làm tròn tọa độ khi cache/log.
- Không log full address kèm user id.
- Không hiển thị địa chỉ chính xác trong scene nếu không cần.
- Prompt yêu cầu nội dung nhẹ nhàng, tích cực, không mô tả tai nạn chi tiết.
- Nếu AI output không đạt safety, dùng fallback.

## 6. Cost controls

- Backend-only API calls.
- Rate limit theo user/IP.
- Cache địa điểm phổ biến.
- Resize/compress ảnh trước khi gửi Gemini ở phase sau.
- Giới hạn số câu hỏi, motion, tokens output.

## 7. Reliability plan

Fallback chain:

```txt
Street View image
  -> Static Map image
  -> Template background by scene type
  -> Generic safe street background
```

AI chain:

```txt
Gemini valid JSON
  -> Gemini text repair/parse attempt
  -> deterministic fallback analysis
```

## 8. Observability

Metrics cần theo dõi:
- API latency p50/p95.
- Gemini success/error rate.
- Google image availability.
- Cache hit rate.
- Cost per generated scene.
- Frontend error rate.

Logs không chứa dữ liệu vị trí nhạy cảm ở độ chính xác cao.

## 9. Test strategy

### Backend
- Valid lat/lng.
- Address-only request.
- Empty request reject/fallback rõ ràng.
- Missing API keys.
- Gemini timeout.
- Invalid Gemini JSON.

### Frontend
- Manual flow nhập địa điểm.
- Geolocation allow/deny.
- Loading/error state.
- Answer correct/wrong.
- Responsive mobile.

### Production readiness
- Load test route cache hit.
- Timeout test cold Gemini.
- API key absent/misconfigured test.

## 10. Security checklist

- API keys không nằm frontend bundle.
- CORS chỉ cho origin hợp lệ khi deploy.
- Request body size limit.
- Rate limit.
- Input validation.
- Không lưu/log dữ liệu vị trí quá mức cần thiết.
