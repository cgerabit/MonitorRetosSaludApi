import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongoServer: MongoMemoryServer;

// Setup antes de todos los tests
beforeAll(async () => {
    // Crear servidor MongoDB en memoria
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Conectar a la base de datos de prueba
    await mongoose.connect(mongoUri);
});

// Cleanup después de todos los tests
afterAll(async () => {
    // Cerrar conexión y servidor
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
});

// Limpiar base de datos entre tests
afterEach(async () => {
    const collections = mongoose.connection.collections;

    for (const key in collections) {
        const collection = collections[key];
        await collection.deleteMany({});
    }
});

// Configuración global de Jest
jest.setTimeout(30000);
