import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Challenge } from '../models/Challenge';
import { UserChallenge } from '../models/UserChallenge';
import { ProgressService } from '../services/ProgressService';

export class UserChallengeController {
    /**
     * Unirse a un reto
     */
    static async joinChallenge(req: Request, res: Response): Promise<void> {
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
            const { userId, challengeId } = req.body;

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

            // Verificar que el reto existe
            const challenge = await Challenge.findById(challengeId).session(session);
            if (!challenge) {
                await session.abortTransaction();
                res.status(404).json({
                    success: false,
                    message: 'Reto no encontrado'
                });
                return;
            }

            // Verificar que el reto está activo
            const now = new Date();
            if (now < challenge.startDate || now > challenge.endDate) {
                await session.abortTransaction();
                res.status(400).json({
                    success: false,
                    message: 'El reto no está activo en este momento'
                });
                return;
            }

            // Verificar si ya está unido al reto
            const existingUserChallenge = await UserChallenge.findOne({
                userId,
                challengeId
            }).session(session);

            if (existingUserChallenge) {
                await session.abortTransaction();
                res.status(409).json({
                    success: false,
                    message: 'El usuario ya está unido a este reto'
                });
                return;
            }

            // Crear nueva participación
            const userChallenge = new UserChallenge({
                userId,
                challengeId,
                joinedAt: new Date(),
                progress: 0,
                isActive: true,
                isCompleted: false
            });

            await userChallenge.save({ session });
            await session.commitTransaction();

            res.status(201).json({
                success: true,
                message: 'Te has unido al reto exitosamente',
                data: {
                    id: userChallenge._id,
                    userId: userChallenge.userId,
                    challengeId: userChallenge.challengeId,
                    joinedAt: userChallenge.joinedAt,
                    progress: userChallenge.progress
                }
            });
        } catch (error: any) {
            await session.abortTransaction();
            console.error('Error uniéndose al reto:', error);

            if (error.code === 11000) {
                res.status(409).json({
                    success: false,
                    message: 'El usuario ya está unido a este reto'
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
     * Obtener retos de un usuario con su progreso
     */
    static async getUserChallenges(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.params;

            // Verificar que el usuario existe
            const user = await User.findById(userId);
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
                return;
            }

            const userChallenges = await UserChallenge.find({ userId })
                .populate('challengeId')
                .sort({ joinedAt: -1 });

            const challengesWithDetails = userChallenges.map(uc => {
                const challenge = uc.challengeId as any;
                const now = new Date();

                return {
                    id: uc._id,
                    challenge: {
                        id: challenge._id,
                        name: challenge.name,
                        type: challenge.type,
                        startDate: challenge.startDate,
                        endDate: challenge.endDate,
                        goal: challenge.goal,
                        isActive: now >= challenge.startDate && now <= challenge.endDate
                    },
                    progress: uc.progress,
                    isCompleted: uc.isCompleted,
                    completedAt: uc.completedAt,
                    joinedAt: uc.joinedAt,
                    isActive: uc.isActive
                };
            });

            res.json({
                success: true,
                data: challengesWithDetails,
                count: challengesWithDetails.length
            });
        } catch (error) {
            console.error('Error obteniendo retos del usuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener leaderboard de un reto
     */
    static async getLeaderboard(req: Request, res: Response): Promise<void> {
        try {
            const { challengeId } = req.params;

            // Verificar que el reto existe
            const challenge = await Challenge.findById(challengeId);
            if (!challenge) {
                res.status(404).json({
                    success: false,
                    message: 'Reto no encontrado'
                });
                return;
            }

            const leaderboard = await ProgressService.getLeaderboard(
                new mongoose.Types.ObjectId(challengeId)
            );

            res.json({
                success: true,
                data: {
                    challenge: {
                        id: challenge._id,
                        name: challenge.name,
                        type: challenge.type,
                        goal: challenge.goal
                    },
                    leaderboard,
                    totalParticipants: leaderboard.length
                }
            });
        } catch (error) {
            console.error('Error obteniendo leaderboard:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
}
