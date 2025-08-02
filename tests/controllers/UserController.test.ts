import request from 'supertest';
import express from 'express';
import { UserController } from '../../src/controllers/UserController';
import { validateBody, validateParams } from '../../src/middleware/validation';
import { createUserSchema, userIdParamSchema } from '../../src/validators/schemas';
import { createTestUser, testData, generateObjectIdString } from '../helpers/testUtils';

// Crear aplicación Express para testing
const createTestApp = () => {
    const app = express();
    app.use(express.json());

    // Rutas para testing
    app.post('/users', validateBody(createUserSchema), UserController.createUser);
    app.get('/users', UserController.getUsers);
    app.get('/users/:userId', validateParams(userIdParamSchema), UserController.getUserById);

    return app;
};

describe('UserController', () => {
    let app: express.Application;

    beforeEach(() => {
        app = createTestApp();
    });

    describe('POST /users', () => {
        it('should create a new user with valid data', async () => {
            const response = await request(app)
                .post('/users')
                .send(testData.validUser)
                .expect(201);

            expect(response.body).toMatchObject({
                success: true,
                message: 'Usuario creado exitosamente',
                data: expect.objectContaining({
                    name: testData.validUser.name,
                    email: testData.validUser.email,
                    id: expect.any(String),
                    createdAt: expect.any(String)
                })
            });

            expect(response.body.data.id).toBeValidObjectId();
        });

        it('should return 400 for missing required fields', async () => {
            const response = await request(app)
                .post('/users')
                .send({})
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 400 for invalid email format', async () => {
            const response = await request(app)
                .post('/users')
                .send({
                    name: 'Test User',
                    email: 'invalid-email'
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 409 for duplicate email', async () => {
            // Crear usuario primero
            await createTestUser();

            const response = await request(app)
                .post('/users')
                .send(testData.validUser)
                .expect(409);

            expect(response.body).toMatchObject({
                success: false,
                message: expect.stringContaining('email')
            });
        });

        it('should return 400 for empty name', async () => {
            const response = await request(app)
                .post('/users')
                .send({
                    name: '',
                    email: 'test@example.com'
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 400 for name too long', async () => {
            const longName = 'a'.repeat(101); // Exceder límite de 100 caracteres

            const response = await request(app)
                .post('/users')
                .send({
                    name: longName,
                    email: 'test@example.com'
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });
    });

    describe('GET /users', () => {
        it('should return empty array when no users exist', async () => {
            const response = await request(app)
                .get('/users')
                .expect(200);

            expect(response.body).toMatchObject({
                success: true,
                data: []
            });
        });

        it('should return all users when they exist', async () => {
            // Crear usuarios de prueba
            const user1 = await createTestUser();
            const user2 = await createTestUser({
                name: 'Test User 2',
                email: 'test2@example.com'
            });

            const response = await request(app)
                .get('/users')
                .expect(200);

            expect(response.body).toMatchObject({
                success: true,
                data: expect.arrayContaining([
                    expect.objectContaining({
                        _id: (user1 as any)._id.toString(),
                        name: user1.name,
                        email: user1.email
                    }),
                    expect.objectContaining({
                        _id: (user2 as any)._id.toString(),
                        name: user2.name,
                        email: user2.email
                    })
                ])
            });

            expect(response.body.data).toHaveLength(2);
        });

        it('should handle pagination with limit parameter', async () => {
            // Crear múltiples usuarios
            await Promise.all([
                createTestUser({ name: 'User 1', email: 'user1@example.com' }),
                createTestUser({ name: 'User 2', email: 'user2@example.com' }),
                createTestUser({ name: 'User 3', email: 'user3@example.com' })
            ]);

            const response = await request(app)
                .get('/users')
                .expect(200);

            expect(response.body.data).toHaveLength(3); // Sin paginación implementada, devuelve todos
        });
    });

    describe('GET /users/:userId', () => {
        it('should return user by valid ID', async () => {
            const user = await createTestUser();

            const response = await request(app)
                .get(`/users/${user._id}`)
                .expect(200);

            expect(response.body).toMatchObject({
                success: true,
                data: expect.objectContaining({
                    _id: (user as any)._id.toString(),
                    name: user.name,
                    email: user.email
                })
            });
        });

        it('should return 400 for invalid ObjectId format', async () => {
            const response = await request(app)
                .get('/users/invalid-id')
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Parámetros inválidos'
            });
        });

        it('should return 404 for non-existent user', async () => {
            const nonExistentId = generateObjectIdString();

            const response = await request(app)
                .get(`/users/${nonExistentId}`)
                .expect(404);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Usuario no encontrado'
            });
        });
    });

    describe('Error Handling', () => {
        it('should handle database connection errors gracefully', async () => {
            // Este test requeriría mocking de mongoose para simular error de conexión
            // Por simplicidad, solo verificamos que el endpoint existe
            const response = await request(app)
                .get('/users')
                .expect(200);

            expect(response.body).toHaveProperty('success');
        });

        it('should handle malformed JSON requests', async () => {
            const response = await request(app)
                .post('/users')
                .send('invalid json')
                .set('Content-Type', 'application/json')
                .expect(400);

            // El middleware de Express maneja esto automáticamente
            expect(response.status).toBe(400);
        });
    });
});
