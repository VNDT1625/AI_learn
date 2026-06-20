import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, requireRole } from '../utils/auth';
import {
    createBadgeSchema,
    createGameSchema,
    createLessonSchema,
    createTrafficSignSchema,
    updateBadgeSchema,
    updateGameSchema,
    updateLessonSchema,
    updateTrafficSignSchema,
    validate,
} from '../utils/validation';

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticateToken, requireRole('ADMIN'));

// GET /api/admin/games - all games including inactive
router.get('/games', async (_req: Request, res: Response) => {
    try {
        const games = await prisma.miniGame.findMany({
            orderBy: [{ difficulty: 'asc' }, { created_at: 'asc' }],
            include: {
                lessons: true,
                traffic_signs: true,
            },
        });

        return res.json({ games });
    } catch (error) {
        console.error('Admin get games error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không lấy được danh sách game' },
        });
    }
});

// POST /api/admin/games
router.post('/games', validate(createGameSchema), async (req: Request, res: Response) => {
    try {
        const game = await prisma.miniGame.create({ data: req.body });
        return res.status(201).json({ game });
    } catch (error: any) {
        if (error?.code === 'P2002') {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Topic game đã tồn tại' },
            });
        }
        console.error('Admin create game error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không tạo được game' },
        });
    }
});

// PUT /api/admin/games/:id
router.put('/games/:id', validate(updateGameSchema), async (req: Request, res: Response) => {
    try {
        const game = await prisma.miniGame.update({
            where: { id: req.params.id },
            data: req.body,
        });
        return res.json({ game });
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({
                error: { code: 'NOT_FOUND', message: 'Không tìm thấy game' },
            });
        }
        if (error?.code === 'P2002') {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Topic game đã tồn tại' },
            });
        }
        console.error('Admin update game error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không cập nhật được game' },
        });
    }
});

// DELETE /api/admin/games/:id - soft delete by hiding game
router.delete('/games/:id', async (req: Request, res: Response) => {
    try {
        const game = await prisma.miniGame.update({
            where: { id: req.params.id },
            data: { is_active: false },
        });
        return res.json({ game, message: 'Đã ẩn game khỏi danh sách hoạt động' });
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({
                error: { code: 'NOT_FOUND', message: 'Không tìm thấy game' },
            });
        }
        console.error('Admin delete game error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không xoá được game' },
        });
    }
});

// Lessons CRUD
router.get('/lessons', async (_req: Request, res: Response) => {
    try {
        const lessons = await prisma.lesson.findMany({
            orderBy: { created_at: 'desc' },
            include: { mini_game: { select: { id: true, title: true, topic: true } } },
        });
        return res.json({ lessons });
    } catch (error) {
        console.error('Admin get lessons error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không lấy được bài học' },
        });
    }
});

router.post('/lessons', validate(createLessonSchema), async (req: Request, res: Response) => {
    try {
        const lesson = await prisma.lesson.create({ data: req.body });
        return res.status(201).json({ lesson });
    } catch (error: any) {
        if (error?.code === 'P2003') {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Game liên kết không tồn tại' },
            });
        }
        console.error('Admin create lesson error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không tạo được bài học' },
        });
    }
});

router.put('/lessons/:id', validate(updateLessonSchema), async (req: Request, res: Response) => {
    try {
        const lesson = await prisma.lesson.update({ where: { id: req.params.id }, data: req.body });
        return res.json({ lesson });
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({
                error: { code: 'NOT_FOUND', message: 'Không tìm thấy bài học' },
            });
        }
        console.error('Admin update lesson error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không cập nhật được bài học' },
        });
    }
});

// Traffic signs CRUD
router.get('/traffic-signs', async (_req: Request, res: Response) => {
    try {
        const trafficSigns = await prisma.trafficSign.findMany({
            orderBy: [{ category: 'asc' }, { name: 'asc' }],
            include: { related_game: { select: { id: true, title: true, topic: true } } },
        });
        return res.json({ traffic_signs: trafficSigns });
    } catch (error) {
        console.error('Admin get traffic signs error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không lấy được biển báo' },
        });
    }
});

