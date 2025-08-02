import { Router } from 'express';
import { ChallengeController } from '../controllers/ChallengeController';
import { validateBody, validateParams } from '../middleware/validation';
import { createChallengeSchema, challengeIdParamSchema } from '../validators/schemas';

const router = Router();

/**
 * @swagger
 * /api/challenges:
 *   post:
 *     summary: Crear un nuevo reto
 *     tags: [Challenges]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *               - startDate
 *               - endDate
 *               - goal
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 200
 *                 example: "Caminar 10,000 Pasos Diarios"
 *                 description: "Nombre descriptivo del reto"
 *               type:
 *                 type: string
 *                 enum: [steps, sleep, cardio_points]
 *                 example: "steps"
 *                 description: "Tipo de actividad del reto"
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-02-01T00:00:00.000Z"
 *                 description: "Fecha de inicio del reto"
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-02-07T23:59:59.000Z"
 *                 description: "Fecha de fin del reto"
 *               goal:
 *                 type: object
 *                 required:
 *                   - value
 *                   - isDaily
 *                 properties:
 *                   value:
 *                     type: number
 *                     minimum: 0
 *                     example: 10000
 *                     description: "Valor objetivo a alcanzar"
 *                   isDaily:
 *                     type: boolean
 *                     example: true
 *                     description: "Si es meta diaria (true) o acumulativa (false)"
 *                   daysRequired:
 *                     type: number
 *                     minimum: 1
 *                     example: 5
 *                     description: "Días requeridos para completar (solo para metas diarias)"
 *           examples:
 *             metaDiaria:
 *               summary: Meta Diaria
 *               description: Ejemplo de reto con meta diaria
 *               value:
 *                 name: "Dormir 8 Horas por Noche"
 *                 type: "sleep"
 *                 startDate: "2025-02-01T00:00:00.000Z"
 *                 endDate: "2025-02-07T23:59:59.000Z"
 *                 goal:
 *                   value: 8
 *                   isDaily: true
 *                   daysRequired: 5
 *             metaAcumulativa:
 *               summary: Meta Acumulativa
 *               description: Ejemplo de reto con meta acumulativa
 *               value:
 *                 name: "50,000 Pasos en una Semana"
 *                 type: "steps"
 *                 startDate: "2025-02-01T00:00:00.000Z"
 *                 endDate: "2025-02-07T23:59:59.000Z"
 *                 goal:
 *                   value: 50000
 *                   isDaily: false
 *     responses:
 *       201:
 *         description: Reto creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Challenge'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Crear reto
router.post('/',
    validateBody(createChallengeSchema),
    ChallengeController.createChallenge
);

/**
 * @swagger
 * /api/challenges:
 *   get:
 *     summary: Obtener lista de todos los retos
 *     tags: [Challenges]
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [steps, sleep, cardio_points]
 *         description: Filtrar por tipo de actividad
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, upcoming, completed]
 *         description: Filtrar por estado del reto
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Número máximo de retos a retornar
 *     responses:
 *       200:
 *         description: Lista de retos obtenida exitosamente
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
 *                         $ref: '#/components/schemas/Challenge'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener todos los retos
router.get('/', ChallengeController.getChallenges);

/**
 * @swagger
 * /api/challenges/active:
 *   get:
 *     summary: Obtener retos activos
 *     description: Retorna todos los retos que están actualmente en progreso (fecha actual entre startDate y endDate)
 *     tags: [Challenges]
 *     responses:
 *       200:
 *         description: Lista de retos activos obtenida exitosamente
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
 *                         $ref: '#/components/schemas/Challenge'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener retos activos
router.get('/active', ChallengeController.getActiveChallenges);

/**
 * @swagger
 * /api/challenges/{challengeId}:
 *   get:
 *     summary: Obtener un reto por su ID
 *     tags: [Challenges]
 *     parameters:
 *       - in: path
 *         name: challengeId
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: ID único del reto (ObjectId de MongoDB)
 *         example: "507f1f77bcf86cd799439012"
 *     responses:
 *       200:
 *         description: Reto encontrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Challenge'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener reto por ID
router.get('/:challengeId',
    validateParams(challengeIdParamSchema),
    ChallengeController.getChallengeById
);

export default router;
