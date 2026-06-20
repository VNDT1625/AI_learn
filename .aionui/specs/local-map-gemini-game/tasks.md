# Tasks - Local Map Gemini Game

## Phase 1 - MVP end-to-end

- [x] 1. Tạo types local game
  - File: `frontend/types/local-game.ts`
  - Thêm `SelectedPlace`, `LocalGameQuestion`, `LocalGameMotion`, `GeminiPlaceAnalysis`, `GeneratedLocalGameScene`.
  - Acceptance: TypeScript import được từ frontend components.

- [x] 2. Tạo Google Maps utility
  - File: `backend/src/utils/googleMaps.ts`
  - Implement `buildStaticMapUrl`, `buildStreetViewUrl`.
  - Acceptance: không crash khi thiếu API key; trả undefined hoặc fallback hợp lệ.

- [x] 3. Tạo Gemini/fallback utility
  - File: `backend/src/utils/gemini.ts`
  - Implement `analyzePlaceWithGemini` và fallback generator.
  - Acceptance: thiếu `GEMINI_API_KEY` vẫn trả scene analysis đủ 3 câu hỏi.

- [x] 4. Tạo backend route local-games
  - File: `backend/src/routes/local-games.ts`
  - Route `POST /analyze-place`.
  - Acceptance: validate input cơ bản; trả `{ scene, cached }`.

- [x] 5. Gắn route vào backend app
  - File: `backend/src/index.ts`
  - Mount `/api/local-games`.
  - Acceptance: route reachable khi backend chạy.

- [x] 6. Cập nhật env example
  - File: `backend/.env.example`
  - Thêm `GOOGLE_MAPS_API_KEY`, `GEMINI_API_KEY`.
  - Acceptance: developer biết cần key nào cho production.

- [x] 7. Tạo frontend API client
  - File: `frontend/lib/api.ts`
  - Implement `analyzeLocalPlace`.
  - Acceptance: component gọi API qua một hàm duy nhất.

- [x] 8. Tạo LocalGameScene
  - File: `frontend/components/LocalGameScene.tsx`
  - Render background, summary, risks, safe actions, questions, feedback.
  - Acceptance: scene fallback render đẹp, không cần API key.

- [x] 9. Tạo LocalGameBuilder
  - File: `frontend/components/LocalGameBuilder.tsx`
  - Form nhập địa điểm, lat/lng, geolocation, submit/loading/error.
  - Acceptance: user tạo scene được từ form.

- [x] 10. Tạo page `/local-game`
  - File: `frontend/app/local-game/page.tsx`
  - Acceptance: truy cập được page mới.

- [x] 11. Gắn link từ `/games`
  - File: `frontend/app/games/page.tsx`
  - Acceptance: có CTA/card dẫn tới local game.

- [ ] 12. Kiểm tra build/type cơ bản
  - Chạy kiểm tra phù hợp với package scripts.
  - Acceptance: phần mới không tạo lỗi TypeScript rõ ràng.

## Phase 2 - Gemini thật

- [ ] Gửi ảnh URL/base64 vào Gemini Vision.
- [ ] Parse JSON nghiêm ngặt.
- [ ] Safety post-processing.
- [ ] Timeout + fallback.

## Phase 3 - Map picker thật

- [ ] Google Maps JS picker.
- [ ] Place autocomplete.
- [ ] Street View availability check.
- [ ] Better map preview.

## Phase 4 - Production hardening

- [ ] Cache theo placeId/rounded lat-lng.
- [ ] Rate limit.
- [ ] Async job queue.
- [ ] DB persistence.
- [ ] Observability/logging.
- [ ] Load/performance testing.
