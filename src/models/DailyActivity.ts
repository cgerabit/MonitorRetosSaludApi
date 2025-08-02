import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';
import { ChallengeType } from './Challenge';

export interface IDailyActivity extends Document {
    userId: mongoose.Types.ObjectId | IUser;
    date: Date;
    type: ChallengeType;
    value: number;
    createdAt: Date;
    updatedAt: Date;
}

const DailyActivitySchema = new Schema<IDailyActivity>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'El ID del usuario es requerido']
    },
    date: {
        type: Date,
        required: [true, 'La fecha es requerida'],
        validate: {
            validator: function (value: Date) {
                // No permitir fechas futuras
                return value <= new Date();
            },
            message: 'No se pueden registrar actividades de fechas futuras'
        }
    },
    type: {
        type: String,
        required: [true, 'El tipo de actividad es requerido'],
        enum: {
            values: ['steps', 'sleep', 'cardio_points'],
            message: 'El tipo debe ser: steps, sleep o cardio_points'
        }
    },
    value: {
        type: Number,
        required: [true, 'El valor de la actividad es requerido'],
        min: [0, 'El valor no puede ser negativo']
    }
}, {
    timestamps: true,
    versionKey: false
});

// Índice único compuesto: una entrada por usuario, fecha y tipo
DailyActivitySchema.index({ userId: 1, date: 1, type: 1 }, { unique: true });

// Índices para optimizar consultas
DailyActivitySchema.index({ userId: 1, type: 1, date: -1 });

export const DailyActivity = mongoose.model<IDailyActivity>('DailyActivity', DailyActivitySchema);
