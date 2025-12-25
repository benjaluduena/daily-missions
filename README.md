# 🎯 Daily Missions

> **Web-app personal de bienestar** enfocada en construir consistencia diaria mediante micro-hábitos gamificados.

---

## 📋 Índice

1. [Visión del Proyecto](#-visión-del-proyecto)
2. [Principios Fundamentales](#-principios-fundamentales)
3. [Funcionalidades](#-funcionalidades)
4. [Stack Técnico](#-stack-técnico)
5. [Estructura del Proyecto](#-estructura-del-proyecto)
6. [API Endpoints](#-api-endpoints)
7. [Base de Datos](#-base-de-datos)
8. [Guía de Estilos para IA](#-guía-de-estilos-para-ia)
9. [Deployment](#-deployment)

---

## 🎯 Visión del Proyecto

Daily Missions es una app personal que busca:

- **Reducir fricción** en los hábitos diarios
- **Aumentar constancia** sin presión
- **Generar sensación de progreso diario**
- **Convertir el autocuidado en algo jugable**

La app está diseñada para **uso individual**, sin features sociales ni multiusuario.

---

## 🧠 Principios Fundamentales (NO NEGOCIABLES)

| Principio | Descripción |
|-----------|-------------|
| **Todo gira alrededor de HOY** | No mostrar información futura ni pendientes de otros días |
| **Nada debe sentirse pesado** | Acciones rápidas, interfaz limpia |
| **Siempre mejor hacer poco que nada** | No castigar al usuario |
| **La app acompaña, no exige** | Tono amable, motivador |
| **El progreso es emocional antes que numérico** | Celebrar pequeñas victorias |

> Si algo contradice estos principios → **no va**.

---

## 🚀 Funcionalidades

### 🏠 Home (Pantalla Principal)

La pantalla principal muestra el estado del día actual en un **grid estilo Bento**:

- **Oración del Día** 🙏 - Widget con oración diaria rotativa desde la BD
- **Tracker de Agua** 💧 - Botones +250ml, +500ml, -250ml con barra de progreso
- **Selector de Energía** ⚡ - 4 niveles (Muy bajo, Bajo, Normal, Alto) - se desbloquea por la noche
- **Control Diario** ✋ - Registro binario del día (Bien/Caída) - siempre disponible
- **Misiones del Día** 🎯 - 5 misiones generadas por IA, completables con un tap
- **Diario Reflexivo** 📝 - Pregunta diaria con respuesta corta - se desbloquea por la noche

### 🎯 Misiones Diarias

- **5 misiones** generadas cada día por IA (Gemini)
- Tipos: `water`, `emotional`, `productivity`, `social`, `rest`
- Dificultades: `easy`, `medium`, `hard`
- Varían según la **fecha** y el **mood** del usuario
- **No incluyen ejercicio físico** (eso se maneja en Gym)

### 💧 Tracker de Agua

- Meta diaria configurable (1500ml - 4000ml)
- Botones rápidos: +250ml, +500ml, -250ml
- Barra de progreso visual
- Registro persistente por día

### 🏋️ Rutinas de Gimnasio

- Crear rutinas con nombre y lista de ejercicios
- Registrar entrenamientos diarios con:
  - **Sets** (series)
  - **Reps** (repeticiones)
  - **Weight** (peso en kg)
- Historial de entrenamientos por día

### 🙏 Oraciones Diarias

- Almacenadas en base de datos (tabla `prayer`)
- Selección automática diaria basada en día del año
- Campos: `title`, `content`, `category`
- Fácil de agregar nuevas oraciones vía SQL

### 📊 Estadísticas

- Racha actual (streak)
- Emoticono de energía del día
- **Heatmap de Control Diario** (estilo GitHub contributions)
- Porcentaje de misiones completadas
- Progreso de agua del día

### ⚙️ Perfil

- Nombre de usuario (guardado en localStorage)
- Meta de agua diaria configurable
- Hora de desbloqueo para diario/energía (18:00 - 22:00)

### 🔐 Sistema de Bloqueos

- El **Diario** y la **Energía** se desbloquean a la hora configurada (default: 20:00)
- El **Control Diario** está siempre disponible
- Los bloqueos fomentan la reflexión nocturna

---

## 🧱 Stack Técnico

| Capa | Tecnología |
|------|------------|
| **Frontend** | Next.js 14 (React, App Router) |
| **Backend** | Node.js + Express |
| **Base de Datos** | PostgreSQL |
| **IA** | Google Gemini (generación de misiones y preguntas) |
| **Estilos** | CSS vanilla (custom design system) |

---

## 📁 Estructura del Proyecto

```
daily-missions/
├── client/                    # Frontend Next.js
│   ├── app/
│   │   ├── components/        # Componentes React
│   │   │   ├── DailyPrayer.jsx
│   │   │   ├── HandTracker.jsx
│   │   │   ├── HandHeatmap.jsx
│   │   │   ├── JournalEntry.jsx
│   │   │   ├── MissionCard.jsx
│   │   │   ├── MoodSelector.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── WaterTracker.jsx
│   │   ├── lib/
│   │   │   └── api.js         # Cliente API
│   │   ├── gym/page.js        # Página de gimnasio
│   │   ├── stats/page.js      # Página de estadísticas
│   │   ├── profile/page.js    # Página de perfil
│   │   ├── page.js            # Home
│   │   ├── layout.js          # Layout principal
│   │   └── globals.css        # Estilos globales
│   └── public/
│       └── favicon.png
│
├── server/                    # Backend Node.js
│   ├── src/
│   │   ├── routes/            # Endpoints API
│   │   │   ├── day.js
│   │   │   ├── gym.js
│   │   │   ├── hand.js
│   │   │   ├── journal.js
│   │   │   ├── missions.js
│   │   │   ├── mood.js
│   │   │   ├── prayer.js
│   │   │   └── water.js
│   │   ├── services/
│   │   │   ├── aiService.js       # Integración Gemini
│   │   │   ├── dayService.js      # Lógica de día
│   │   │   └── missionGenerator.js
│   │   ├── db/
│   │   │   └── pool.js        # Conexión PostgreSQL
│   │   └── index.js           # Entry point
│   └── .env                   # Variables de entorno
│
├── bd.md                      # Schema de base de datos
└── README.md                  # Este archivo
```

---

## 🔌 API Endpoints

### Day
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/today` | Estado completo del día actual |

### Missions
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| PUT | `/api/missions/:id` | Marcar misión como completada |

### Water
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/water` | Agregar agua (+250, +500, etc) |

### Mood
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/mood` | Establecer mood del día |

### Journal
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/journal` | Guardar entrada del diario |

### Hand (Control Diario)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/hand` | Estado del día actual |
| POST | `/api/hand` | Establecer estado (open/closed) |
| GET | `/api/hand/pending` | Días pendientes sin registrar |
| POST | `/api/hand/:dayId` | Establecer estado para día específico |
| GET | `/api/hand/history` | Historial completo para heatmap |

### Prayer (Oraciones)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/prayer/today` | Oración del día |
| GET | `/api/prayer` | Todas las oraciones |
| POST | `/api/prayer` | Agregar nueva oración |
| DELETE | `/api/prayer/:id` | Eliminar oración |

### Gym
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/gym/routines` | Listar rutinas |
| POST | `/api/gym/routines` | Crear rutina |
| DELETE | `/api/gym/routines/:id` | Eliminar rutina |
| GET | `/api/gym/workouts` | Entrenamientos de hoy |
| POST | `/api/gym/workouts` | Registrar entrenamiento |
| PUT | `/api/gym/workouts/:id` | Actualizar (sets, reps, weight) |

---

## 🗃️ Base de Datos

Ver archivo `bd.md` para el schema completo. Tablas principales:

- `app_user` - Usuario único
- `day` - Registro diario (fecha, mood, streak, hand_status)
- `mission` - Misiones del día
- `water_log` - Registros de agua
- `routine` - Rutinas de gimnasio
- `exercise` - Ejercicios de rutinas
- `workout_log` - Entrenamientos registrados
- `journal` - Entradas del diario
- `prayer` - Oraciones para el widget diario

---

## 🎨 Guía de Estilos para IA

> **Esta sección está diseñada para que cualquier IA que lea este documento pueda continuar el desarrollo manteniendo la coherencia visual y funcional.**

### Filosofía de Diseño: "Soft-Tech Wellness"

La app sigue un estilo visual que combina:
- **Suavidad** (bordes redondeados, colores pastel)
- **Tecnología moderna** (glassmorphism sutil, gradientes)
- **Bienestar** (tonos calmantes, espacios amplios)

### Paleta de Colores

```css
/* Colores principales */
--accent-primary: #4FD1C5;      /* Teal principal */
--accent-teal: #4FD1C5;         /* Teal */
--accent-blue: #63B3ED;         /* Azul cielo */
--accent-green: #68D391;        /* Verde menta */
--accent-orange: #F6AD55;       /* Naranja cálido */
--accent-purple: #B794F4;       /* Púrpura suave */

/* Fondos de tarjetas (gradientes sutiles) */
--card-bg-mint: linear-gradient(135deg, #E6FFFA 0%, #B2F5EA 100%);
--card-bg-blue: linear-gradient(135deg, #EBF8FF 0%, #BEE3F8 100%);
--card-bg-green: linear-gradient(135deg, #F0FFF4 0%, #C6F6D5 100%);
--card-bg-orange: linear-gradient(135deg, #FFFAF0 0%, #FEEBC8 100%);
--card-bg-purple: linear-gradient(135deg, #E9D8FD 0%, #D6BCFA 100%);

/* Texto */
--text-primary: #1A202C;        /* Casi negro */
--text-secondary: #718096;      /* Gris medio */
--text-muted: #A0AEC0;          /* Gris claro */

/* Fondo */
--bg-main: #F7FAFC;             /* Gris muy claro */
```

### Espaciado y Bordes

```css
/* Border radius - MUY redondeados */
--radius-sm: 12px;
--radius-md: 16px;
--radius-lg: 20px;
--radius-xl: 24px;
--radius-full: 9999px;          /* Círculos/píldoras */

/* Espaciado consistente */
--space-xs: 4px;
--space-sm: 8px;
--space-md: 16px;
--space-lg: 24px;
--space-xl: 32px;
```

### Componentes Estándar

#### Tarjetas (Bento Grid)
```css
.bento-item {
    padding: 20px;
    border-radius: var(--radius-lg);
    /* Sin bordes duros, solo sombras suaves */
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}
```

#### Botones
```css
.btn-primary {
    background: linear-gradient(135deg, var(--accent-teal), var(--accent-blue));
    border: none;
    border-radius: var(--radius-xl);
    padding: 16px 32px;
    font-weight: 600;
    color: white;
    box-shadow: 0 4px 15px rgba(79, 209, 197, 0.3);
}
```

#### Navbar
```css
/* Navbar minimalista - solo iconos */
.nav-bar--minimal {
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(20px);
    /* Sin texto, solo emojis de 24px */
}
```

### Reglas de Diseño

1. **Siempre usar gradientes** para fondos de tarjetas, nunca colores sólidos planos
2. **Border-radius mínimo de 12px** en todos los elementos
3. **Sombras suaves** (opacity 0.05-0.1), nunca sombras duras
4. **Emojis como iconos** - preferir emojis sobre icon libraries
5. **Animaciones sutiles** - transiciones de 0.3s con ease o cubic-bezier
6. **Espaciado generoso** - nunca amontonar elementos
7. **Texto legible** - mínimo 14px, preferir 16px para contenido

### Clases CSS Frecuentes

| Clase | Uso |
|-------|-----|
| `.bento-grid` | Layout principal en grid |
| `.bento-item` | Cada tarjeta del grid |
| `.card-mint`, `.card-blue`, etc | Colores de tarjeta |
| `.stat-label` | Labels pequeños (ej: "Misiones de Hoy") |
| `.stat-value` | Valores grandes destacados |
| `.text-muted` | Texto secundario gris |
| `.flex`, `.flex-center`, `.gap-2` | Utilidades de flexbox |

### Patrones de Componentes

```jsx
// Estructura típica de un widget
<div className="bento-item card-mint">
    <div className="stat-label mb-sm">🏷️ Título del Widget</div>
    <div className="stat-value">42</div>
    <p className="text-muted text-sm">Descripción breve</p>
</div>
```

### Tono de Voz en Textos

- **Amable y motivador**: "¡Muy bien!" en lugar de "Completado"
- **Sin presión**: "Cuando estés listo" en lugar de "Hazlo ahora"
- **Celebratorio**: Usar emojis positivos ✨ 🎉 💪
- **Nunca culpabilizante**: No mostrar "fallaste" ni métricas negativas

### Al Agregar Nuevas Features

1. ✅ Usar el mismo sistema de colores
2. ✅ Mantener border-radius consistente (mínimo 12px)
3. ✅ Agregar al bento-grid cuando sea apropiado
4. ✅ Usar emojis como iconos
5. ✅ Implementar estados de carga suaves
6. ✅ Agregar feedback con Toast para acciones del usuario
7. ❌ No agregar bordes duros
8. ❌ No usar colores fuera de la paleta
9. ❌ No crear elementos pequeños o amontonados

---

## 🌐 Deployment

### Desarrollo Local

```bash
# Terminal 1 - Backend
cd server
npm install
npm run dev  # Puerto 3001

# Terminal 2 - Frontend
cd client
npm install
npm run dev -- -H 0.0.0.0  # Puerto 3000
```

### Variables de Entorno

**Server (.env)**
```
PORT=3001
DATABASE_URL=postgresql://user:pass@localhost:5432/daily-missions
GEMINI_API_KEY=tu_api_key
```

**Client (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Acceso Remoto (Cloudflare Tunnel)

```bash
# Exponer backend
cloudflared tunnel --url http://localhost:3001

# Exponer frontend
cloudflared tunnel --url http://localhost:3000
```

---

## 🧠 Mantra Final

> **Hoy importa más que ayer. Mañana ya veremos.**

---

*Última actualización: Diciembre 2024*