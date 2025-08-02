# 🏆 MonitorRetosSaludApi

> Sistema completo para gestionar retos de salud y bienestar

## 📋 Descripción

API RESTful desarrollada con **Node.js**, **Express** y **TypeScript** que permite gestionar el progreso de usuarios en distintos retos de salud (pasos, sueño## 🧪 Testing

### Suite de Tests Completa
El proyecto incluye una **suite de tests exhaustiva** con **Jest** y **Supertest** para garantizar la calidad y funcionalidad del código.

#### 📊 Cobertura de Tests
- ✅ **46/46 tests pasando** (100% éxito)
- ✅ **Tests de validación** completos
- ✅ **Tests de integración** funcionales  
- ✅ **Manejo de errores** y casos edge
- ✅ **MongoDB Memory Server** para aislamiento

#### 📝 Tests por Controlador

##### UserController (14 tests)
```bash
POST /users
  ✓ should create a new user with valid data
  ✓ should return 400 for missing required fields
  ✓ should return 400 for invalid email format
  ✓ should return 409 for duplicate email
  ✓ should return 400 for empty name
  ✓ should return 400 for name too long

GET /users
  ✓ should return empty array when no users exist
  ✓ should return all users when they exist
  ✓ should handle pagination with limit parameter

GET /users/:userId
  ✓ should return user by valid ID
  ✓ should return 400 for invalid ObjectId format
  ✓ should return 404 for non-existent user

Error Handling
  ✓ should handle database connection errors gracefully
  ✓ should handle malformed JSON requests
```

##### ChallengeController (18 tests)
```bash
POST /challenges
  ✓ should create a new challenge with valid data
  ✓ should return 400 for missing required fields
  ✓ should return 400 for invalid challenge type
  ✓ should return 400 for negative goal value
  ✓ should return 400 for empty name
  ✓ should return 400 for name too long
  ✓ should create challenge with cumulative goal
  ✓ should return 400 when end date is before start date

GET /challenges
  ✓ should return empty array when no challenges exist
  ✓ should return all challenges when they exist
  ✓ should handle pagination with limit parameter
  ✓ should filter by challenge type

GET /challenges/active
  ✓ should return empty array when no active challenges exist
  ✓ should return only active challenges
  ✓ should include challenges that start today
  ✓ should include challenges that end today

Error Handling
  ✓ should handle malformed JSON requests
  ✓ should handle database connection errors gracefully
```

##### DailyActivityController (14 tests)
```bash
POST /activities - Validation Tests
  ✓ should return 400 for missing required fields
  ✓ should return 400 for invalid userId format
  ✓ should return 400 for invalid activity type
  ✓ should return 400 for negative activity value
  ✓ should return 400 for future date

GET /activities/:userId
  ✓ should return user activities with correct structure
  ✓ should return 400 for invalid userId format
  ✓ should return empty result for user with no activities
  ✓ should filter activities by date range
  ✓ should filter activities by type
  ✓ should combine date and type filters
  ✓ should return activities in descending date order

Error Handling
  ✓ should handle malformed JSON requests
  ✓ should handle database connection errors gracefully
```

### 🚀 Ejecutar Tests

#### Todos los Tests
```bash
npm test
```

#### Tests con Cobertura
```bash
npm run test:coverage
```

#### Tests en Modo Watch
```bash
npm run test:watch
```

#### Tests de un Controlador Específico
```bash
# Solo UserController
npm test -- --testNamePattern="UserController"

# Solo ChallengeController  
npm test -- --testNamePattern="ChallengeController"

# Solo DailyActivityController
npm test -- --testNamePattern="DailyActivityController"
```

### 🛠️ Configuración de Testing

#### Jest Configuration
```javascript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/index.ts'
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts']
};
```

#### Test Database Setup
- **MongoDB Memory Server**: Base de datos en memoria para tests
- **Aislamiento completo**: Cada test suite tiene su propia instancia
- **Limpieza automática**: Base de datos se resetea entre tests

### � Tecnologías Utilizadas

- **Backend**: Node.js, Express.js, TypeScript
- **Base de Datos**: MongoDB con Mongoose
- **Validación**: Joi
- **Testing**: Jest, Supertest, MongoDB Memory Server
- **Desarrollo**: Nodemon, ts-node
- **Estructura**: MVC pattern, Clean Architecture

## 📊 Verificación Manualmanteniendo la integridad de los datos con una estructura escalable y eficiente.

## 🎯 Características Principales

- ✅ **Gestión de Usuarios** - Registro y consulta de usuarios
- ✅ **Retos de Bienestar** - Creación y gestión de retos de salud
- ✅ **Unión a Retos** - Sistema para que usuarios se unan a retos
- ✅ **Registro de Actividades** - Captura diaria de datos con manejo de concurrencia
- ✅ **Cálculo de Progreso** - Actualización automática en tiempo real
- ✅ **Leaderboards** - Clasificaciones por reto
- ✅ **Validaciones Robustas** - Validación de datos con Joi
- ✅ **Manejo de Errores** - Sistema completo de manejo de errores
- ✅ **Arquitectura Escalable** - Separación clara de responsabilidades

## 🏗️ Arquitectura

```
src/
├── config/          # Configuración de base de datos
├── controllers/     # Lógica de controladores
├── middleware/      # Middleware personalizado
├── models/          # Modelos de MongoDB con Mongoose
├── routes/          # Definición de rutas de la API
├── services/        # Lógica de negocio
├── scripts/         # Scripts de utilidades (seed data)
├── utils/           # Utilidades generales
├── validators/      # Esquemas de validación con Joi
└── app.ts          # Aplicación principal
```

## � Instalación y Configuración

### Prerrequisitos
- **Node.js** (v16 o superior)
- **npm** o **yarn**
- **MongoDB** (local o Atlas)
- **Git**

### 1. Clonar el Repositorio
```bash
git clone <tu-repositorio>
cd MonitorRetosSaludApi
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env con tus configuraciones
# MONGODB_URI=mongodb://localhost:27017/wellness_challenges
# PORT=3000
```

### 4. Iniciar MongoDB
```bash
# Opción 1: MongoDB local
mongod

# Opción 2: MongoDB Atlas (configurar MONGODB_URI)
# Opción 3: Docker
docker run --name mongodb -p 27017:27017 -d mongo
```

### 5. Ejecutar la Aplicación

#### Desarrollo
```bash
npm run dev
```

#### Producción
```bash
npm run build
npm start
```

#### Datos de Ejemplo
```bash
npm run seed
```

## 📡 API Endpoints

### 🏠 General
- `GET /` - Información de la API
- `GET /api/health` - Estado de salud de la API

### 👥 Usuarios
- `POST /api/users` - Crear usuario
- `GET /api/users` - Listar usuarios
- `GET /api/users/:userId` - Obtener usuario por ID

### 🏆 Retos
- `POST /api/challenges` - Crear reto
- `GET /api/challenges` - Listar retos
- `GET /api/challenges/active` - Retos activos
- `GET /api/challenges/:challengeId` - Obtener reto por ID

### 🤝 Participación en Retos
- `POST /api/user-challenges/join` - Unirse a un reto
- `GET /api/user-challenges/user/:userId` - Retos de un usuario
- `GET /api/user-challenges/leaderboard/:challengeId` - Leaderboard

### 📊 Actividades
- `POST /api/activities` - Registrar actividad diaria
- `GET /api/activities/user/:userId` - Actividades de un usuario
- `GET /api/activities/user/:userId/summary` - Resumen por fecha

## 📖 Ejemplos de Uso

### 1. Crear Usuario
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Ana García",
    "email": "ana.garcia@email.com"
  }'