router.post('/traffic-signs', validate(createTrafficSignSchema), async (req: Request, res: Response) => {
    try {
        const trafficSign = await prisma.trafficSign.create({ data: req.body });
        return res.status(201).json({ traffic_sign: trafficSign });
    } catch (error: any) {
        if (error?.code === 'P2003') {
            return res.status(400).json({
                error: { code: 'VALIDATION_ERROR', message: 'Game liên kết không tồn tại' },
            });
        }
        console.error('Admin create traffic sign error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không tạo được biển báo' },
        });
    }
});

router.put('/traffic-signs/:id', validate(updateTrafficSignSchema), async (req: Request, res: Response) => {
    try {
        const trafficSign = await prisma.trafficSign.update({ where: { id: req.params.id }, data: req.body });
        return res.json({ traffic_sign: trafficSign });
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({
                error: { code: 'NOT_FOUND', message: 'Không tìm thấy biển báo' },
            });
        }
        console.error('Admin update traffic sign error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không cập nhật được biển báo' },
        });
    }
});

// Badges CRUD
router.get('/badges', async (_req: Request, res: Response) => {
    try {
        const badges = await prisma.badge.findMany({ orderBy: { created_at: 'desc' } });
        return res.json({ badges });
    } catch (error) {
        console.error('Admin get badges error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không lấy được huy hiệu' },
        });
    }
});

router.post('/badges', validate(createBadgeSchema), async (req: Request, res: Response) => {
    try {
        const badge = await prisma.badge.create({
            data: {
                ...req.body,
                criteria: JSON.stringify(req.body.criteria),
            },
        });
        return res.status(201).json({ badge });
    } catch (error) {
        console.error('Admin create badge error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không tạo được huy hiệu' },
        });
    }
});

router.put('/badges/:id', validate(updateBadgeSchema), async (req: Request, res: Response) => {
    try {
        const data = {
            ...req.body,
            ...(req.body.criteria ? { criteria: JSON.stringify(req.body.criteria) } : {}),
        };
        const badge = await prisma.badge.update({ where: { id: req.params.id }, data });
        return res.json({ badge });
    } catch (error: any) {
        if (error?.code === 'P2025') {
            return res.status(404).json({
                error: { code: 'NOT_FOUND', message: 'Không tìm thấy huy hiệu' },
            });
        }
        console.error('Admin update badge error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không cập nhật được huy hiệu' },
        });
    }
});

// GET /api/admin/stats
router.get('/stats', async (_req: Request, res: Response) => {
    try {
        const [totalPlayers, totalGuardians, totalSessions, activeGames, averageStars] = await Promise.all([
            prisma.user.count({ where: { role: 'PLAYER' } }),
            prisma.user.count({ where: { role: 'GUARDIAN' } }),
            prisma.gameScore.count({ where: { completed_at: { not: null } } }),
            prisma.miniGame.count({ where: { is_active: true } }),
            prisma.gameScore.aggregate({
                where: { completed_at: { not: null } },
                _avg: { stars: true, score: true },
            }),
        ]);

        const perGame = await prisma.miniGame.findMany({
            select: {
                id: true,
                title: true,
                topic: true,
                _count: { select: { game_scores: true } },
                game_scores: {
                    where: { completed_at: { not: null } },
                    select: { stars: true, score: true },
                },
            },
            orderBy: { difficulty: 'asc' },
        });

        return res.json({
            stats: {
                total_players: totalPlayers,
                total_guardians: totalGuardians,
                total_sessions: totalSessions,
                active_games: activeGames,
                average_stars: Number((averageStars._avg.stars ?? 0).toFixed(2)),
                average_score: Number((averageStars._avg.score ?? 0).toFixed(2)),
                per_game: perGame.map((game) => {
                    const completedScores = game.game_scores;
                    const count = completedScores.length;
                    return {
                        id: game.id,
                        title: game.title,
                        topic: game.topic,
                        total_sessions: game._count.game_scores,
                        completed_sessions: count,
                        average_stars: count > 0
                            ? Number((completedScores.reduce((sum, score) => sum + score.stars, 0) / count).toFixed(2))
                            : 0,
                        average_score: count > 0
                            ? Number((completedScores.reduce((sum, score) => sum + score.score, 0) / count).toFixed(2))
                            : 0,
                    };
                }),
            },
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        return res.status(500).json({
            error: { code: 'INTERNAL_ERROR', message: 'Không lấy được thống kê admin' },
        });
    }
});

export default router;
