import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { DailyActivity } from '../models/DailyActivity';
import { ProgressService } from '../services/ProgressService';

export class DailyActivityController {
    /**
     * Registrar actividad diaria (con manejo de concurrencia)
     */
    static async recordActivity(req: Request, res: Response): Promise<void> {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const { userId, date, type, value } = req.body;

            // Verificar que el usuario existe
            const user = await User.findById(userId).session(session);
            if (!user) {
                await session.abortTransaction();
                res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
                return;
            }

            // Normalizar fecha (solo fecha, sin hora)
            const activityDate = new Date(date);
            activityDate.setUTCHours(0, 0, 0, 0);

            // Buscar actividad existente para actualización
            const existingActivity = await DailyActivity.findOne({
                userId,
                date: activityDate,
                type
            }).session(session);

            let activity;
            let isUpdate = false;

            if (existingActivity) {
                // Actualización acumulativa
                existingActivity.value += value;
                activity = await existingActivity.save({ session });
                isUpdate = true;
            } else {
                // Nueva actividad
                activity = new DailyActivity({
                    userId,
                    date: activityDate,
                    type,
                    value
                });
                await activity.save({ session });
            }

            // Actualizar progreso de todos los retos activos del usuario
            await ProgressService.updateUserProgress(
                new mongoose.Types.ObjectId(userId)
            );

            await session.commitTransaction();

            res.status(isUpdate ? 200 : 201).json({
                success: true,
                message: isUpdate ? 'Actividad actualizada exitosamente' : 'Actividad registrada exitosamente',
                data: {
                    id: activity._id,
                    userId: activity.userId,
                    date: activity.date,
                    type: activity.type,
                    value: activity.value,
                    isUpdate
                }
            });
        } catch (error: any) {
            await session.abortTransaction();
            console.error('Error registrando actividad:', error);

            if (error.code === 11000) {
                res.status(409).json({
                    success: false,
                    message: 'Ya existe una actividad registrada para esta fecha y tipo'
                });
                return;
            }

            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        } finally {
            session.endSession();
        }
    }

    /**
     * Obtener actividades de un usuario
     */
    static async getUserActivities(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.params;
            const { type, startDate, endDate, limit = 100 } = req.query;

            // Verificar que el usuario existe
            const user = await User.findById(userId);
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
                return;
            }

            // Construir filtros
            const filters: any = { userId };

            if (type) {
                filters.type = type;
            }

            if (startDate || endDate) {
                filters.date = {};
                if (startDate) {
                    filters.date.$gte = new Date(startDate as string);
                }
                if (endDate) {
                    filters.date.$lte = new Date(endDate as string);
                }
            }

            const activities = await DailyActivity.find(filters)
                .sort({ date: -1 })
                .limit(Number(limit));

            // Agrupar por tipo para estadísticas
            const stats = activities.reduce((acc, activity) => {
                if (!acc[activity.type]) {
                    acc[activity.type] = {
                        totalValue: 0,
                        dayCount: 0,
                        averageValue: 0
                    };
                }
                acc[activity.type].totalValue += activity.value;
                acc[activity.type].dayCount += 1;
                acc[activity.type].averageValue = acc[activity.type].totalValue / acc[activity.type].dayCount;
                return acc;
            }, {} as any);

            res.json({
                success: true,
                data: {
                    activities,
                    stats,
                    count: activities.length
                }
            });
        } catch (error) {
            console.error('Error obteniendo actividades:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener resumen de actividad por fecha
     */
    static async getActivitySummary(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.params;
            const { date } = req.query;

            if (!date) {
                res.status(400).json({
                    success: false,
                    message: 'La fecha es requerida'
                });
                return;
            }

            // Verificar que el usuario existe
            const user = await User.findById(userId);
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
                return;
            }

            const queryDate = new Date(date as string);
            queryDate.setUTCHours(0, 0, 0, 0);

            const activities = await DailyActivity.find({
                userId,
                date: queryDate
            });

            const summary = activities.reduce((acc, activity) => {
                acc[activity.type] = activity.value;
                return acc;
            }, {} as any);

            res.json({
                success: true,
                data: {
                    date: queryDate,
                    summary,
                    activities
                }
            });
        } catch (error) {
            console.error('Error obteniendo resumen de actividad:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
}
