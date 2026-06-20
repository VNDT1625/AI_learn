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

export type LocalGameMotion = "wave" | "walk" | "point" | "warn" | "celebrate" | "thinking";

export type GeminiPlaceAnalysis = {
  sceneType: "school_gate" | "crosswalk" | "intersection" | "park" | "bus_stop" | "street" | "unknown";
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

export function createFallbackPlaceAnalysis(place: SelectedPlace): GeminiPlaceAnalysis {
  const locationLabel = place.placeName || place.address || "địa điểm bé chọn";

  return {
    sceneType: "street",
    lessonTitle: `Nhiệm vụ an toàn tại ${locationLabel}`,
    lessonObjective: "Bé biết quan sát xung quanh, dừng lại đúng lúc và nhờ người lớn hỗ trợ khi qua đường.",
    summary: `Đây là bối cảnh học tập được tạo từ ${locationLabel}. Bé sẽ cùng nhân vật quan sát đường, tìm điểm an toàn và chọn hành động đúng.`,
    childPerspective: "Con đang đứng ở một nơi quen thuộc. Trước khi di chuyển, con cần nhìn trái, nhìn phải, lắng nghe âm thanh xe và đi cùng người lớn.",
    visibleObjects: ["đường đi", "vỉa hè", "xe cộ", "biển báo hoặc điểm cần quan sát"],
    trafficRisks: [
      "Xe có thể đi tới nhanh từ hai phía.",
      "Một số góc nhìn có thể bị che khuất.",
      "Bé dễ mất tập trung nếu vừa đi vừa nhìn đồ chơi hoặc điện thoại.",
    ],
    safeActions: [
      "Dừng lại ở mép đường hoặc nơi an toàn.",
      "Nhìn trái, nhìn phải rồi nhìn trái thêm lần nữa.",
      "Đi cùng người lớn khi cần băng qua đường.",
      "Chỉ qua đường ở nơi có vạch qua đường, đèn tín hiệu hoặc điểm được phép.",
    ],
    questions: [
      {
        question: "Trước khi băng qua đường, bé nên làm gì đầu tiên?",
        options: ["Chạy thật nhanh", "Dừng lại và quan sát", "Nhắm mắt đi theo bạn"],
        correctAnswer: "Dừng lại và quan sát",
        explanation: "Dừng lại giúp bé có thời gian nhìn xe và chọn lúc an toàn hơn.",
      },
      {
        question: "Nếu xe đang tới gần, bé nên chọn hành động nào?",
        options: ["Chờ xe đi qua", "Vẫy tay rồi chạy", "Đi ngay vì mình nhỏ"],
        correctAnswer: "Chờ xe đi qua",
        explanation: "Chờ xe đi qua và đi cùng người lớn là cách an toàn hơn.",
      },
      {
        question: "Khi không chắc có an toàn hay không, bé nên làm gì?",
        options: ["Tự quyết định thật nhanh", "Hỏi hoặc đi cùng người lớn", "Đi theo người lạ"],
        correctAnswer: "Hỏi hoặc đi cùng người lớn",
        explanation: "Người lớn đáng tin cậy có thể giúp bé quan sát và qua đường đúng cách.",
      },
    ],
    motionPlan: [
      { character: "Mascot", motion: "wave", text: "Chào bé! Mình sẽ cùng con khám phá nơi này thật an toàn nhé." },
      { character: "Mascot", motion: "point", text: "Hãy nhìn quanh: đường ở đâu, xe có tới không, mình đứng ở vị trí có an toàn không?" },
      { character: "Mascot", motion: "thinking", text: "Nếu chưa chắc chắn, con hãy dừng lại và hỏi người lớn nhé." },
      { character: "Mascot", motion: "celebrate", text: "Tuyệt vời! Con đang học cách quan sát môi trường sống của chính mình." },
    ],
  };
}

function extractJson(text: string): GeminiPlaceAnalysis | null {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;

  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Partial<GeminiPlaceAnalysis>;
    if (!parsed.lessonTitle || !parsed.summary || !Array.isArray(parsed.questions)) return null;

    return {
      sceneType: parsed.sceneType ?? "unknown",
      lessonTitle: parsed.lessonTitle,
      lessonObjective: parsed.lessonObjective ?? "Bé học cách quan sát môi trường và chọn hành động an toàn.",
      summary: parsed.summary,
      childPerspective: parsed.childPerspective ?? "Con cần dừng lại, quan sát và hỏi người lớn khi chưa chắc chắn.",
      visibleObjects: Array.isArray(parsed.visibleObjects) ? parsed.visibleObjects.slice(0, 6) : [],
      trafficRisks: Array.isArray(parsed.trafficRisks) ? parsed.trafficRisks.slice(0, 5) : [],
      safeActions: Array.isArray(parsed.safeActions) ? parsed.safeActions.slice(0, 5) : [],
      questions: parsed.questions.slice(0, 3).filter((question) =>
        question.question &&
        Array.isArray(question.options) &&
        question.options.length >= 2 &&
        question.correctAnswer &&
        question.explanation,
      ),
      motionPlan: Array.isArray(parsed.motionPlan) ? parsed.motionPlan.slice(0, 4) : [],
    };
  } catch {
    return null;
  }
}

