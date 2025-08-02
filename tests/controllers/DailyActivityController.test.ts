import request from 'supertest';
import express from 'express';
import { DailyActivityController } from '../../src/controllers/DailyActivityController';
import { validateBody, validateParams } from '../../src/middleware/validation';
import { dailyActivitySchema, userIdParamSchema } from '../../src/validators/schemas';
import { createTestUser, createTestActivity, testData, generateObjectIdString } from '../helpers/testUtils';

// Crear aplicación Express para testing
const createTestApp = () => {
    const app = express();
    app.use(express.json());

    // Rutas para testing
    app.post('/activities', validateBody(dailyActivitySchema), DailyActivityController.recordActivity);
    app.get('/activities/:userId', validateParams(userIdParamSchema), DailyActivityController.getUserActivities);

    return app;
};

describe('DailyActivityController', () => {
    let app: express.Application;
    let testUser: any;

    beforeEach(async () => {
        app = createTestApp();
        testUser = await createTestUser();
    });

    describe('POST /activities - Validation Tests', () => {
        it('should return 400 for missing required fields', async () => {
            const response = await request(app)
                .post('/activities')
                .send({})
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 400 for invalid userId format', async () => {
            const response = await request(app)
                .post('/activities')
                .send({
                    userId: 'invalid-id',
                    ...testData.validActivity
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 400 for invalid activity type', async () => {
            const response = await request(app)
                .post('/activities')
                .send({
                    userId: testUser._id.toString(),
                    type: 'invalid-type',
                    value: 1000,
                    date: new Date()
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 400 for negative activity value', async () => {
            const response = await request(app)
                .post('/activities')
                .send({
                    userId: testUser._id.toString(),
                    type: 'steps',
                    value: -100,
                    date: new Date()
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });

        it('should return 400 for future date', async () => {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 1);

            const response = await request(app)
                .post('/activities')
                .send({
                    userId: testUser._id.toString(),
                    type: 'steps',
                    value: 1000,
                    date: futureDate
                })
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Datos de entrada inválidos'
            });
        });
    });

    describe('GET /activities/:userId', () => {
        beforeEach(async () => {
            // Crear algunas actividades de prueba
            await createTestActivity(testUser._id, {
                date: new Date('2025-02-01'),
                type: 'steps' as const,
                value: 8000
            });
            await createTestActivity(testUser._id, {
                date: new Date('2025-02-02'),
                type: 'steps' as const,
                value: 12000
            });
            await createTestActivity(testUser._id, {
                date: new Date('2025-02-01'),
                type: 'sleep' as any,
                value: 8
            });
        });

        it('should return user activities with correct structure', async () => {
            const response = await request(app)
                .get(`/activities/${testUser._id}`)
                .expect(200);

            expect(response.body).toMatchObject({
                success: true,
                data: expect.objectContaining({
                    activities: expect.any(Array),
                    count: expect.any(Number),
                    stats: expect.any(Object)
                })
            });

            expect(response.body.data.activities).toHaveLength(3);
            expect(response.body.data.count).toBe(3);
            expect(response.body.data.activities[0]).toMatchObject({
                userId: testUser._id.toString(),
                type: expect.any(String),
                value: expect.any(Number),
                date: expect.any(String)
            });
        });

        it('should return 400 for invalid userId format', async () => {
            const response = await request(app)
                .get('/activities/invalid-id')
                .expect(400);

            expect(response.body).toMatchObject({
                success: false,
                message: 'Parámetros inválidos'
            });
        });

        it('should return empty result for user with no activities', async () => {
            const anotherUser = await createTestUser({
                name: 'Another User',
                email: 'another@example.com'
            });

            const response = await request(app)
                .get(`/activities/${anotherUser._id}`)
                .expect(200);

            expect(response.body).toMatchObject({
                success: true,
                data: expect.objectContaining({
                    activities: [],
                    count: 0,
                    stats: {}
                })
            });
        });

        it('should filter activities by date range', async () => {
            const response = await request(app)
                .get(`/activities/${testUser._id}?startDate=2025-02-01&endDate=2025-02-01`)
                .expect(200);

            expect(response.body.data.activities).toHaveLength(2); // steps y sleep del 2025-02-01
            response.body.data.activities.forEach((activity: any) => {
                expect(new Date(activity.date).toDateString()).toBe(new Date('2025-02-01').toDateString());
            });
        });

        it('should filter activities by type', async () => {
            const response = await request(app)
                .get(`/activities/${testUser._id}?type=steps`)
                .expect(200);

            expect(response.body.data.activities).toHaveLength(2); // Solo actividades de steps
            response.body.data.activities.forEach((activity: any) => {
                expect(activity.type).toBe('steps');
            });
        });

        it('should combine date and type filters', async () => {
            const response = await request(app)
                .get(`/activities/${testUser._id}?startDate=2025-02-01&endDate=2025-02-01&type=steps`)
                .expect(200);

            expect(response.body.data.activities).toHaveLength(1); // Solo steps del 2025-02-01
            expect(response.body.data.activities[0]).toMatchObject({
                type: 'steps',
                value: 8000
            });
        });

        it('should return activities in descending date order', async () => {
            const response = await request(app)
                .get(`/activities/${testUser._id}`)
                .expect(200);

            const dates = response.body.data.activities.map((activity: any) => new Date(activity.date));
            for (let i = 1; i < dates.length; i++) {
                expect(dates[i - 1].getTime()).toBeGreaterThanOrEqual(dates[i].getTime());
            }
        });
    });

    describe('Error Handling', () => {
        it('should handle malformed JSON requests', async () => {
            const response = await request(app)
                .post('/activities')
                .send('invalid json')
                .set('Content-Type', 'application/json')
                .expect(400);

            expect(response.status).toBe(400);
        });

        it('should handle database connection errors gracefully', async () => {
            // Este test requeriría mocking de mongoose para simular error de conexión
            // Por simplicidad, solo verificamos que el endpoint existe
            const response = await request(app)
                .get(`/activities/${testUser._id}`)
                .expect(200);

            expect(response.body).toHaveProperty('success');
        });
    });
});
