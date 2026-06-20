const { spawn } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const path = require('node:path');

const SMOKE_PORT = process.env.SMOKE_PORT || '3101';
const BASE_URL = process.env.SMOKE_BASE_URL || `http://localhost:${SMOKE_PORT}`;
const BACKEND_DIR = path.resolve(__dirname, '..');

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  const payload = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = payload?.error?.message || `HTTP ${res.status}`;
    throw new Error(`${options.method || 'GET'} ${path} failed: ${message}`);
  }
  return payload;
}

async function waitForHealth() {
  let lastError;
  for (let i = 0; i < 25; i += 1) {
    try {
      const health = await request('/health');
      if (health.status === 'ok') return;
    } catch (error) {
      lastError = error;
      await wait(400);
    }
  }
  throw lastError || new Error('Backend did not become healthy');
}

async function main() {
  const server = spawn(process.execPath, ['dist/index.js'], {
    cwd: BACKEND_DIR,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, PORT: SMOKE_PORT },
  });

  let serverOutput = '';
  server.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
  server.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });

  try {
    await waitForHealth();

    const login = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'be.an@traffickids.com', password: 'demo1234' }),
    });
    if (!login.token || login.user.role !== 'PLAYER') {
      throw new Error('Player login did not return valid token/user');
    }
    const auth = { Authorization: `Bearer ${login.token}` };

    const { games } = await request('/api/games');
    if (!Array.isArray(games) || games.length < 5) {
      throw new Error(`Expected at least 5 games, got ${games?.length || 0}`);
    }

    const firstGame = games[0];
    const started = await request(`/api/games/${firstGame.id}/sessions`, {
      method: 'POST',
      headers: auth,
    });
    if (!started.session_id || started.status !== 'in_progress') {
      throw new Error('Start session response is invalid');
    }

    const completed = await request(`/api/games/sessions/${started.session_id}/complete`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ score: 95, completed_at: new Date().toISOString() }),
    });
    if (completed.session.score !== 95 || completed.session.stars !== 3 || !completed.progress.completed) {
      throw new Error('Complete session did not persist expected score/stars/progress');
    }

    const progress = await request('/api/progress/me', { headers: auth });
    if (!Array.isArray(progress.progress) || progress.progress.length < 5) {
      throw new Error('Progress list is missing games');
    }

    const summary = await request('/api/progress/me/summary', { headers: auth });
    if (summary.summary.total_games < 5 || summary.summary.completed_games < 1) {
      throw new Error('Progress summary is invalid');
    }

    const guardian = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'phuhuynh@traffickids.com', password: 'demo1234' }),
    });
    const child = await request('/api/progress/children/default', {
      headers: { Authorization: `Bearer ${guardian.token}` },
    });
    if (!child.child || !Array.isArray(child.progress) || child.summary.total_games < 5) {
      throw new Error('Guardian default child progress is invalid');
    }

    const publicSigns = await request('/api/traffic-signs');
    const publicSignQuestions = await request('/api/traffic-signs/questions?limit=5');
    if (
      !Array.isArray(publicSigns.traffic_signs) || publicSigns.traffic_signs.length < 8 ||
      !Array.isArray(publicSignQuestions.questions) || publicSignQuestions.questions.length < 5
    ) {
      throw new Error('Public traffic sign endpoints returned incomplete data');
    }

    const localGame = await request('/api/local-games/analyze-place', {
      method: 'POST',
      body: JSON.stringify({ placeName: 'Cổng trường demo', address: 'Đường có vạch qua đường gần trường học' }),
    });
    if (
      !localGame.scene?.analysis?.lessonTitle ||
      !Array.isArray(localGame.scene.analysis.questions) ||
      localGame.scene.analysis.questions.length < 3 ||
      localGame.scene.source !== 'fallback'
    ) {
      throw new Error('Local game fallback endpoint is invalid');
    }

    const admin = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@traffickids.com', password: 'admin123' }),
    });
    if (!admin.token || admin.user.role !== 'ADMIN') {
      throw new Error('Admin login did not return valid token/user');
    }
    const adminAuth = { Authorization: `Bearer ${admin.token}` };
    const adminStats = await request('/api/admin/stats', { headers: adminAuth });
    const adminGames = await request('/api/admin/games', { headers: adminAuth });
    const adminBadges = await request('/api/admin/badges', { headers: adminAuth });
    const adminSigns = await request('/api/admin/traffic-signs', { headers: adminAuth });
    const adminLessons = await request('/api/admin/lessons', { headers: adminAuth });
    if (
      adminStats.stats.active_games < 5 ||
      !Array.isArray(adminStats.stats.per_game) ||
      !Array.isArray(adminGames.games) || adminGames.games.length < 5 ||
      !Array.isArray(adminBadges.badges) || adminBadges.badges.length < 5 ||
      !Array.isArray(adminSigns.traffic_signs) || adminSigns.traffic_signs.length < 8 ||
      !Array.isArray(adminLessons.lessons) || adminLessons.lessons.length < 5
    ) {
      throw new Error('Admin dashboard endpoints returned incomplete data');
    }

    console.log(JSON.stringify({ ok: true, games: games.length, completedScore: completed.session.score, completedStars: completed.session.stars, progressItems: progress.progress.length, completedGames: summary.summary.completed_games, child: child.child.email, publicSigns: publicSigns.traffic_signs.length, signQuestions: publicSignQuestions.questions.length, localGameSource: localGame.scene.source, adminGames: adminGames.games.length, adminBadges: adminBadges.badges.length, adminSigns: adminSigns.traffic_signs.length, adminLessons: adminLessons.lessons.length }));
  } catch (error) {
    console.error(serverOutput);
    throw error;
  } finally {
    server.kill('SIGTERM');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
