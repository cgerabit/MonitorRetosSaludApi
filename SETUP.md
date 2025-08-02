# 🚀 Guía de Ejecución - API Retos de Bienestar

## 📋 Prerrequisitos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- **Node.js** (versión 16 o superior)
- **MongoDB** (local o remoto)
- **npm** o **yarn**
- **Postman** (opcional, para probar la API)

## ⚙️ Configuración Inicial

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# Puerto del servidor
PORT=3001

# URI de MongoDB
MONGODB_URI=mongodb://localhost:27017/wellness-challenges

# Entorno
NODE_ENV=development
```

### 3. Compilar TypeScript

```bash
npm run build
```

## 🏁 Ejecutar el Proyecto

### Opción 1: Modo Desarrollo (Recomendado)

```bash
npm run dev
```

Este comando:
- Ejecuta el servidor con `nodemon`
- Recarga automáticamente cuando cambias el código
- Ejecuta directamente archivos TypeScript

### Opción 2: Modo Producción

```bash
npm run start
```

Este comando:
- Ejecuta el código JavaScript compilado
- Requiere ejecutar `npm run build` antes

## 🗄️ Base de Datos

### MongoDB Local

1. **Instalar MongoDB**:
   - Windows: [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - macOS: `brew install mongodb-community`
   - Linux: Seguir [documentación oficial](https://docs.mongodb.com/manual/installation/)

2. **Iniciar MongoDB**:
   ```bash
   # Windows (como servicio)
   net start MongoDB
   
   # macOS/Linux
   mongod
   ```

3. **Poblar con Datos de Prueba**:
   ```bash
   npm run seed
   ```

### MongoDB Atlas (Nube)

1. Crear cuenta en [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Crear un cluster gratuito
3. Obtener la URI de conexión
4. Actualizar `MONGODB_URI` en `.env`

## 🧪 Probar la API

### 1. Verificar que el Servidor Esté Funcionando

```bash
curl http://localhost:3001/
```

Respuesta esperada:
```json
{
  "message": "¡API de Retos de Bienestar funcionando!",
  "version": "1.0.0",
  "timestamp": "2025-01-27T..."
}
```

### 2. Verificar Estado de Salud

```bash
curl http://localhost:3001/api/health
```

### 3. Usar Postman

1. Importar `postman-collection.json` en Postman
2. Configurar variables:
   - `baseUrl`: `http://localhost:3001`
   - `userId`: (obtenido después de crear un usuario)
   - `challengeId`: (obtenido después de crear un reto)

## 📊 Flujo de Prueba Completo

### 1. Crear un Usuario

```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Ana García", "email": "ana.garcia@email.com"}'
```

### 2. Crear un Reto

```bash
curl -X POST http://localhost:3001/api/challenges \
  -H "Content-Type: application/json" \
  -d '{
    "name": "10,000 Pasos Diarios",
    "type": "steps",
    "startDate": "2025-02-01T00:00:00.000Z",
    "endDate": "2025-02-07T23:59:59.000Z",
    "goal": {
      "value": 10000,
      "isDaily": true,
      "daysRequired": 5
    }
  }'
```

### 3. Unirse al Reto

```bash
curl -X POST http://localhost:3001/api/user-challenges/join \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID_AQUÍ",
    "challengeId": "CHALLENGE_ID_AQUÍ"
  }'
```

### 4. Registrar Actividad

```bash
curl -X POST http://localhost:3001/api/activities \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID_AQUÍ",
    "date": "2025-02-01",
    "type": "steps",
    "value": 12000
  }'
```

### 5. Ver Progreso en Leaderboard

```bash
curl http://localhost:3001/api/user-challenges/leaderboard/CHALLENGE_ID_AQUÍ
```

## 🐛 Solución de Problemas

### Error: MongoDB Connection Failed

**Problema**: No se puede conectar a MongoDB

**Soluciones**:
1. Verificar que MongoDB esté ejecutándose
2. Verificar la URI en `.env`
3. Verificar permisos de firewall
4. Para MongoDB Atlas, verificar IP whitelist

### Error: Port 3000 Already in Use

**Problema**: El puerto está ocupado

**Soluciones**:
1. Cambiar puerto en `.env`: `PORT=3002`
2. Terminar proceso: `taskkill /f /im node.exe` (Windows)
3. Usar otro puerto temporalmente

### Error: TypeScript Compilation

**Problema**: Errores de compilación

**Soluciones**:
1. Verificar versión de TypeScript: `npx tsc --version`
2. Limpiar y reconstruir: `npm run clean && npm run build`
3. Verificar `tsconfig.json`

## 📝 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Ejecutar en modo desarrollo
npm run dev:watch    # Ejecutar con watch mode

# Producción
npm run build        # Compilar TypeScript
npm run start        # Ejecutar código compilado

# Base de datos
npm run seed         # Poblar base de datos (requiere build)
npm run seed:dev     # Poblar base de datos (modo dev)

# Utilidades
npm run clean        # Limpiar carpeta dist
```

## 🌐 Endpoints Principales

- `GET /` - Información de la API
- `GET /api/health` - Estado de salud
- `POST /api/users` - Crear usuario
- `GET /api/users` - Listar usuarios
- `POST /api/challenges` - Crear reto
- `GET /api/challenges/active` - Retos activos
- `POST /api/user-challenges/join` - Unirse a reto
- `POST /api/activities` - Registrar actividad
- `GET /api/user-challenges/leaderboard/:challengeId` - Ver leaderboard

## 📚 Documentación Adicional

Para más detalles sobre:
- Arquitectura del proyecto: Ver `README.md`
- Modelos de datos: Ver `src/models/`
- Validaciones: Ver `src/validators/`
- Configuración: Ver `src/config/`

¡Listo para empezar! 🎉