```

### 2. Crear Reto (Meta Acumulativa)
```bash
curl -X POST http://localhost:3000/api/challenges \
  -H "Content-Type: application/json" \
  -d '{
    "name": "70,000 Pasos en 7 Días",
    "type": "steps",
    "startDate": "2025-08-01T00:00:00.000Z",
    "endDate": "2025-08-07T23:59:59.000Z",
    "goal": {
      "value": 70000,
      "isDaily": false
    }
  }'
```

### 3. Crear Reto (Meta Diaria)
```bash
curl -X POST http://localhost:3000/api/challenges \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dormir 8 Horas - 5 de 7 Días",
    "type": "sleep",
    "startDate": "2025-08-01T00:00:00.000Z",
    "endDate": "2025-08-07T23:59:59.000Z",
    "goal": {
      "value": 8,
      "isDaily": true,
      "daysRequired": 5
    }
  }'
```

### 4. Unirse a un Reto
```bash
curl -X POST http://localhost:3000/api/user-challenges/join \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "60d5ec49eb1d8b001f1c8b8a",
    "challengeId": "60d5ec49eb1d8b001f1c8b8b"
  }'
```

### 5. Registrar Actividad
```bash
curl -X POST http://localhost:3000/api/activities \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "60d5ec49eb1d8b001f1c8b8a",
    "date": "2025-08-01",
    "type": "steps",
    "value": 12000
  }'
