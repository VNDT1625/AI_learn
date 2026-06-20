# Design - Local Map Gemini Game

## 1. Tổng quan kiến trúc

Tính năng được triển khai theo mô hình an toàn:

```txt
Frontend /local-game
  -> Backend /api/local-games/analyze-place
    -> Google Maps URL Builder
    -> Gemini Vision Service hoặc Fallback Generator
    -> Normalize/Safety layer
  -> Frontend LocalGameScene renderer
```

Không API key nào xuất hiện ở frontend. Frontend chỉ gửi địa điểm và nhận scene đã chuẩn hóa.

## 2. Frontend modules

### Files mới

```txt
frontend/types/local-game.ts
frontend/components/LocalGameBuilder.tsx
frontend/components/LocalGameScene.tsx
frontend/app/local-game/page.tsx
```

### Files sửa

```txt
frontend/lib/api.ts
frontend/app/games/page.tsx
```

### Trách nhiệm

- `LocalGameBuilder`: form chọn địa điểm, geolocation, loading/error state, gọi API.
- `LocalGameScene`: render background, nhân vật, motion/dialogue, câu hỏi, feedback.
- `/local-game`: page shell.
- `/games`: thêm card/link tạo game từ nơi bé sống.

## 3. Backend modules

### Files mới

```txt
backend/src/routes/local-games.ts
backend/src/utils/googleMaps.ts
backend/src/utils/gemini.ts
```

### Files sửa

```txt
backend/src/index.ts
backend/.env.example
```

### Trách nhiệm

- `googleMaps.ts`: tạo Static Map URL và Street View URL từ lat/lng/address.
- `gemini.ts`: phân tích ảnh/ngữ cảnh với Gemini nếu có API key; fallback nếu thiếu/lỗi.
- `local-games.ts`: validate request, gọi service, trả scene.

## 4. Data contracts

```ts
export type SelectedPlace = {
  lat?: number;
  lng?: number;
  address?: string;
  placeName?: string;
};

export type LocalGameQuestion = {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
};

export type LocalGameMotion =
  | "wave"
  | "walk"
  | "point"
  | "warn"
  | "celebrate"
  | "thinking";

export type GeminiPlaceAnalysis = {
  sceneType:
    | "school_gate"
    | "crosswalk"
    | "intersection"
    | "park"
    | "bus_stop"
    | "street"
    | "unknown";
  summary: string;
  childPerspective: string;
  visibleObjects: string[];
  trafficRisks: string[];
  safeActions: string[];
  lessonTitle: string;
  lessonObjective: string;
  questions: LocalGameQuestion[];
  motionPlan: {
    character: string;
    motion: LocalGameMotion;
    text: string;
  }[];
};

export type GeneratedLocalGameScene = {
  id: string;
  place: SelectedPlace;
  backgroundImageUrl?: string;
  source: "gemini" | "fallback";
  analysis: GeminiPlaceAnalysis;
};
```

## 5. API

### POST `/api/local-games/analyze-place`

Request:

```json
{
  "lat": 10.762,
  "lng": 106.682,
  "address": "Cổng trường ABC",
  "placeName": "Trường ABC"
}
```

Response:

```json
{
  "scene": {
    "id": "local-...",
    "place": {},
    "backgroundImageUrl": "...",
    "source": "fallback",
    "analysis": {}
  },
  "cached": false
}
```

## 6. Gemini prompt strategy

Gemini phải được yêu cầu trả JSON thuần, giới hạn nội dung phù hợp trẻ em:

- Không mô tả tai nạn nặng.
- Không tạo hướng dẫn nguy hiểm.
- Luôn khuyến khích quan sát, dừng lại, hỏi người lớn.
- Tối đa 3 câu hỏi trong MVP.

## 7. Fallback strategy

Nếu thiếu `GOOGLE_MAPS_API_KEY`, dùng background gradient/template.
Nếu thiếu `GEMINI_API_KEY`, tạo bài học fallback dựa trên address/lat/lng.
Nếu Gemini lỗi/timeout/JSON invalid, trả fallback scene thay vì fail request.

## 8. Production extension points

- Cache theo `placeId` hoặc rounded lat/lng.
- Rate limit theo IP/user.
- Async job queue cho Gemini cold calls.
- DB persistence cho generated scenes.
- Observability: latency, error rate, API cost.
