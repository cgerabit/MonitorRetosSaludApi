import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wellness_challenges';

        await mongoose.connect(mongoURI);

        console.log('🔗 MongoDB conectado exitosamente');
        console.log(`📍 Base de datos: ${mongoose.connection.name}`);
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error);
        console.log('⚠️  Continuando sin base de datos - Instala MongoDB para funcionalidad completa');
        console.log('📖 Guía: https://docs.mongodb.com/manual/installation/');
        // No terminar el proceso, continuar sin BD
    }
};

// Manejo de eventos de conexión
mongoose.connection.on('disconnected', () => {
    console.log('⚠️ MongoDB desconectado');
});

mongoose.connection.on('error', (error) => {
    console.error('❌ Error en MongoDB:', error);
});

export default connectDB;
