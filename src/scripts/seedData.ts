import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { Challenge } from '../models/Challenge';

// Cargar variables de entorno
dotenv.config();

const seedData = async () => {
    try {
        // Conectar a MongoDB
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wellness_challenges';
        await mongoose.connect(mongoURI);
        console.log('📡 Conectado a MongoDB');

        // Limpiar datos existentes
        await User.deleteMany({});
        await Challenge.deleteMany({});
        console.log('🧹 Datos existentes eliminados');

        // Crear usuarios de ejemplo
        const users = await User.create([
            {
                name: 'Ana García',
                email: 'ana.garcia@email.com'
            },
            {
                name: 'Carlos López',
                email: 'carlos.lopez@email.com'
            },
            {
                name: 'María Rodríguez',
                email: 'maria.rodriguez@email.com'
            },
            {
                name: 'Juan Martínez',
                email: 'juan.martinez@email.com'
            }
        ]);

        console.log(`👥 ${users.length} usuarios creados`);

        // Crear retos de ejemplo
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const nextWeek = new Date(now);
        nextWeek.setDate(nextWeek.getDate() + 7);

        const challenges = await Challenge.create([
            {
                name: 'Reto de 10,000 Pasos Diarios',
                type: 'steps',
                startDate: now,
                endDate: nextWeek,
                goal: {
                    value: 10000,
                    isDaily: true,
                    daysRequired: 5
                }
            },
            {
                name: 'Meta de 70,000 Pasos en 7 Días',
                type: 'steps',
                startDate: now,
                endDate: nextWeek,
                goal: {
                    value: 70000,
                    isDaily: false
                }
            },
            {
                name: 'Dormir 8 Horas por Noche',
                type: 'sleep',
                startDate: now,
                endDate: nextWeek,
                goal: {
                    value: 8,
                    isDaily: true,
                    daysRequired: 6
                }
            },
            {
                name: 'Acumular 500 Puntos de Cardio',
                type: 'cardio_points',
                startDate: now,
                endDate: nextWeek,
                goal: {
                    value: 500,
                    isDaily: false
                }
            },
            {
                name: 'Reto Futuro - Pasos de Agosto',
                type: 'steps',
                startDate: tomorrow,
                endDate: new Date(tomorrow.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 días
                goal: {
                    value: 300000,
                    isDaily: false
                }
            }
        ]);

        console.log(`🏆 ${challenges.length} retos creados`);

        console.log('\n✅ Datos de ejemplo creados exitosamente');
        console.log('\n📋 Usuarios creados:');
        users.forEach(user => {
            console.log(`   - ${user.name} (${user.email}) - ID: ${user._id}`);
        });

        console.log('\n🏆 Retos creados:');
        challenges.forEach(challenge => {
            const status = now >= challenge.startDate && now <= challenge.endDate ? '🟢 Activo' : '🔴 Inactivo';
            console.log(`   - ${challenge.name} (${challenge.type}) - ${status} - ID: ${challenge._id}`);
        });

        console.log('\n🚀 Puedes probar la API con estos datos!');

    } catch (error) {
        console.error('❌ Error creando datos de ejemplo:', error);
    } finally {
        mongoose.connection.close();
        console.log('\n📡 Conexión a MongoDB cerrada');
    }
};

// Ejecutar solo si se llama directamente
if (require.main === module) {
    seedData();
}

export default seedData;
