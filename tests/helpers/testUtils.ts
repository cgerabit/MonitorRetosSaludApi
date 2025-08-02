import { Types } from 'mongoose';
import { User } from '../../src/models/User';
import { Challenge } from '../../src/models/Challenge';
import { UserChallenge } from '../../src/models/UserChallenge';
import { DailyActivity } from '../../src/models/DailyActivity';

export const testData = {
    // Datos de usuario de prueba
    validUser: {
        name: 'Test User',
        email: 'test@example.com'
    },

    invalidUser: {
        name: '',
        email: 'invalid-email'
    },

    // Datos de reto de prueba
    validChallenge: {
        name: 'Test Challenge',
        type: 'steps' as const,
        startDate: new Date('2025-02-01'),
        endDate: new Date('2025-02-07'),
        goal: {
            value: 10000,
            isDaily: true,
            daysRequired: 5
        }
    },

    cumulativeChallenge: {
        name: 'Cumulative Steps Challenge',
        type: 'steps' as const,
        startDate: new Date('2025-02-01'),
        endDate: new Date('2025-02-07'),
        goal: {
            value: 50000,
            isDaily: false
        }
    },

    // Datos de actividad de prueba
    validActivity: {
        date: new Date('2025-02-01'),
        type: 'steps' as const,
        value: 12000
    }
};

export const createTestUser = async (userData = testData.validUser) => {
    const user = new User(userData);
    return await user.save();
};

export const createTestChallenge = async (challengeData?: Partial<typeof testData.validChallenge>) => {
    const challenge = new Challenge({
        ...testData.validChallenge,
        ...challengeData
    });
    return await challenge.save();
};

export const createTestUserChallenge = async (userId: Types.ObjectId, challengeId: Types.ObjectId) => {
    const userChallenge = new UserChallenge({
        userId,
        challengeId,
        progress: {
            currentValue: 0,
            percentage: 0,
            daysCompleted: 0,
            isCompleted: false
        }
    });
    return await userChallenge.save();
};

export const createTestActivity = async (
    userId: Types.ObjectId,
    activityData = testData.validActivity
) => {
    const activity = new DailyActivity({
        userId,
        ...activityData
    });
    return await activity.save();
};

// Generar ObjectId válido para tests
export const generateObjectId = () => new Types.ObjectId();

// Generar ObjectId como string para tests
export const generateObjectIdString = () => new Types.ObjectId().toString();

// Función para esperar un delay en tests asíncronos
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Función para crear múltiples usuarios de prueba
export const createMultipleUsers = async (count: number) => {
    const users: any[] = [];
    for (let i = 0; i < count; i++) {
        const user = await createTestUser({
            name: `Test User ${i + 1}`,
            email: `test${i + 1}@example.com`
        });
        users.push(user);
    }
    return users;
};

// Función para crear múltiples actividades para un usuario
export const createMultipleActivities = async (
    userId: Types.ObjectId,
    activities: Array<{ date: Date; type: 'steps' | 'sleep' | 'cardio_points'; value: number }>
) => {
    const createdActivities: any[] = [];
    for (const activityData of activities) {
        const activity = await createTestActivity(userId, activityData as any);
        createdActivities.push(activity);
    }
    return createdActivities;
};

// Datos de ejemplo para tests de progreso
export const createWeeklyActivities = (userId: Types.ObjectId) => [
    { date: new Date('2025-02-01'), type: 'steps' as const, value: 8000 },
    { date: new Date('2025-02-02'), type: 'steps' as const, value: 12000 },
    { date: new Date('2025-02-03'), type: 'steps' as const, value: 15000 },
    { date: new Date('2025-02-04'), type: 'steps' as const, value: 9000 },
    { date: new Date('2025-02-05'), type: 'steps' as const, value: 11000 },
    { date: new Date('2025-02-06'), type: 'steps' as const, value: 13000 },
    { date: new Date('2025-02-07'), type: 'steps' as const, value: 10000 }
];

// Matcher personalizado para ObjectIds
expect.extend({
    toBeValidObjectId(received: any) {
        const isValid = Types.ObjectId.isValid(received);
        if (isValid) {
            return {
                message: () => `Expected ${received} not to be a valid ObjectId`,
                pass: true,
            };
        } else {
            return {
                message: () => `Expected ${received} to be a valid ObjectId`,
                pass: false,
            };
        }
    },
});

declare global {
    namespace jest {
        interface Matchers<R> {
            toBeValidObjectId(): R;
        }
    }
}
