import { Request, Response } from 'express';
import { Challenge } from '../models/Challenge';

export class ChallengeController {
    /**
     * Crear un nuevo reto
     */
    static async createChallenge(req: Request, res: Response): Promise<void> {
        try {
            const challengeData = req.body;

            const challenge = new Challenge(challengeData);
            await challenge.save();

            res.status(201).json({
                success: true,
                message: 'Reto creado exitosamente',
                data: challenge
            });
        } catch (error) {
            console.error('Error creando reto:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener todos los retos
     */
    static async getChallenges(_req: Request, res: Response): Promise<void> {
        try {
            const challenges = await Challenge.find({})
                .sort({ createdAt: -1 });

            // Agregar información de estado (activo/inactivo)
            const now = new Date();
            const challengesWithStatus = challenges.map(challenge => ({
                ...challenge.toObject(),
                isActive: now >= challenge.startDate && now <= challenge.endDate,
                isUpcoming: now < challenge.startDate,
                isExpired: now > challenge.endDate
            }));

            res.json({
                success: true,
                data: challengesWithStatus,
                count: challengesWithStatus.length
            });
        } catch (error) {
            console.error('Error obteniendo retos:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener un reto por ID
     */
    static async getChallengeById(req: Request, res: Response): Promise<void> {
        try {
            const { challengeId } = req.params;

            const challenge = await Challenge.findById(challengeId);
            if (!challenge) {
                res.status(404).json({
                    success: false,
                    message: 'Reto no encontrado'
                });
                return;
            }

            // Agregar información de estado
            const now = new Date();
            const challengeWithStatus = {
                ...challenge.toObject(),
                isActive: now >= challenge.startDate && now <= challenge.endDate,
                isUpcoming: now < challenge.startDate,
                isExpired: now > challenge.endDate
            };

            res.json({
                success: true,
                data: challengeWithStatus
            });
        } catch (error) {
            console.error('Error obteniendo reto:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener retos activos
     */
    static async getActiveChallenges(_req: Request, res: Response): Promise<void> {
        try {
            const now = new Date();
            const activeChallenges = await Challenge.find({
                startDate: { $lte: now },
                endDate: { $gte: now }
            }).sort({ createdAt: -1 });

            res.json({
                success: true,
                data: activeChallenges,
                count: activeChallenges.length
            });
        } catch (error) {
            console.error('Error obteniendo retos activos:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
}
