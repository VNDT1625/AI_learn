import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

const trafficSignSelect = {
    id: true,
    name: true,
    meaning: true,
    image_url: true,
    category: true,
    explanation_for_kids: true,
    related_game_id: true,
    created_at: true,
    updated_at: true,
    related_game: {
        select: {
            id: true,
            title: true,
            topic: true,
        },
    },
} as const;

// GET /api/traffic-signs - public list for learning/sign games
router.get('/', async (req: Request, res: Response) => {
    try {
        const { category, gameId } = req.query;

        const trafficSigns = await prisma.trafficSign.findMany({
            where: {
                ...(typeof category === 'string' && category.trim()
                    ? { category: category.trim() }
                    : {}),
                ...(typeof gameId === 'string' && gameId.trim()
                    ? { related_game_id: gameId.trim() }
                    : {}),
            },
            select: trafficSignSelect,
            orderBy: [{ category: 'asc' }, { name: 'asc' }],
        });

        return res.json({ traffic_signs: trafficSigns });
    } catch (error) {
        console.error('Get traffic signs error:', error);
        return res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Đã xảy ra lỗi khi lấy danh sách biển báo',
            },
        });
    }
});

// GET /api/traffic-signs/questions - simple randomized question set for traffic-sign game
router.get('/questions', async (req: Request, res: Response) => {
    try {
        const limitParam = Number(req.query.limit ?? 5);
        const limit = Number.isFinite(limitParam) ? Math.min(Math.max(Math.trunc(limitParam), 1), 10) : 5;

        const trafficSigns = await prisma.trafficSign.findMany({
            select: trafficSignSelect,
        });

        const shuffled = [...trafficSigns].sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, Math.min(limit, shuffled.length));

        const questions = selected.map((sign) => {
            const distractors = shuffled
                .filter((candidate) => candidate.id !== sign.id)
                .slice(0, 3)
                .map((candidate) => ({
                    id: candidate.id,
                    name: candidate.name,
                    meaning: candidate.meaning,
                    image_url: candidate.image_url,
                }));

            const options = [
                {
                    id: sign.id,
                    name: sign.name,
                    meaning: sign.meaning,
                    image_url: sign.image_url,
                },
                ...distractors,
            ].sort(() => Math.random() - 0.5);

            return {
                id: `question-${sign.id}`,
                prompt: `Biển báo "${sign.name}" có ý nghĩa gì?`,
                sign: {
                    id: sign.id,
                    name: sign.name,
                    image_url: sign.image_url,
                    category: sign.category,
                },
                options,
                correct_option_id: sign.id,
                explanation_for_kids: sign.explanation_for_kids,
            };
        });

        return res.json({ questions });
    } catch (error) {
        console.error('Get traffic sign questions error:', error);
        return res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Đã xảy ra lỗi khi tạo câu hỏi biển báo',
            },
        });
    }
});

// GET /api/traffic-signs/:id - public detail
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const trafficSign = await prisma.trafficSign.findUnique({
            where: { id: req.params.id },
            select: trafficSignSelect,
        });

        if (!trafficSign) {
            return res.status(404).json({
                error: {
                    code: 'NOT_FOUND',
                    message: 'Không tìm thấy biển báo này',
                },
            });
        }

        return res.json({ traffic_sign: trafficSign });
    } catch (error) {
        console.error('Get traffic sign detail error:', error);
        return res.status(500).json({
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Đã xảy ra lỗi khi lấy chi tiết biển báo',
            },
        });
    }
});

export default router;
