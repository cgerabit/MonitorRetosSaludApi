import { Router } from 'express';
import userRoutes from './users';
import challengeRoutes from './challenges';
import userChallengeRoutes from './userChallenges';
import activityRoutes from './activities';

const router = Router();

// Rutas principales
router.use('/users', userRoutes);
router.use('/challenges', challengeRoutes);
router.use('/user-challenges', userChallengeRoutes);
router.use('/activities', activityRoutes);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Verificar estado de salud de la API
 *     description: Endpoint para verificar que la API esté funcionando correctamente. Útil para monitoreo y health checks.
 *     tags: [General]
 *     responses:
 *       200:
 *         description: API funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "API de Retos de Bienestar funcionando correctamente"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-02-01T10:30:00.000Z"
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 environment:
 *                   type: string
 *                   example: "development"
 *                 database:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       enum: [connected, disconnected, error]
 *                       example: "connected"
 *                     name:
 *                       type: string
 *                       example: "wellness-challenges"
 */
// Ruta de salud de la API
router.get('/health', (_req, res) => {
    res.json({
        success: true,
        message: 'API de Retos de Bienestar funcionando correctamente',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

export default router;
