import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../src/models/User';
import { Challenge } from '../src/models/Challenge';
import { UserChallenge } from '../src/models/UserChallenge';
import { DailyActivity } from '../src/models/DailyActivity';

// Cargar variables de entorno
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wellness-challenges';

async function seedDatabase(): Promise<void> {
    try {
        // Conectar a MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('🟢 Conectado a MongoDB');

        // Limpiar base de datos
        await User.deleteMany({});
        await Challenge.deleteMany({});
        await UserChallenge.deleteMany({});
        await DailyActivity.deleteMany({});
        console.log('🧹 Base de datos limpiada');

        // Crear usuarios
        const users = await User.insertMany([
            { name: 'Ana García', email: 'ana.garcia@email.com' },
            { name: 'Carlos Ruiz', email: 'carlos.ruiz@email.com' },
            { name: 'María López', email: 'maria.lopez@email.com' },
            { name: 'Juan Pérez', email: 'juan.perez@email.com' },
            { name: 'Sofía Martín', email: 'sofia.martin@email.com' }
        ]);
        console.log(`👥 ${users.length} usuarios creados`);

        // Crear retos
        const challenges = await Challenge.insertMany([
            {
                name: 'Caminar 10,000 Pasos Diarios',
                type: 'steps',
                startDate: new Date('2025-02-01'),
                endDate: new Date('2025-02-07'),
                goal: {
                    value: 10000,
                    isDaily: true,
                    daysRequired: 5
                }
            },
            {
                name: '50,000 Pasos en una Semana',
                type: 'steps',
                startDate: new Date('2025-02-01'),
                endDate: new Date('2025-02-07'),
                goal: {
                    value: 50000,
                    isDaily: false
                }
            },
            {
                name: 'Dormir 8 Horas por Noche',
                type: 'sleep',
                startDate: new Date('2025-02-01'),
                endDate: new Date('2025-02-07'),
                goal: {
                    value: 8,
                    isDaily: true,
                    daysRequired: 6
                }
            },
            {
                name: 'Acumular 400 Puntos de Cardio',
                type: 'cardio_points',
                startDate: new Date('2025-02-01'),
                endDate: new Date('2025-02-07'),
                goal: {
                    value: 400,
                    isDaily: false
                }
            }
        ]);
        console.log(`🎯 ${challenges.length} retos creados`);

        // Unir usuarios a retos
        const userChallenges: any[] = [];
        for (let i = 0; i < users.length; i++) {
            for (let j = 0; j < challenges.length; j++) {
                // No todos los usuarios se unen a todos los retos
                if (Math.random() > 0.3) {
                    userChallenges.push({
                        userId: users[i]._id,
                        challengeId: challenges[j]._id
                    });
                }
            }
        }

        const insertedUserChallenges = await UserChallenge.insertMany(userChallenges);
        console.log(`🤝 ${insertedUserChallenges.length} participaciones en retos creadas`);

        // Crear actividades para los usuarios
        const activities: any[] = [];
        const startDate = new Date('2025-02-01');
        const endDate = new Date('2025-02-07');

        for (let i = 0; i < users.length; i++) {
            const user = users[i];

            // Generar actividades para cada día
            for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
                const currentDate = new Date(d);

                // Pasos (varía entre 5,000 y 15,000)
                activities.push({
                    userId: user._id,
                    date: currentDate,
                    type: 'steps',
                    value: Math.floor(Math.random() * 10000) + 5000
                });

                // Sueño (varía entre 6 y 9 horas)
                activities.push({
                    userId: user._id,
                    date: currentDate,
                    type: 'sleep',
                    value: Math.random() * 3 + 6
                });

                // Puntos de cardio (50% de probabilidad, entre 30 y 120 puntos)
                if (Math.random() > 0.5) {
                    activities.push({
                        userId: user._id,
                        date: currentDate,
                        type: 'cardio_points',
                        value: Math.floor(Math.random() * 90) + 30
                    });
                }
            }
        }

        const insertedActivities = await DailyActivity.insertMany(activities);
        console.log(`📊 ${insertedActivities.length} actividades creadas`);

        console.log('\n✅ Base de datos poblada exitosamente!');
        console.log('\n📊 Estadísticas:');
        console.log(`   • Usuarios: ${users.length}`);
        console.log(`   • Retos: ${challenges.length}`);
        console.log(`   • Participaciones: ${insertedUserChallenges.length}`);
        console.log(`   • Actividades: ${insertedActivities.length}`);

        console.log('\n🔗 IDs de ejemplo para Postman:');
        console.log(`   • Usuario ID: ${users[0]._id}`);
        console.log(`   • Reto ID: ${challenges[0]._id}`);

    } catch (error) {
        console.error('❌ Error poblando la base de datos:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Desconectado de MongoDB');
        process.exit(0);
    }
}

// Ejecutar solo si es llamado directamente
if (require.main === module) {
    seedDatabase();
}

export default seedDatabase;
