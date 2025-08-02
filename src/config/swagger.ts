import swaggerJsdoc from 'swagger-jsdoc';
import { SwaggerDefinition } from 'swagger-jsdoc';

const swaggerDefinition: SwaggerDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'API de Retos de Bienestar',
        version: '1.0.0',
        description: `
    Sistema para gestionar retos de salud y bienestar.
    
    ## Características Principales:
    - Gestión de usuarios
    - Creación y administración de retos
    - Registro de actividades diarias
    - Cálculo automático de progreso
    - Leaderboards competitivos
    - Manejo de concurrencia con transacciones
    
    ## Tipos de Retos:
    - **Meta Diaria**: Cumplir una meta específica por días requeridos (ej: 10,000 pasos, 5 de 7 días)
    - **Meta Acumulativa**: Alcanzar un total durante el período del reto (ej: 50,000 pasos en una semana)
    
    ## Tipos de Actividades:
    - **steps**: Pasos caminados
    - **sleep**: Horas de sueño
    - **cardio_points**: Puntos de ejercicio cardiovascular
    `,
        contact: {
            name: 'API Support',
            email: 'support@wellness-api.com'
        },
        license: {
            name: 'MIT',
            url: 'https://opensource.org/licenses/MIT'
        }
    },
    servers: [
        {
            url: 'http://localhost:3001',
            description: 'Servidor de Desarrollo'
        }
    ],
    components: {
        schemas: {
            User: {
                type: 'object',
                required: ['name', 'email'],
                properties: {
                    _id: {
                        type: 'string',
                        description: 'ID único del usuario',
                        example: '507f1f77bcf86cd799439011'
                    },
                    name: {
                        type: 'string',
                        description: 'Nombre completo del usuario',
                        example: 'Ana García',
                        minLength: 2,
                        maxLength: 100
                    },
                    email: {
                        type: 'string',
                        format: 'email',
                        description: 'Correo electrónico único',
                        example: 'ana.garcia@email.com'
                    },
                    createdAt: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Fecha de creación'
                    },
                    updatedAt: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Fecha de última actualización'
                    }
                }
            },
            Challenge: {
                type: 'object',
                required: ['name', 'type', 'startDate', 'endDate', 'goal'],
                properties: {
                    _id: {
                        type: 'string',
                        description: 'ID único del reto',
                        example: '507f1f77bcf86cd799439012'
                    },
                    name: {
                        type: 'string',
                        description: 'Nombre descriptivo del reto',
                        example: 'Caminar 10,000 Pasos Diarios',
                        minLength: 5,
                        maxLength: 200
                    },
                    type: {
                        type: 'string',
                        enum: ['steps', 'sleep', 'cardio_points'],
                        description: 'Tipo de actividad del reto'
                    },
                    startDate: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Fecha de inicio del reto',
                        example: '2025-02-01T00:00:00.000Z'
                    },
                    endDate: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Fecha de fin del reto',
                        example: '2025-02-07T23:59:59.000Z'
                    },
                    goal: {
                        type: 'object',
                        required: ['value', 'isDaily'],
                        properties: {
                            value: {
                                type: 'number',
                                minimum: 0,
                                description: 'Valor objetivo a alcanzar',
                                example: 10000
                            },
                            isDaily: {
                                type: 'boolean',
                                description: 'Si es meta diaria (true) o acumulativa (false)',
                                example: true
                            },
                            daysRequired: {
                                type: 'number',
                                minimum: 1,
                                description: 'Días requeridos para metas diarias',
                                example: 5
                            }
                        }
                    },
                    isActive: {
                        type: 'boolean',
                        description: 'Si el reto está actualmente activo'
                    },
                    createdAt: {
                        type: 'string',
                        format: 'date-time'
                    },
                    updatedAt: {
                        type: 'string',
                        format: 'date-time'
                    }
                }
            },
            UserChallenge: {
                type: 'object',
                required: ['userId', 'challengeId'],
                properties: {
                    _id: {
                        type: 'string',
                        example: '507f1f77bcf86cd799439013'
                    },
                    userId: {
                        type: 'string',
                        description: 'ID del usuario participante',
                        example: '507f1f77bcf86cd799439011'
                    },
                    challengeId: {
                        type: 'string',
                        description: 'ID del reto',
                        example: '507f1f77bcf86cd799439012'
                    },
                    progress: {
                        type: 'object',
                        properties: {
                            currentValue: {
                                type: 'number',
                                description: 'Valor actual del progreso',
                                example: 7500
                            },
                            percentage: {
                                type: 'number',
                                minimum: 0,
                                maximum: 100,
                                description: 'Porcentaje de completitud',
                                example: 75
                            },
                            daysCompleted: {
                                type: 'number',
                                description: 'Días completados (para metas diarias)',
                                example: 3
                            },
                            isCompleted: {
                                type: 'boolean',
                                description: 'Si el reto está completado',
                                example: false
                            }
                        }
                    },
                    joinedAt: {
                        type: 'string',
                        format: 'date-time'
                    }
                }
            },
            DailyActivity: {
                type: 'object',
                required: ['userId', 'date', 'type', 'value'],
                properties: {
                    _id: {
                        type: 'string',
                        example: '507f1f77bcf86cd799439014'
                    },
                    userId: {
                        type: 'string',
                        description: 'ID del usuario',
                        example: '507f1f77bcf86cd799439011'
                    },
                    date: {
                        type: 'string',
                        format: 'date',
                        description: 'Fecha de la actividad (YYYY-MM-DD)',
                        example: '2025-02-01'
                    },
                    type: {
                        type: 'string',
                        enum: ['steps', 'sleep', 'cardio_points'],
                        description: 'Tipo de actividad registrada'
                    },
                    value: {
                        type: 'number',
                        minimum: 0,
                        description: 'Valor de la actividad',
                        example: 12000
                    },
                    createdAt: {
                        type: 'string',
                        format: 'date-time'
                    },
                    updatedAt: {
                        type: 'string',
                        format: 'date-time'
                    }
                }
            },
            LeaderboardEntry: {
                type: 'object',
                properties: {
                    userId: {
                        type: 'string',
                        example: '507f1f77bcf86cd799439011'
                    },
                    userName: {
                        type: 'string',
                        example: 'Ana García'
                    },
                    progress: {
                        type: 'object',
                        properties: {
                            currentValue: {
                                type: 'number',
                                example: 7500
                            },
                            percentage: {
                                type: 'number',
                                example: 75
                            },
                            daysCompleted: {
                                type: 'number',
                                example: 3
                            },
                            isCompleted: {
                                type: 'boolean',
                                example: false
                            }
                        }
                    },
                    rank: {
                        type: 'number',
                        description: 'Posición en el leaderboard',
                        example: 1
                    }
                }
            },
            Error: {
                type: 'object',
                properties: {
                    success: {
                        type: 'boolean',
                        example: false
                    },
                    message: {
                        type: 'string',
                        example: 'Error message'
                    },
                    error: {
                        type: 'string',
                        example: 'Detailed error information'
                    }
                }
            },
            Success: {
                type: 'object',
                properties: {
                    success: {
                        type: 'boolean',
                        example: true
                    },
                    message: {
                        type: 'string',
                        example: 'Operation completed successfully'
                    },
                    data: {
                        type: 'object',
                        description: 'Response data'
                    }
                }
            }
        },
        responses: {
            BadRequest: {
                description: 'Error de validación',
                content: {
                    'application/json': {
                        schema: {
                            $ref: '#/components/schemas/Error'
                        },
                        example: {
                            success: false,
                            message: 'Error de validación',
                            error: 'El campo "name" es requerido'
                        }
                    }
                }
            },
            NotFound: {
                description: 'Recurso no encontrado',
                content: {
                    'application/json': {
                        schema: {
                            $ref: '#/components/schemas/Error'
                        },
                        example: {
                            success: false,
                            message: 'Recurso no encontrado',
                            error: 'Usuario no encontrado'
                        }
                    }
                }
            },
            InternalServerError: {
                description: 'Error interno del servidor',
                content: {
                    'application/json': {
                        schema: {
                            $ref: '#/components/schemas/Error'
                        },
                        example: {
                            success: false,
                            message: 'Error interno del servidor',
                            error: 'Database connection failed'
                        }
                    }
                }
            }
        }
    },
    tags: [
        {
            name: 'General',
            description: 'Endpoints generales de la API'
        },
        {
            name: 'Users',
            description: 'Gestión de usuarios'
        },
        {
            name: 'Challenges',
            description: 'Gestión de retos'
        },
        {
            name: 'User Challenges',
            description: 'Participación en retos y leaderboards'
        },
        {
            name: 'Activities',
            description: 'Registro y consulta de actividades'
        }
    ]
};

const options = {
    definition: swaggerDefinition,
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'] // rutas donde están las anotaciones
};

export const swaggerSpec = swaggerJsdoc(options);
