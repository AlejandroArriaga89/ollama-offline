# Ollama Offline

Una interfaz de chat limpia y moderna inspirada en ChatGPT, diseñada exclusivamente para interactuar con tus modelos de inteligencia artificial de forma **100% local** mediante [Ollama](https://ollama.com). Sin dependencias en la nube, sin claves de API, sin registro: tus conversaciones y modelos nunca salen de tu computadora.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)
![Ollama](https://img.shields.io/badge/Ollama-Local-000000?logo=ollama)

---

## Que es esto

Este proyecto es una interfaz de usuario elegante que te permite chatear con modelos de IA ejecutandose localmente en tu propia maquina a traves de Ollama. No requiere conexion a internet una vez instalado, no envia tus datos a servidores externos y no necesitas registrarte en ningun servicio.

- Inspira su diseno en la interfaz de ChatGPT para que te sientas familiar.
- Todo corre en tu navegador y se comunica directamente con Ollama en `localhost`.
- Las conversaciones se guardan localmente en tu navegador (`localStorage`).
- El modelo seleccionado se recuerda entre sesiones.

---

## Caracteristicas

- **Chat en tiempo real** con streaming de respuestas palabra por palabra
- **Interfaz inspirada en ChatGPT** con diseno moderno y minimalista
- **Modelos 100% locales**: todo se ejecuta en tu computadora
- **Selector de modelos** con persistencia entre sesiones
- **Descargador de modelos** integrado con progreso en tiempo real
- **Panel de ajustes** avanzado (temperatura, contexto, top_p, top_k, tokens, semilla)
- **Tema claro y oscuro** con deteccion automatica
- **Renderizado de Markdown** con resaltado de sintaxis para codigo
- **Historial de conversaciones** guardado localmente en el navegador
- **Acciones sobre mensajes**: copiar, editar y reintentar
- **Interfaz responsive** con efectos glassmorphism
- **Animaciones fluidas** gracias a Framer Motion

---

## Stack Tecnologico

| Tecnologia | Proposito |
|------------|-----------|
| React 19 | Biblioteca de interfaz de usuario |
| TypeScript | Tipado estatico |
| Vite | Bundler y servidor de desarrollo |
| Tailwind CSS | Estilos utilitarios |
| Zustand | Gestion de estado global |
| Framer Motion | Animaciones y transiciones |
| react-markdown | Renderizado de Markdown |
| react-syntax-highlighter | Resaltado de sintaxis en bloques de codigo |
| Lucide React | Iconografia |

---

## Requisitos Previos

- [Node.js](https://nodejs.org/) >= 18
- [Ollama](https://ollama.com/download) instalado y ejecutandose en `localhost:11434`

---

## Instalacion

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/ollama-offline.git
cd ollama-offline
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raiz del proyecto:

```env
VITE_OLLAMA_HOST=http://localhost:11434
```

---

## Uso

### Iniciar Ollama

Asegurate de que Ollama este corriendo:

```bash
ollama serve
```

### Iniciar la interfaz

```bash
npm run dev
```

La aplicacion estara disponible en [http://localhost:5173](http://localhost:5173).

### Descargar modelos

Desde la interfaz, haz clic en el boton **Modelos** en la esquina superior derecha para descargar nuevos modelos. Tambien puedes descargarlos desde la terminal:

```bash
ollama pull llama3.2
ollama pull mistral
ollama pull qwen2.5
```

### Compilar para produccion

```bash
npm run build
```

Los archivos estaticos se generaran en la carpeta `dist`.

---

## Estructura del Proyecto

```
ollama-offline/
├── src/
│   ├── components/          # Componentes de React
│   │   ├── Chat.tsx         # Interfaz principal del chat
│   │   ├── ChatSidebar.tsx  # Barra lateral con historial
│   │   ├── SettingsPanel.tsx # Panel de ajustes del modelo
│   │   ├── ModelDownloader.tsx # Descargador de modelos
│   │   ├── MarkdownMessage.tsx  # Renderizado de Markdown
│   │   └── CodeBlock.tsx    # Bloques de codigo con sintaxis
│   ├── hooks/
│   │   └── useOllama.ts     # Hook para interactuar con Ollama
│   ├── store/
│   │   ├── chatStore.ts     # Estado global de conversaciones
│   │   └── settingsStore.ts # Estado global de ajustes
│   ├── App.tsx              # Componente raiz
│   ├── main.tsx             # Punto de entrada
│   └── index.css            # Estilos globales y utilidades
├── public/                  # Assets estaticos
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.cjs
├── tsconfig.json
└── README.md
```

---

## Variables de Entorno

| Variable | Descripcion | Por defecto |
|----------|-------------|-------------|
| `VITE_OLLAMA_HOST` | URL del servidor de Ollama | `http://localhost:11434` |

---

## Modelos Soportados

La aplicacion es compatible con cualquier modelo disponible en Ollama. Algunos populares:

- **Llama 3.2** (`llama3.2`, `llama3.2:1b`, `llama3.2:3b`)
- **Llama 3.1** (`llama3.1`, `llama3.1:8b`, `llama3.1:70b`)
- **Mistral** (`mistral`, `mistral-nemo`)
- **Qwen 2.5** (`qwen2.5`, `qwen2.5:7b`, `qwen2.5:14b`)
- **Phi-4** (`phi4`, `phi4-mini`)
- **DeepSeek R1** (`deepseek-r1`, `deepseek-r1:7b`, `deepseek-r1:14b`)
- **Gemma 2** (`gemma2`, `gemma2:2b`, `gemma2:9b`)
- **Code Llama** (`codellama`, `codellama:7b`, `codellama:13b`)
- **StarCoder 2** (`starcoder2`)

---

## Privacidad

Este proyecto esta pensado para la privacidad:

- No requiere conexion a internet despues de la instalacion.
- No envia tus conversaciones a ningun servidor externo.
- No requiere claves de API ni registro.
- Todo se ejecuta localmente en tu maquina.

---

## Licencia

MIT License - Libre para uso personal y comercial.

---

## Contribuciones

Las contribuciones son bienvenidas. Si encuentras algun error o tienes una idea para mejorar la aplicacion, no dudes en abrir un issue o enviar un pull request.
