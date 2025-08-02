import { Router } from 'express';
import { DailyActivityController } from '../controllers/DailyActivityController';
import { validateBody, validateParams } from '../middleware/validation';
import { dailyActivitySchema, userIdParamSchema } from '../validators/schemas';

const router = Router();

/**
 * @swagger
 * /api/activities:
 *   post:
 *     summary: Registrar actividad diaria
 *     description: |
 *       Registra una nueva actividad para un usuario en una fecha específica. 
 *       Este endpoint maneja concurrencia usando transacciones de MongoDB y actualiza automáticamente el progreso en todos los retos activos del usuario.
 *       
 *       **Manejo de Concurrencia:**
 *       - Si ya existe una actividad del mismo tipo para la misma fecha, se actualiza el valor
 *       - Las transacciones garantizan consistencia en caso de solicitudes simultáneas
 *       - El progreso se recalcula automáticamente para todos los retos relevantes
 *     tags: [Activities]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - date
 *               - type
 *               - value
 *             properties:
 *               userId:
 *                 type: string
 *                 pattern: '^[0-9a-fA-F]{24}$'
 *                 example: "507f1f77bcf86cd799439011"
 *                 description: "ID del usuario que registra la actividad"
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2025-02-01"
 *                 description: "Fecha de la actividad (YYYY-MM-DD)"
 *               type:
 *                 type: string
 *                 enum: [steps, sleep, cardio_points]
 *                 example: "steps"
 *                 description: "Tipo de actividad registrada"
 *               value:
 *                 type: number
 *                 minimum: 0
 *                 example: 12000
 *                 description: "Valor de la actividad (pasos, horas, puntos)"
 *           examples:
 *             pasos:
 *               summary: Registrar Pasos
 *               value:
 *                 userId: "507f1f77bcf86cd799439011"
 *                 date: "2025-02-01"
 *                 type: "steps"
 *                 value: 12000
 *             sueño:
 *               summary: Registrar Sueño
 *               value:
 *                 userId: "507f1f77bcf86cd799439011"
 *                 date: "2025-02-01"
 *                 type: "sleep"
 *                 value: 8.5
 *             cardio:
 *               summary: Registrar Cardio
 *               value:
 *                 userId: "507f1f77bcf86cd799439011"
 *                 date: "2025-02-01"
 *                 type: "cardio_points"
 *                 value: 75
 *     responses:
 *       201:
 *         description: Actividad registrada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       allOf:
 *                         - $ref: '#/components/schemas/DailyActivity'
 *                         - type: object
 *                           properties:
 *                             progressUpdated:
 *                               type: array
 *                               items:
 *                                 type: string
 *                               description: "IDs de retos cuyo progreso fue actualizado"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         description: Usuario no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Registrar actividad diaria
router.post('/',
    validateBody(dailyActivitySchema),
    DailyActivityController.recordActivity
);

/**
 * @swagger
 * /api/activities/user/{userId}:
 *   get:
 *     summary: Obtener actividades de un usuario
 *     description: Retorna las actividades registradas por un usuario, con opciones de filtrado por tipo, fecha y paginación.
 *     tags: [Activities]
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
 *         name: type
 *         schema:
 *           type: string
 *           enum: [steps, sleep, cardio_points]
 *         description: Filtrar por tipo de actividad
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del rango (YYYY-MM-DD)
 *         example: "2025-02-01"
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin del rango (YYYY-MM-DD)
 *         example: "2025-02-07"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Número máximo de actividades a retornar
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [date_asc, date_desc, value_asc, value_desc]
 *           default: date_desc
 *         description: Ordenamiento de los resultados
 *     responses:
 *       200:
 *         description: Lista de actividades obtenida exitosamente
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
 *                         $ref: '#/components/schemas/DailyActivity'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 42
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         hasMore:
 *                           type: boolean
 *                           example: true
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener actividades de un usuario
router.get('/user/:userId',
    validateParams(userIdParamSchema),
    DailyActivityController.getUserActivities
);

/**
 * @swagger
 * /api/activities/user/{userId}/summary:
 *   get:
 *     summary: Obtener resumen de actividad por fecha
 *     description: |
 *       Retorna un resumen agregado de todas las actividades de un usuario para una fecha específica o rango de fechas.
 *       Útil para dashboards y vistas resumidas del progreso diario.
 *     tags: [Activities]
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
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha específica para el resumen (YYYY-MM-DD)
 *         example: "2025-02-01"
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio del rango (alternativa a 'date')
 *         example: "2025-02-01"
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin del rango (requiere startDate)
 *         example: "2025-02-07"
 *       - in: query
 *         name: groupBy
 *         schema:
 *           type: string
 *           enum: [day, week, month]
 *           default: day
 *         description: Nivel de agrupación para el resumen
 *     responses:
 *       200:
 *         description: Resumen de actividades obtenido exitosamente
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
 *                         date:
 *                           type: string
 *                           format: date
 *                           example: "2025-02-01"
 *                         activities:
 *                           type: object
 *                           properties:
 *                             steps:
 *                               type: number
 *                               example: 12000
 *                               description: "Total de pasos registrados"
 *                             sleep:
 *                               type: number
 *                               example: 8.5
 *                               description: "Horas de sueño registradas"
 *                             cardio_points:
 *                               type: number
 *                               example: 75
 *                               description: "Puntos de cardio registrados"
 *                         completedGoals:
 *                           type: array
 *                           items:
 *                             type: string
 *                           description: "IDs de retos cuyas metas diarias fueron completadas"
 *                         totalActivities:
 *                           type: integer
 *                           example: 3
 *                           description: "Número total de actividades registradas"
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
// Obtener resumen de actividad por fecha
router.get('/user/:userId/summary',
    validateParams(userIdParamSchema),
    DailyActivityController.getActivitySummary
);

export default router;
