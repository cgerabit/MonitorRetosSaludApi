import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
    error: any,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    console.error('Error no manejado:', error);

    // Error de validación de MongoDB
    if (error.name === 'ValidationError') {
        const errors = Object.values(error.errors).map((err: any) => ({
            field: err.path,
            message: err.message
        }));

        res.status(400).json({
            success: false,
            message: 'Datos inválidos',
            errors
        });
        return;
    }

    // Error de clave duplicada
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        res.status(409).json({
            success: false,
            message: `Ya existe un registro con este ${field}`
        });
        return;
    }

    // Error de casting (ID inválido)
    if (error.name === 'CastError') {
        res.status(400).json({
            success: false,
            message: 'ID inválido'
        });
        return;
    }

    // Error genérico
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
    });
};

export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({
        success: false,
        message: `Endpoint no encontrado: ${req.method} ${req.path}`,
        availableEndpoints: {
            users: 'GET,POST /api/users',
            challenges: 'GET,POST /api/challenges',
            userChallenges: 'POST /api/user-challenges/join, GET /api/user-challenges/user/:userId',
            activities: 'POST /api/activities, GET /api/activities/user/:userId',
            health: 'GET /api/health'
        }
    });
};
