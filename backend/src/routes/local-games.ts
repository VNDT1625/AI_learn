import { Router, Request, Response } from 'express';
import { buildBestMapImageUrl } from '../utils/googleMaps';
import { analyzePlaceWithGemini, SelectedPlace } from '../utils/gemini';

const router = Router();

type AnalyzePlaceBody = SelectedPlace;

function normalizeNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function sanitizeText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 180) : undefined;
}

function normalizePlace(body: AnalyzePlaceBody): SelectedPlace {
  return {
    lat: normalizeNumber(body.lat),
    lng: normalizeNumber(body.lng),
    address: sanitizeText(body.address),
    placeName: sanitizeText(body.placeName),
  };
}

function hasUsablePlace(place: SelectedPlace): boolean {
  const hasCoordinates = typeof place.lat === 'number' && typeof place.lng === 'number';
  return hasCoordinates || Boolean(place.address) || Boolean(place.placeName);
}

router.post('/analyze-place', async (req: Request<{}, {}, AnalyzePlaceBody>, res: Response) => {
  try {
    const place = normalizePlace(req.body ?? {});

    if (!hasUsablePlace(place)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_PLACE',
          message: 'Vui lòng nhập địa chỉ, tên địa điểm hoặc tọa độ hợp lệ.',
        },
      });
    }

    const backgroundImageUrl = buildBestMapImageUrl(place);
    const { analysis, source } = await analyzePlaceWithGemini(place, backgroundImageUrl);

    return res.json({
      scene: {
        id: `local-${Date.now()}`,
        place,
        backgroundImageUrl,
        source,
        analysis,
      },
      cached: false,
    });
  } catch (error) {
    console.error('Local game analyze-place error:', error);
    return res.status(500).json({
      error: {
        code: 'LOCAL_GAME_FAILED',
        message: 'Chưa thể tạo game từ địa điểm này. Vui lòng thử lại sau.',
      },
    });
  }
});

export default router;
