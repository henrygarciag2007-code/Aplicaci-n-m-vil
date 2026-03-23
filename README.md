# Dashboard de Tareas Colaborativas

Aplicación móvil React Native (Expo SDK 51) con arquitectura **offline-first** completa.
Gestión de tareas con sincronización desde API externa, persistencia local con WatermelonDB,
componentes nativos en Kotlin/Swift y módulo de cámara nativo para adjuntar fotos.

---

## Stack tecnológico

| Capa | Tecnología | Justificación |
|---|---|---|
| Framework | Expo SDK 51 | Build nativo + módulos nativos via expo-modules-core |
| Lenguaje | TypeScript (strict) | Tipado completo, sin `any` sin justificación |
| Base de datos local | WatermelonDB + SQLite (JSI) | Queries reactivas, offline-first nativo, mejor rendimiento |
| Estado UI | Zustand | Sin boilerplate, tipado limpio, separación clara de dominio |
| Navegación | React Navigation v6 Native Stack | Transiciones nativas a 60fps |
| Lista | FlashList (Shopify) | 10x más rápido que FlatList para listas largas |
| Cámara | Módulo nativo propio (Kotlin/Swift) | Control total del flujo, manejo de permisos y cancelación |
| Avatares | Componente nativo propio (Kotlin/Swift) | Integración de UI nativa en el árbol de React |

---

## Requisitos previos

- Node.js >= 18.x
- Yarn >= 1.22
- Expo CLI: `npm install -g expo-cli`
- **iOS:** Xcode 15+, macOS Sonoma, CocoaPods
- **Android:** Android Studio Hedgehog+, JDK 17, emulador API 33+

---

## Instalación

```bash
git clone https://github.com/TU_USUARIO/collaborative-task-dashboard.git
cd collaborative-task-dashboard
yarn install
```

## Ejecución con build nativo (requerido para AvatarView y CameraModule)

```bash
# Android
yarn android

# iOS (solo macOS)
cd ios && pod install && cd ..
yarn ios
```

## Ejecutar pruebas

```bash
yarn test
```

## Verificación de tipos

```bash
yarn typecheck
```

## Lint

```bash
yarn lint
```

---

## Arquitectura Offline-First

### ¿Por qué WatermelonDB sobre Realm?

- **Observables reactivos**: La UI se actualiza automáticamente cuando cambia la BD, sin polling
- **Adaptador JSI**: Acceso sincrónico a SQLite via JavaScript Interface, sin puente asíncrono
- **Rendimiento**: Diseñado para miles de registros con lazy loading nativo
- **Sincronización granular**: Permite respetar el estado local (completed) al sincronizar con el servidor

### Flujo de datos

```
API (dummyjson.com/todos)
        │  solo en syncTasks()
        ▼
  WatermelonDB (SQLite local)
        │  Observables reactivos
        ▼
  useTasks() hook
        │
        ▼
  DashboardScreen → TaskItem[]
```

**La UI NUNCA lee directamente de la API.** Todo pasa por la base de datos local.
Las modificaciones (toggle completed, adjuntar foto) se guardan localmente de forma inmediata.

### Flujo de sincronización

1. **Apertura inicial**: `useEffect` en `DashboardScreen` dispara `syncTasks()`
2. **Pull-to-refresh**: El `RefreshControl` dispara `syncTasks()`
3. **Sin conexión**: `useNetworkStatus` detecta el estado y `syncTasks()` sale inmediatamente
4. **Respeto del estado local**: Al re-sincronizar, solo se actualiza el `title` del servidor; el `completed` local se preserva

---

## Componente Nativo AvatarView

Implementado como `SimpleViewManager` en **Kotlin** (Android) y `RCTViewManager` en **Swift** (iOS).

El algoritmo de generación de color (djb2 hash) es **idéntico en las tres plataformas**:

```
// TypeScript
hash = ((hash << 5) - hash + charCode) | 0

// Kotlin
hash = (hash shl 5) - hash + char.code; hash = hash or 0

// Swift
hash = (hash &<< 5) &- hash &+ Int(scalar.value)
```

Esto garantiza que el mismo nombre siempre produce el mismo color en cualquier plataforma.

---

## Módulo Nativo CameraModule

Implementado como `ReactContextBaseJavaModule` en **Kotlin** y `RCTBridgeModule` en **Swift**.

**Flujo:**
1. JS llama `CameraModule.openCamera()` → retorna una Promise
2. Se verifica el permiso de cámara en runtime
3. Se abre la cámara nativa del sistema
4. Si el usuario cancela → `reject("E_CANCELLED", "cancelled")`
5. Si toma foto → se guarda en el sandbox de la app (`documentDirectory/attachments/`)
6. Se resuelve la Promise con `{ uri, fileName, size, width, height }`
7. `useCamera` persiste la referencia en `task_attachments` de WatermelonDB

---

## Estructura del proyecto

```
collaborative-task-dashboard/
├── android/                     # Código nativo Android (Kotlin)
│   └── app/src/main/java/com/collaborativetaskdashboard/
│       ├── avatarview/          # AvatarView nativo (UI component)
│       ├── cameramodule/        # CameraModule nativo (bridge module)
│       └── MainApplication.kt  # Registro de paquetes nativos
├── ios/CollaborativeTaskDashboard/  # Código nativo iOS (Swift/ObjC)
│   ├── AvatarView/              # AvatarView nativo (RCTViewManager)
│   ├── CameraModule/            # CameraModule nativo (RCTBridgeModule)
│   └── Info.plist               # Permisos de cámara / galería
├── src/
│   ├── api/                     # Capa de acceso a API externa (axios)
│   ├── components/              # Componentes reutilizables
│   ├── database/                # WatermelonDB: schema, modelos, instancia
│   ├── hooks/                   # Lógica de negocio (red, sync, cámara, tareas)
│   ├── navigation/              # React Navigation con tipos estrictos
│   ├── screens/                 # Pantallas (DashboardScreen)
│   ├── store/                   # Zustand store (UI state)
│   ├── theme/                   # Sistema de diseño (colors, spacing, typography)
│   └── utils/                   # Utilidades puras (avatar, file)
├── __tests__/                   # Pruebas unitarias (jest-expo)
├── App.tsx                      # Entry point
├── app.json                     # Configuración Expo
├── babel.config.js              # Config transpilación
├── tsconfig.json                # TypeScript estricto
├── jest.config.js               # Config testing
├── .eslintrc.js                 # Config linting
└── .prettierrc                  # Config formateo
```

---

## Uso de IA

Herramientas utilizadas durante el desarrollo:

| Herramienta | Tareas | Supervisión aplicada |
|---|---|---|
| Antigravity (Google DeepMind) | Generación completa de estructura, modelos WatermelonDB, hooks, componentes, módulos nativos Kotlin/Swift | Verificación de algoritmo djb2 idéntico en TS/Kotlin/Swift, revisión de lógica de sincronización offline-first, validación de tipos TypeScript estrictos, ajuste de manejo de cancelación de cámara |

Mi supervisión fue clave para garantizar que:
- El algoritmo de hash sea bit a bit idéntico en TypeScript, Kotlin y Swift
- La lógica de sincronización respete las modificaciones offline del usuario
- El manejo de cancelación de cámara no genere crashes en ninguna plataforma
- Los tipos TypeScript sean estrictos y compilables sin errores
