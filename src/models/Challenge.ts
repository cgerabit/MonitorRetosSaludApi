import mongoose, { Document, Schema } from 'mongoose';

export type ChallengeType = 'steps' | 'sleep' | 'cardio_points';

export interface IChallenge extends Document {
    name: string;
    type: ChallengeType;
    startDate: Date;
    endDate: Date;
    goal: {
        value: number;
        isDaily: boolean; // true para meta diaria, false para acumulativa
        daysRequired?: number; // solo para metas diarias
    };
    createdAt: Date;
    updatedAt: Date;
}

const ChallengeSchema = new Schema<IChallenge>({
    name: {
        type: String,
        required: [true, 'El nombre del reto es requerido'],
        trim: true,
        maxlength: [200, 'El nombre no puede exceder 200 caracteres']
    },
    type: {
        type: String,
        required: [true, 'El tipo de reto es requerido'],
        enum: {
            values: ['steps', 'sleep', 'cardio_points'],
            message: 'El tipo debe ser: steps, sleep o cardio_points'
        }
    },
    startDate: {
        type: Date,
        required: [true, 'La fecha de inicio es requerida']
    },
    endDate: {
        type: Date,
        required: [true, 'La fecha de fin es requerida'],
        validate: {
            validator: function (this: IChallenge, value: Date) {
                return value > this.startDate;
            },
            message: 'La fecha de fin debe ser posterior a la fecha de inicio'
        }
    },
    goal: {
        value: {
            type: Number,
            required: [true, 'El valor de la meta es requerido'],
            min: [1, 'El valor de la meta debe ser mayor a 0']
        },
        isDaily: {
            type: Boolean,
            required: [true, 'El tipo de meta es requerido']
        },
        daysRequired: {
            type: Number,
            validate: {
                validator: function (this: IChallenge, value: number | undefined) {
                    // Solo requerido para metas diarias
                    if (this.goal.isDaily) {
                        return value !== undefined && value > 0;
                    }
                    return true;
                },
                message: 'Los días requeridos son necesarios para metas diarias'
            }
        }
    }
}, {
    timestamps: true,
    versionKey: false
});

// Índices para optimizar consultas
ChallengeSchema.index({ type: 1 });
ChallengeSchema.index({ startDate: 1, endDate: 1 });

export const Challenge = mongoose.model<IChallenge>('Challenge', ChallengeSchema);
