import { Router } from 'express';
import { UserChallengeController } from '../controllers/UserChallengeController';
import { validateBody, validateParams } from '../middleware/validation';
import { joinChallengeSchema, userIdParamSchema, challengeIdParamSchema } from '../validators/schemas';

const router = Router();

/**
 * @swagger
 * /api/user-challenges/join:
 *   post:
 *     summary: Unirse a un reto
 *     description: Permite a un usuario unirse a un reto existente. Inicializa el progreso y crea la relación usuario-reto.
 *     tags: [User Challenges]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - challengeId
 *             properties:
 *               userId:
 *                 type: string
 *                 pattern: '^[0-9a-fA-F]{24}$'
 *                 example: "507f1f77bcf86cd799439011"
 *                 description: "ID del usuario que se une al reto"
 *               challengeId:
 *                 type: string
 *                 pattern: '^[0-9a-fA-F]{24}$'
 *                 example: "507f1f77bcf86cd799439012"
 *                 description: "ID del reto al que se quiere unir"
 *     responses:
 *       201:
 *         description: Usuario unido al reto exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/UserChallenge'
 *       400:
 *         description: Error de validación o usuario ya está en el reto
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               usuarioYaEnReto:
 *                 summary: Usuario ya está en el reto
 *                 value:
 *                   success: false
 *                   message: "El usuario ya está participando en este reto"
 *               retoNoActivo:
 *                 summary: Reto no está activo
 *                 value:
 *                   success: false
 *                   message: "No es posible unirse a un reto que no está activo"
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Unirse a un reto
router.post('/join',
    validateBody(joinChallengeSchema),
    UserChallengeController.joinChallenge
);

/**
 * @swagger
 * /api/user-challenges/user/{userId}:
 *   get:
 *     summary: Obtener todos los retos de un usuario
 *     description: Retorna todos los retos en los que participa un usuario específico, incluyendo su progreso actual.
 *     tags: [User Challenges]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: ID único del usuario
 *         example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, completed, all]
 *           default: all
 *         description: Filtrar por estado de participación
 *       - in: query
 *         name: includeDetails
 *         schema:
 *           type: boolean
 *           default: true
 *         description: Incluir detalles completos del reto
 *     responses:
 *       200:
 *         description: Lista de participaciones obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         allOf:
 *                           - $ref: '#/components/schemas/UserChallenge'
 *                           - type: object
 *                             properties:
 *                               challenge:
 *                                 $ref: '#/components/schemas/Challenge'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener retos de un usuario
router.get('/user/:userId',
    validateParams(userIdParamSchema),
    UserChallengeController.getUserChallenges
);

/**
 * @swagger
 * /api/user-challenges/leaderboard/{challengeId}:
 *   get:
 *     summary: Obtener leaderboard de un reto
 *     description: Retorna la clasificación de usuarios para un reto específico, ordenados por progreso y porcentaje de completitud.
 *     tags: [User Challenges]
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: ID único del reto
 *         example: "507f1f77bcf86cd799439012"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Número máximo de participantes a mostrar
 *       - in: query
 *         name: includeInactive
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Incluir usuarios con progreso 0
 *     responses:
 *       200:
 *         description: Leaderboard obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         challenge:
 *                           $ref: '#/components/schemas/Challenge'
 *                         leaderboard:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/LeaderboardEntry'
 *                         totalParticipants:
 *                           type: integer
 *                           example: 15
 *                           description: "Número total de participantes"
 *                         completedCount:
 *                           type: integer
 *                           example: 3
 *                           description: "Número de participantes que completaron el reto"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener leaderboard de un reto
router.get('/leaderboard/:challengeId',
    validateParams(challengeIdParamSchema),
    UserChallengeController.getLeaderboard
);

export default router;
