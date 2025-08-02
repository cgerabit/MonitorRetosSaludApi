import mongoose from 'mongoose';
import { IUser } from '../models/User';
import { Challenge, IChallenge } from '../models/Challenge';
import { UserChallenge } from '../models/UserChallenge';
import { DailyActivity, IDailyActivity } from '../models/DailyActivity';

export class ProgressService {
    /**
     * Calcula el progreso de un usuario en un reto específico
     */
    static async calculateProgress(
        userId: mongoose.Types.ObjectId,
        challengeId: mongoose.Types.ObjectId
    ): Promise<number> {
        const challenge = await Challenge.findById(challengeId);
        if (!challenge) {
            throw new Error('Reto no encontrado');
        }

        const activities = await DailyActivity.find({
            userId,
            type: challenge.type,
            date: {
                $gte: challenge.startDate,
                $lte: challenge.endDate
            }
        }).sort({ date: 1 });

        if (challenge.goal.isDaily) {
            return this.calculateDailyProgress(activities, challenge);
        } else {
            return this.calculateCumulativeProgress(activities, challenge);
        }
    }

    /**
     * Calcula progreso para metas diarias (ej: dormir ≥ 8h al menos 3 de 7 días)
     */
    private static calculateDailyProgress(
        activities: IDailyActivity[],
        challenge: IChallenge
    ): number {
        const daysAchieved = activities.filter(
            activity => activity.value >= challenge.goal.value
        ).length;

        const progress = (daysAchieved / challenge.goal.daysRequired!) * 100;
        return Math.min(progress, 100);
    }

    /**
     * Calcula progreso para metas acumulativas (ej: 70,000 pasos en 7 días)
     */
    private static calculateCumulativeProgress(
        activities: IDailyActivity[],
        challenge: IChallenge
    ): number {
        const totalValue = activities.reduce((sum, activity) => sum + activity.value, 0);
        const progress = (totalValue / challenge.goal.value) * 100;
        return Math.min(progress, 100);
    }

    /**
     * Actualiza el progreso de todos los retos activos de un usuario
     */
    static async updateUserProgress(userId: mongoose.Types.ObjectId): Promise<void> {
        const activeUserChallenges = await UserChallenge.find({
            userId,
            isActive: true,
            isCompleted: false
        }).populate('challengeId');

        for (const userChallenge of activeUserChallenges) {
            const challenge = userChallenge.challengeId as IChallenge;

            // Verificar si el reto sigue activo por fechas
            const now = new Date();
            if (now > challenge.endDate) {
                userChallenge.isActive = false;
                await userChallenge.save();
                continue;
            }

            // Calcular nuevo progreso
            const newProgress = await this.calculateProgress(
                userId,
                challenge._id as mongoose.Types.ObjectId
            );
            userChallenge.progress = newProgress;

            // Verificar si se completó el reto
            if (newProgress >= 100 && !userChallenge.isCompleted) {
                userChallenge.isCompleted = true;
                userChallenge.completedAt = new Date();
            }

            await userChallenge.save();
        }
    }

    /**
     * Obtiene el leaderboard de un reto específico
     */
    static async getLeaderboard(challengeId: mongoose.Types.ObjectId): Promise<any[]> {
        const userChallenges = await UserChallenge.find({ challengeId })
            .populate('userId', 'name email')
            .sort({ progress: -1, completedAt: 1 })
            .limit(100);

        return userChallenges.map((uc, index) => ({
            position: index + 1,
            user: {
                id: (uc.userId as IUser)._id,
                name: (uc.userId as IUser).name,
                email: (uc.userId as IUser).email
            },
            progress: uc.progress,
            isCompleted: uc.isCompleted,
            completedAt: uc.completedAt,
            joinedAt: uc.joinedAt
        }));
    }
}
