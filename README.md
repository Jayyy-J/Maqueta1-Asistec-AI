# AgroTech SaaS - Plataforma de Gestión Agrícola con IA

Una aplicación web SaaS moderna y responsiva diseñada para el sector Agro-Tech. Construida con React, Tailwind CSS y preparada para integración con Firebase y Gemini AI.

## 🚀 Características Principales

### 1. Diseño de Alta Fidelidad (High Fidelity)
- **Estilo "Apple Glass"**: Encabezados translúcidos con efecto `backdrop-blur`.
- **Paleta Agro**: Tonos oscuros (`gray-950`) con acentos vibrantes en verde lima (`lime-400`).
- **Interfaz Responsiva**: Adaptable a móviles y escritorios.
- **UI Componentes**: Tarjetas con bordes redondeados, transiciones suaves y sombras elegantes.

### 2. Gestión de Usuarios y Planes
- **Autenticación**: Login y Registro (Simulado localmente, listo para Firebase Auth).
- **Roles y Permisos**:
    - **Free**: 0 Lotes.
    - **Premium**: 5 Lotes.
    - **Pro**: 15 Lotes.
    - **Org**: 30 Lotes.
- **Dashboard**: Visualización del estado del plan y consumo de recursos.

### 3. Gestión de Lotes (Dashboard)
- Visualización de lotes con estado (Activo, Alerta).
- Placeholders para imágenes satelitales.
- Creación de nuevos lotes (con validación de límites según plan).

### 4. Asistente IA (Estilo ChatGPT v4.5)
- **Interfaz de Chat Avanzada**: Sidebar con historial y área de chat principal.
- **Input Flotante**: Barra de entrada estilo cristal.
- **Integración Gemini**: Conexión configurada para la API de Google Gemini.
- **Grounding**: La IA recibe el contexto de tus lotes actuales para dar respuestas personalizadas.

---

## 🛠️ Arquitectura y Tecnologías

- **Frontend**: React 18 (Vite).
- **Estilos**: Tailwind CSS.
- **Iconos**: Lucide React.
- **IA**: Google Generative AI SDK.
- **Persistencia**:
  - **Actual**: Memoria Local (useState) + localStorage para sesión de usuario.
  - **Futura**: Firebase Firestore (Código preparado y comentado).

---

## 💾 Persistencia y Migración a Producción

Actualmente, la aplicación utiliza `useState` para almacenar lotes y chats durante la sesión, y `localStorage` para mantener la sesión del usuario simulado.

### Guía de Migración a Firebase Firestore

El código en `src/App.jsx` contiene bloques comentados y estructura lista para la migración.

1. **Configuración**:
   - Edita `const firebaseConfig` en `src/App.jsx` con tus credenciales reales de Firebase Console.

2. **Autenticación**:
   - Descomenta el `useEffect` que contiene `onAuthStateChanged`.
   - Reemplaza las funciones `handleLogin` y `handleRegister` con `signInWithEmailAndPassword` y `createUserWithEmailAndPassword` de Firebase.

3. **Base de Datos (Lotes y Chats)**:
   - Reemplaza el estado local `const [lotes, setLotes] = useState(...)` con un hook de efecto que escuche Firestore:
     ```javascript
     useEffect(() => {
       if (!user) return;
       const q = query(collection(db, "lotes"), where("userId", "==", user.uid));
       const unsubscribe = onSnapshot(q, (snapshot) => {
         setLotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
       });
       return unsubscribe;
     }, [user]);
     ```
   - Haz lo mismo para la colección `chats`.

---

## 📦 Instalación y Ejecución

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Ejecutar en desarrollo**:
   ```bash
   npm run dev
   ```

3. **Construir para producción**:
   ```bash
   npm run build
   ```

---

## 🔑 Configuración de API Keys

Para que la IA funcione correctamente, debes obtener una API Key de Google Gemini:

1. Ve a [Google AI Studio](https://aistudio.google.com/).
2. Obtén tu API Key.
3. Reemplaza la constante `GEMINI_API_KEY` en `src/App.jsx`.

---

Desarrollado como solución integral para el agro moderno.
