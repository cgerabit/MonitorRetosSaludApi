import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';

export const validateBody = (schema: Schema) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false, // Mostrar todos los errores
            stripUnknown: true // Remover campos no especificados
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));

            res.status(400).json({
                success: false,
                message: 'Datos de entrada inválidos',
                errors
            });
            return;
        }

        req.body = value; // Usar los datos validados y limpiados
        next();
    };
};

export const validateParams = (schema: Schema) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const { error, value } = schema.validate(req.params, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));

            res.status(400).json({
                success: false,
                message: 'Parámetros inválidos',
                errors
            });
            return;
        }

        req.params = value;
        next();
    };
};

export const validateQuery = (schema: Schema) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const { error, value } = schema.validate(req.query, {
            abortEarly: false,
            stripUnknown: true
        });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));

            res.status(400).json({
                success: false,
                message: 'Parámetros de consulta inválidos',
                errors
            });
            return;
        }

        req.query = value;
        next();
    };
};
