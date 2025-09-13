# 🧺 Agua y Jabón - Sistema de Lavandería

Sistema web completo para gestión de lavandería con simulador POS en tiempo real y monitoreo de máquinas.

## 📋 Descripción del Proyecto

Este proyecto consiste en una aplicación web para una lavandería que incluye:
- **Página principal**: Muestra el estado en tiempo real de todas las máquinas
- **Simulador POS**: Interfaz para controlar y monitorear las máquinas desde el punto de venta
- **Servidor Node.js**: Backend que maneja la comunicación en tiempo real entre componentes

## 🏗️ Arquitectura del Sistema

### Componentes Principales

1. **Frontend (Cliente Web)**
   - `index.html`: Página principal con vista de todas las máquinas
   - `pos-simulator.html`: Simulador del punto de venta
   - `script.js`: Lógica del frontend y manejo de estados
   - `styles.css`: Estilos y animaciones

2. **Backend (Servidor Node.js)**
   - `server.js`: Servidor Express con API REST y Server-Sent Events (SSE)
   - Manejo de estados de máquinas en tiempo real
   - Comunicación bidireccional con clientes

### Flujo de Datos

```
[Página Principal] ←→ [Servidor Node.js] ←→ [Simulador POS]
                           ↓
                    [Base de Datos en Memoria]
                      (Estados de Máquinas)
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js (versión 14 o superior)
- npm (incluido con Node.js)
- Navegador web moderno

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/Cronic0/AguayJabon-Dev.git
   cd AguayJabon-Dev
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Iniciar el servidor**
   ```bash
   npm start
   # o alternativamente
   node server.js
   ```

4. **Acceder a la aplicación**
   - Página principal: `http://localhost:8000`
   - Simulador POS: `http://localhost:8000/pos-simulator.html`
   - API del servidor: `http://localhost:3000`

## 🎮 Uso del Sistema

### Página Principal
- **Vista en tiempo real** de todas las máquinas
- **Barras de progreso** que muestran el tiempo restante de cada ciclo
- **Estados visuales** diferenciados por colores:
  - 🟢 Verde: Disponible
  - 🔵 Azul: En uso
  - 🟡 Amarillo: Mantenimiento

### Simulador POS
- **Control total** de todas las máquinas
- **Iniciar/Detener** ciclos de lavado y secado
- **Cambiar estados** (disponible, en uso, mantenimiento)
- **Monitoreo en tiempo real** del estado de cada máquina

## 🔧 Funcionalidades Técnicas

### Tipos de Máquinas

#### Lavadoras Estándar
- `lavadora-1` a `lavadora-6`
- Tiempo de ciclo: **45 minutos** (2700 segundos)
- Capacidad: Ropa normal

#### Secadoras Estándar
- `secadora-1` a `secadora-4`
- Tiempo de ciclo: **30 minutos** (1800 segundos)
- Capacidad: Ropa normal

#### Máquinas para Mascotas
- `lavadora-mascotas-1`: Lavadora especializada
- `secadora-mascotas-1`: Secadora especializada
- Propiedad especial: `isPet: true`

### Estados de Máquinas

| Estado | Descripción | Color |
|--------|-------------|-------|
| `available` | Máquina disponible para uso | Verde |
| `in-use` | Máquina ejecutando un ciclo | Azul |
| `maintenance` | Máquina en mantenimiento | Amarillo |

### API Endpoints

#### GET `/api/machines`
- **Descripción**: Obtiene el estado actual de todas las máquinas
- **Respuesta**: JSON con el estado completo del sistema

#### PUT `/api/machines/:machineId`
- **Descripción**: Actualiza el estado de una máquina específica
- **Parámetros**:
  - `status`: Estado de la máquina (`available`, `in-use`, `maintenance`)
  - `timeLeft`: Tiempo restante en segundos (opcional)

#### POST `/api/machines/:machineId/start`
- **Descripción**: Inicia un nuevo ciclo en la máquina
- **Parámetros**:
  - `cycleType`: Tipo de ciclo (`wash` o `dry`)

#### GET `/events`
- **Descripción**: Endpoint de Server-Sent Events para actualizaciones en tiempo real
- **Uso**: Conexión persistente para recibir cambios de estado

## 🔄 Comunicación en Tiempo Real

### Server-Sent Events (SSE)
El sistema utiliza SSE para mantener sincronizados todos los clientes:

1. **Conexión automática** al cargar la página
2. **Actualizaciones instantáneas** cuando cambia el estado de cualquier máquina
3. **Reconexión automática** en caso de pérdida de conexión

### Flujo de Actualización
```
1. Usuario interactúa con el simulador POS
2. Simulador envía petición PUT/POST al servidor
3. Servidor actualiza el estado interno
4. Servidor envía evento SSE a todos los clientes conectados
5. Página principal actualiza la interfaz automáticamente
```

## 📊 Características Avanzadas

### Barras de Progreso Inteligentes
- **Cálculo dinámico** basado en el tipo de máquina
- **Actualización en tiempo real** cada segundo
- **Reinicio automático** al completar o detener ciclos
- **Animaciones suaves** para mejor experiencia de usuario

### Gestión de Estados Robusta
- **Preservación de propiedades** al cambiar estados
- **Validación de datos** en todas las operaciones
- **Manejo de errores** y reconexión automática
- **Logging detallado** para debugging

## 🛠️ Desarrollo y Mantenimiento

### Estructura de Archivos
```
AguayJabon-Dev/
├── server.js          # Servidor Node.js principal
├── package.json       # Dependencias y scripts
├── index.html         # Página principal
├── pos-simulator.html # Simulador POS
├── script.js          # Lógica del frontend
├── styles.css         # Estilos CSS
├── img/              # Recursos de imágenes
└── README.md         # Este archivo
```

### Scripts Disponibles
```bash
npm start    # Inicia el servidor en modo producción
npm run dev  # Inicia el servidor en modo desarrollo
```

### Dependencias
- **express**: Framework web para Node.js
- **cors**: Middleware para habilitar CORS

## 🐛 Solución de Problemas

### Problemas Comunes

1. **El servidor no inicia**
   - Verificar que Node.js esté instalado
   - Ejecutar `npm install` para instalar dependencias
   - Verificar que el puerto 3000 esté disponible

2. **Las barras de progreso no se actualizan**
   - Verificar conexión SSE en las herramientas de desarrollador
   - Reiniciar el servidor Node.js
   - Refrescar la página del navegador

3. **El simulador no se conecta**
   - Verificar que el servidor esté ejecutándose en puerto 3000
   - Comprobar la consola del navegador para errores
   - Verificar configuración de CORS

## 📝 Notas de Desarrollo

- El sistema mantiene el estado en memoria (se reinicia al reiniciar el servidor)
- Todas las comunicaciones son en tiempo real vía SSE
- El frontend es completamente responsivo
- Compatible con navegadores modernos que soporten ES6+

## 🤝 Contribución

Para contribuir al proyecto:
1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC. Ver el archivo `package.json` para más detalles.

---

**Desarrollado con ❤️ para Agua y Jabón Lavandería**