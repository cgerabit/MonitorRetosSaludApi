import { Request, Response } from 'express';
import { User } from '../models/User';

export class UserController {
    /**
     * Crear un nuevo usuario
     */
    static async createUser(req: Request, res: Response): Promise<void> {
        try {
            const { name, email } = req.body;

            // Verificar si el usuario ya existe
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                res.status(409).json({
                    success: false,
                    message: 'Ya existe un usuario con este email'
                });
                return;
            }

            // Crear nuevo usuario
            const user = new User({ name, email });
            await user.save();

            res.status(201).json({
                success: true,
                message: 'Usuario creado exitosamente',
                data: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    createdAt: user.createdAt
                }
            });
        } catch (error) {
            console.error('Error creando usuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener todos los usuarios
     */
    static async getUsers(_req: Request, res: Response): Promise<void> {
        try {
            const users = await User.find({}, 'name email createdAt')
                .sort({ createdAt: -1 });

            res.json({
                success: true,
                data: users,
                count: users.length
            });
        } catch (error) {
            console.error('Error obteniendo usuarios:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }

    /**
     * Obtener un usuario por ID
     */
    static async getUserById(req: Request, res: Response): Promise<void> {
        try {
            const { userId } = req.params;

            const user = await User.findById(userId, 'name email createdAt');
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
                return;
            }

            res.json({
                success: true,
                data: user
            });
        } catch (error) {
            console.error('Error obteniendo usuario:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
}
