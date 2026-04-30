# Constelación Interactiva 3D con IA (Fase 1)

Este proyecto es una aplicación web full-stack que renderiza un grafo interactivo en 3D (una *constelación*) y permite a los usuarios chatear en tiempo real con los nodos seleccionados. Cada nodo está impulsado por Inteligencia Artificial, adoptando una personalidad específica según su contexto.

Actualmente, el proyecto utiliza un *dataset* referencial (Mock Data) basado en figuras históricas del Bodybuilding (Arnold, Ronnie Coleman, CBum, etc.), demostrando que la arquitectura es agnóstica y adaptable a cualquier dominio.

## Stack Tecnológico

*   **Backend:** Python, FastAPI, Pydantic (Validación de datos).
*   **Inteligencia Artificial:** Google Gemini 2.5 Flash-Lite API.
*   **Frontend:** HTML5, CSS3, Vanilla JavaScript (Arquitectura Modular).
*   **Motor Gráfico 3D:** Three.js.

---

## Guía de Instalación y Ejecución

El proyecto requiere levantar dos entornos separados: el servidor backend (API) y el servidor frontend (Cliente). 

### 1. Configuración del Backend (FastAPI)

Abre una terminal en la raíz del proyecto y navega a la carpeta del backend:
```bash
# Crear un entorno virtual
python -m venv venv

# Activar el entorno virtual
# En Windows:
venv\Scripts\activate
# En Linux/Mac:
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt
```

**Variables de Entorno:**
1. Crea un archivo llamado `.env` en la misma ruta donde está `.env.example`.
2. Copia el contenido de `.env.example` y agrega tu clave de API real de Google AI Studio:
   `GEMINI_API_KEY=tu_clave_real_aqui`

**Levantar el servidor:**
```bash
fastapi dev app/main.py
```
*El backend estará escuchando en `http://127.0.0.1:8000`.*

### 2. Configuración del Frontend (Vanilla JS)

Abre una **segunda terminal** y navega a la carpeta del frontend:
```bash
cd frontend

# Levantar un servidor web local con Python
python -m http.server 5173
```

Para que la comunicación con el backend funcione correctamente y no sea bloqueada por las políticas de seguridad (CORS), debes abrir tu navegador **estrictamente** en la siguiente dirección IP numérica, evitando usar `localhost`:

**Navegar a:** `http://127.0.0.1:5173`

---

## Resolución de Problemas Comunes

*   **Error `Failed to fetch` en el chat:** Esto ocurre si hay un desajuste de CORS. Verifica que estás usando `127.0.0.1:5173` en tu navegador y no `localhost:5173`. Asegúrate también de que la terminal de FastAPI siga en ejecución.
*   **Imágenes rotas en el chat:** El proyecto requiere los *assets* estáticos locales. Asegúrate de que la carpeta `frontend/img/` exista y contenga las imágenes referenciadas en `js/data.js`.

## Próximas mejoras
* Integración con base de datos relacional (PostgreSQL / SQLModel).
* Creación de endpoints dinámicos para reemplazar el archivo `data.js`.
* Dockerización del entorno completo (Backend + Base de Datos).
