import express, { Application } from 'express';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import connectDB from './config/database';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Cargar variables de entorno
dotenv.config();

const app: Application = express();
const port = process.env.PORT || 3000;

// Conectar a la base de datos
connectDB();

// Middleware global
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Headers CORS básicos
app.use((_req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
});

// Documentación Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API Retos de Bienestar - Documentación',
    swaggerOptions: {
        docExpansion: 'list',
        filter: true,
        showRequestDuration: true
    }
}));

// Ruta de bienvenida
app.get('/', (_req, res) => {
    res.json({
        success: true,
        message: '🏆 API de Retos de Bienestar',
        description: 'Sistema para gestionar retos de salud y bienestar',
        version: '1.0.0',
        documentation: '/api-docs',
        endpoints: {
            users: '/api/users',
            challenges: '/api/challenges',
            userChallenges: '/api/user-challenges',
            activities: '/api/activities',
            health: '/api/health'
        },
        timestamp: new Date().toISOString()
    });
});

// Rutas de la API
app.use('/api', routes);

// Middleware de manejo de errores
app.use(notFoundHandler);
app.use(errorHandler);

// Iniciar el servidor
const server = app.listen(port, () => {
    console.log('');
    console.log('🏆 ===================================');
    console.log('   API de Retos de Bienestar');
    console.log('🏆 ===================================');
    console.log(`🚀 Servidor ejecutándose en http://localhost:${port}`);
    console.log(`📁 Proyecto: ${process.cwd()}`);
    console.log(`⏰ Iniciado en: ${new Date().toLocaleString()}`);
    console.log('');
    console.log('📋 Endpoints disponibles:');
    console.log(`   GET  / - Información de la API`);
    console.log(`   GET  /api/health - Estado de la API`);
    console.log(`   POST /api/users - Crear usuario`);
    console.log(`   GET  /api/users - Listar usuarios`);
    console.log(`   POST /api/challenges - Crear reto`);
    console.log(`   GET  /api/challenges - Listar retos`);
    console.log(`   POST /api/user-challenges/join - Unirse a reto`);
    console.log(`   POST /api/activities - Registrar actividad`);
    console.log('');
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
    console.log('⚠️ SIGTERM recibido, cerrando servidor...');
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});

export default app;