async function fetchImageAsBase64(imageUrl: string): Promise<{ mimeType: string; data: string } | null> {
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return { mimeType: contentType.split(";")[0], data: buffer.toString("base64") };
  } catch {
    return null;
  }
}

function buildPlaceAnalysisPrompt(place: SelectedPlace): string {
  const locationLabel = place.placeName || place.address || "địa điểm bé chọn";

  return `Bạn là chuyên gia giáo dục an toàn giao thông cho trẻ 6-11 tuổi.\n\nHãy phân tích ảnh Google Map/Street View của địa điểm: ${locationLabel}.\nTạo một bối cảnh game học tập từ góc nhìn của trẻ. Nội dung phải nhẹ nhàng, tích cực, không mô tả tai nạn chi tiết, không khuyến khích trẻ tự qua đường nguy hiểm, luôn nhắc đi cùng người lớn khi cần.\n\nChỉ trả về JSON thuần theo schema:\n{\n  "sceneType": "school_gate|crosswalk|intersection|park|bus_stop|street|unknown",\n  "summary": "...",\n  "childPerspective": "...",\n  "visibleObjects": ["..."],\n  "trafficRisks": ["..."],\n  "safeActions": ["..."],\n  "lessonTitle": "...",\n  "lessonObjective": "...",\n  "questions": [\n    { "question": "...", "options": ["...", "...", "..."], "correctAnswer": "...", "explanation": "..." }\n  ],\n  "motionPlan": [\n    { "character": "Mascot", "motion": "wave|walk|point|warn|celebrate|thinking", "text": "..." }\n  ]\n}\n\nGiới hạn: tối đa 3 câu hỏi, tối đa 5 rủi ro, tối đa 5 hành động an toàn.`;
}

type AiSource = "gemini" | "openrouter" | "fallback";

async function analyzeWithGemini(place: SelectedPlace, image: { mimeType: string; data: string }): Promise<GeminiPlaceAnalysis | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: buildPlaceAnalysisPrompt(place) },
            { inline_data: { mime_type: image.mimeType, data: image.data } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1800,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) return null;

  const json = await response.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = json.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("\n") ?? "";
  const parsed = extractJson(text);
  return parsed && parsed.questions.length > 0 ? parsed : null;
}

async function analyzeWithOpenRouter(place: SelectedPlace, image: { mimeType: string; data: string }): Promise<GeminiPlaceAnalysis | null> {
  const apiKey = process.env.OPENROUTER_API_KEY || process.env.NINEROUTER_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.OPENROUTER_BASE_URL || process.env.NINEROUTER_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");
  const model = process.env.OPENROUTER_MODEL || process.env.NINEROUTER_MODEL || "openai/gpt-4o-mini";

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL || "http://localhost:3000",
      "X-Title": process.env.OPENROUTER_APP_NAME || "AI Education Local Game",
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 1800,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: buildPlaceAnalysisPrompt(place) },
            { type: "image_url", image_url: { url: `data:${image.mimeType};base64,${image.data}` } },
          ],
        },
      ],
    }),
  });

  if (!response.ok) return null;

  const json = await response.json() as { choices?: { message?: { content?: string } }[] };
  const text = json.choices?.[0]?.message?.content ?? "";
  const parsed = extractJson(text);
  return parsed && parsed.questions.length > 0 ? parsed : null;
}

export async function analyzePlaceWithGemini(place: SelectedPlace, imageUrl?: string): Promise<{ analysis: GeminiPlaceAnalysis; source: AiSource }> {
  if (!imageUrl) {
    return { analysis: createFallbackPlaceAnalysis(place), source: "fallback" };
  }

  const image = await fetchImageAsBase64(imageUrl);
  if (!image) {
    return { analysis: createFallbackPlaceAnalysis(place), source: "fallback" };
  }

  try {
    const geminiAnalysis = await analyzeWithGemini(place, image);
    if (geminiAnalysis) {
      return { analysis: geminiAnalysis, source: "gemini" };
    }
  } catch {
    // Nếu Gemini lỗi, tiếp tục thử OpenRouter/9router fallback.
  }

  try {
    const openRouterAnalysis = await analyzeWithOpenRouter(place, image);
    if (openRouterAnalysis) {
      return { analysis: openRouterAnalysis, source: "openrouter" };
    }
  } catch {
    // Nếu OpenRouter/9router cũng lỗi, dùng nội dung fallback an toàn bên dưới.
  }

  return { analysis: createFallbackPlaceAnalysis(place), source: "fallback" };
}
