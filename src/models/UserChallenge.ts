import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';
import { IChallenge } from './Challenge';

export interface IUserChallenge extends Document {
    userId: mongoose.Types.ObjectId | IUser;
    challengeId: mongoose.Types.ObjectId | IChallenge;
    joinedAt: Date;
    completedAt?: Date;
    progress: number; // 0-100
    isActive: boolean;
    isCompleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const UserChallengeSchema = new Schema<IUserChallenge>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'El ID del usuario es requerido']
    },
    challengeId: {
        type: Schema.Types.ObjectId,
        ref: 'Challenge',
        required: [true, 'El ID del reto es requerido']
    },
    joinedAt: {
        type: Date,
        default: Date.now,
        required: true
    },
    completedAt: {
        type: Date,
        default: null
    },
    progress: {
        type: Number,
        default: 0,
        min: [0, 'El progreso no puede ser menor a 0'],
        max: [100, 'El progreso no puede ser mayor a 100']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isCompleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    versionKey: false
});

// Índice único compuesto: un usuario solo puede unirse una vez a cada reto
UserChallengeSchema.index({ userId: 1, challengeId: 1 }, { unique: true });

// Índices para optimizar consultas
UserChallengeSchema.index({ userId: 1, isActive: 1 });
UserChallengeSchema.index({ challengeId: 1, isCompleted: 1 });

export const UserChallenge = mongoose.model<IUserChallenge>('UserChallenge', UserChallengeSchema);