```

## �️ Modelos de Datos

### Usuario
```javascript
{
  id: ObjectId,
  name: String,
  email: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Reto
```javascript
{
  id: ObjectId,
  name: String,
  type: "steps" | "sleep" | "cardio_points",
  startDate: Date,
  endDate: Date,
  goal: {
    value: Number,
    isDaily: Boolean,
    daysRequired?: Number // Solo para metas diarias
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Participación en Reto
```javascript
{
  id: ObjectId,
  userId: ObjectId,
  challengeId: ObjectId,
  joinedAt: Date,
  completedAt?: Date,
  progress: Number, // 0-100
  isActive: Boolean,
  isCompleted: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Actividad Diaria
```javascript
{
  id: ObjectId,
  userId: ObjectId,
  date: Date,
  type: "steps" | "sleep" | "cardio_points",
  value: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧠 Lógica de Negocio

### Tipos de Metas

#### Meta Acumulativa
- **Objetivo**: Alcanzar un total durante el período
- **Ejemplo**: 70,000 pasos en 7 días
- **Cálculo**: `progreso = (total_acumulado / meta) * 100`

#### Meta Diaria
- **Objetivo**: Cumplir X días con la meta mínima
- **Ejemplo**: Dormir ≥ 8h al menos 5 de 7 días
- **Cálculo**: `progreso = (días_cumplidos / días_requeridos) * 100`

### Manejo de Concurrencia
- ✅ Uso de **transacciones MongoDB** para operaciones críticas
- ✅ **Actualización acumulativa** de actividades del mismo día
- ✅ **Índices únicos** para prevenir duplicados
- ✅ **Manejo de errores** de concurrencia

### Actualización de Progreso
- ✅ **Automática** al registrar actividades
- ✅ **Tiempo real** con cálculos eficientes
- ✅ **Completación automática** al alcanzar 100%

## 🔧 Tecnologías Utilizadas

- **Backend**: Node.js, Express.js, TypeScript
- **Base de Datos**: MongoDB con Mongoose
- **Validación**: Joi
- **Desarrollo**: Nodemon, ts-node
- **Estructura**: MVC pattern, Clean Architecture

## � Testing

### Endpoints de Prueba
```bash
# Verificar estado de la API
curl http://localhost:3000/api/health

# Obtener información general
curl http://localhost:3000/

# Listar usuarios (puede estar vacío inicialmente)
curl http://localhost:3000/api/users

# Listar retos
curl http://localhost:3000/api/challenges
```

## 🚀 Despliegue

### Docker (Opcional)
```dockerfile
# Dockerfile de ejemplo
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["node", "dist/app.js"]
```

### Variables de Entorno Producción
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/wellness_challenges
```

## 📈 Mejoras Futuras

- [x] **Tests unitarios** con Jest ✅
- [ ] **Autenticación JWT** para seguridad
- [ ] **Rate Limiting** para prevenir abuso
- [ ] **Cache con Redis** para mejor rendimiento
- [ ] **Documentación Swagger** automática
- [ ] **Logs estructurados** con Winston
- [ ] **Métricas** con Prometheus
- [ ] **Notificaciones** en tiempo real
- [ ] **Análisis avanzado** de progreso

## 🤝 Decisiones Técnicas

### Validación de Datos
- **Joi**: Elegido por su flexibilidad y mensajes de error claros
- **Middleware personalizado**: Para reutilización y consistencia

### Base de Datos
- **MongoDB**: NoSQL ideal para datos flexibles y escalabilidad
- **Mongoose**: ODM robusto con validaciones y middleware

### Manejo de Concurrencia
- **Transacciones**: Para operaciones críticas como unirse a retos
- **Upsert con agregación**: Para actualización acumulativa de actividades

### Arquitectura
- **MVC Pattern**: Separación clara de responsabilidades
- **Services Layer**: Lógica de negocio centralizada
- **Middleware Stack**: Validaciones, errores, CORS

