import Joi from 'joi';

// Validación para crear usuario
export const createUserSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required()
        .messages({
            'string.empty': 'El nombre es requerido',
            'string.min': 'El nombre debe tener al menos 2 caracteres',
            'string.max': 'El nombre no puede exceder 100 caracteres'
        }),
    email: Joi.string()
        .email()
        .lowercase()
        .required()
        .messages({
            'string.email': 'Debe ser un email válido',
            'string.empty': 'El email es requerido'
        })
});

// Validación para crear reto
export const createChallengeSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(3)
        .max(200)
        .required()
        .messages({
            'string.empty': 'El nombre del reto es requerido',
            'string.min': 'El nombre debe tener al menos 3 caracteres',
            'string.max': 'El nombre no puede exceder 200 caracteres'
        }),
    type: Joi.string()
        .valid('steps', 'sleep', 'cardio_points')
        .required()
        .messages({
            'any.only': 'El tipo debe ser: steps, sleep o cardio_points',
            'any.required': 'El tipo de reto es requerido'
        }),
    startDate: Joi.date()
        .iso()
        .required()
        .messages({
            'date.base': 'La fecha de inicio debe ser válida',
            'any.required': 'La fecha de inicio es requerida'
        }),
    endDate: Joi.date()
        .iso()
        .greater(Joi.ref('startDate'))
        .required()
        .messages({
            'date.base': 'La fecha de fin debe ser válida',
            'date.greater': 'La fecha de fin debe ser posterior a la fecha de inicio',
            'any.required': 'La fecha de fin es requerida'
        }),
    goal: Joi.object({
        value: Joi.number()
            .positive()
            .required()
            .messages({
                'number.positive': 'El valor de la meta debe ser mayor a 0',
                'any.required': 'El valor de la meta es requerido'
            }),
        isDaily: Joi.boolean()
            .required()
            .messages({
                'any.required': 'El tipo de meta es requerido'
            }),
        daysRequired: Joi.when('isDaily', {
            is: true,
            then: Joi.number().positive().required().messages({
                'number.positive': 'Los días requeridos deben ser mayor a 0',
                'any.required': 'Los días requeridos son necesarios para metas diarias'
            }),
            otherwise: Joi.forbidden()
        })
    }).required()
});

// Validación para unirse a un reto
export const joinChallengeSchema = Joi.object({
    userId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            'string.pattern.base': 'ID de usuario inválido',
            'any.required': 'El ID del usuario es requerido'
        }),
    challengeId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            'string.pattern.base': 'ID de reto inválido',
            'any.required': 'El ID del reto es requerido'
        })
});

// Validación para registrar actividad diaria
export const dailyActivitySchema = Joi.object({
    userId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            'string.pattern.base': 'ID de usuario inválido',
            'any.required': 'El ID del usuario es requerido'
        }),
    date: Joi.date()
        .iso()
        .max('now')
        .required()
        .messages({
            'date.base': 'La fecha debe ser válida',
            'date.max': 'No se pueden registrar actividades de fechas futuras',
            'any.required': 'La fecha es requerida'
        }),
    type: Joi.string()
        .valid('steps', 'sleep', 'cardio_points')
        .required()
        .messages({
            'any.only': 'El tipo debe ser: steps, sleep o cardio_points',
            'any.required': 'El tipo de actividad es requerido'
        }),
    value: Joi.number()
        .min(0)
        .required()
        .messages({
            'number.min': 'El valor no puede ser negativo',
            'any.required': 'El valor de la actividad es requerido'
        })
});

// Validación para parámetros de consulta
export const userIdParamSchema = Joi.object({
    userId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            'string.pattern.base': 'ID de usuario inválido',
            'any.required': 'El ID del usuario es requerido'
        })
});

export const challengeIdParamSchema = Joi.object({
    challengeId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            'string.pattern.base': 'ID de reto inválido',
            'any.required': 'El ID del reto es requerido'
        })
});
