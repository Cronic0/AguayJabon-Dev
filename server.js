const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Estado actual de las máquinas
let machinesState = {
    'lavadora-1': { status: 'available', timeLeft: 0, type: 'washer' },
    'lavadora-2': { status: 'in-use', timeLeft: 1425, type: 'washer' }, // 23:45
    'lavadora-3': { status: 'available', timeLeft: 0, type: 'washer' },
    'lavadora-4': { status: 'in-use', timeLeft: 2712, type: 'washer' }, // 45:12
    'lavadora-5': { status: 'maintenance', timeLeft: 0, type: 'washer' },
    'lavadora-6': { status: 'available', timeLeft: 0, type: 'washer' },
    'lavadora-mascotas-1': { status: 'available', timeLeft: 0, type: 'washer', isPet: true },
    'secadora-1': { status: 'in-use', timeLeft: 930, type: 'dryer' }, // 15:30
    'secadora-2': { status: 'available', timeLeft: 0, type: 'dryer' },
    'secadora-3': { status: 'available', timeLeft: 0, type: 'dryer' },
    'secadora-4': { status: 'in-use', timeLeft: 1938, type: 'dryer' }, // 32:18
    'secadora-mascotas-1': { status: 'available', timeLeft: 0, type: 'dryer', isPet: true }
};

// Array para almacenar conexiones SSE
let sseClients = [];

// Función para enviar actualizaciones a todos los clientes SSE
function broadcastUpdate(machineId, data) {
    const message = JSON.stringify({
        type: 'machine-update',
        machineId: machineId,
        status: data,
        timestamp: new Date().toISOString()
    });
    
    sseClients.forEach(client => {
        try {
            client.write(`data: ${message}\n\n`);
        } catch (error) {
            console.log('Error enviando a cliente SSE:', error.message);
        }
    });
}

// Función para enviar estado completo
function broadcastFullState() {
    const message = JSON.stringify({
        type: 'full-state',
        data: machinesState,
        timestamp: new Date().toISOString()
    });
    
    sseClients.forEach(client => {
        try {
            client.write(`data: ${message}\n\n`);
        } catch (error) {
            console.log('Error enviando estado completo:', error.message);
        }
    });
}

// Endpoint SSE para actualizaciones en tiempo real
app.get('/api/machines/stream', (req, res) => {
    // Configurar headers para SSE
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control'
    });
    
    // Añadir cliente a la lista
    sseClients.push(res);
    console.log(`Cliente SSE conectado. Total: ${sseClients.length}`);
    
    // Enviar estado inicial
    const initialMessage = JSON.stringify({
        type: 'connected',
        data: machinesState,
        timestamp: new Date().toISOString()
    });
    res.write(`data: ${initialMessage}\n\n`);
    
    // Manejar desconexión del cliente
    req.on('close', () => {
        sseClients = sseClients.filter(client => client !== res);
        console.log(`Cliente SSE desconectado. Total: ${sseClients.length}`);
    });
});

// API REST - Obtener estado de todas las máquinas
app.get('/api/machines', (req, res) => {
    res.json({
        success: true,
        data: machinesState,
        timestamp: new Date().toISOString()
    });
});

// API REST - Obtener estado de una máquina específica
app.get('/api/machines/:machineId', (req, res) => {
    const { machineId } = req.params;
    
    if (!machinesState[machineId]) {
        return res.status(404).json({
            success: false,
            error: 'Máquina no encontrada'
        });
    }
    
    res.json({
        success: true,
        data: machinesState[machineId],
        timestamp: new Date().toISOString()
    });
});

// API REST - Actualizar estado de máquina (usado por el punto de venta)
app.put('/api/machines/:machineId', (req, res) => {
    const { machineId } = req.params;
    const { status, timeLeft } = req.body;
    
    if (!machinesState[machineId]) {
        return res.status(404).json({
            success: false,
            error: 'Máquina no encontrada'
        });
    }
    
    // Validar estado
    const validStatuses = ['available', 'in-use', 'maintenance'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            error: 'Estado inválido. Debe ser: available, in-use, o maintenance'
        });
    }
    
    // Actualizar estado
    const oldState = { ...machinesState[machineId] };
    machinesState[machineId] = {
        ...machinesState[machineId],
        status: status,
        timeLeft: timeLeft || 0
    };
    
    console.log(`Máquina ${machineId} actualizada:`, {
        anterior: oldState,
        nuevo: machinesState[machineId]
    });
    
    // Enviar actualización via SSE
    broadcastUpdate(machineId, machinesState[machineId]);
    
    res.json({
        success: true,
        message: `Máquina ${machineId} actualizada correctamente`,
        data: machinesState[machineId],
        timestamp: new Date().toISOString()
    });
});

// API REST - Actualizar estado de máquina (usado por el punto de venta) - Endpoint alternativo
app.post('/api/machines/:machineId/update', (req, res) => {
    const { machineId } = req.params;
    const { status, timeLeft } = req.body;
    
    if (!machinesState[machineId]) {
        return res.status(404).json({
            success: false,
            error: 'Máquina no encontrada'
        });
    }
    
    // Validar estado
    const validStatuses = ['available', 'in-use', 'maintenance'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            error: 'Estado inválido. Debe ser: available, in-use, o maintenance'
        });
    }
    
    // Actualizar estado
    const oldState = { ...machinesState[machineId] };
    machinesState[machineId] = {
        status: status,
        timeLeft: timeLeft || 0
    };
    
    console.log(`Máquina ${machineId} actualizada:`, {
        anterior: oldState,
        nuevo: machinesState[machineId]
    });
    
    // Enviar actualización via SSE
    broadcastUpdate(machineId, machinesState[machineId]);
    
    res.json({
        success: true,
        message: `Máquina ${machineId} actualizada correctamente`,
        data: machinesState[machineId],
        timestamp: new Date().toISOString()
    });
});

// API REST - Iniciar ciclo de lavado/secado
app.post('/api/machines/:machineId/start', (req, res) => {
    const { machineId } = req.params;
    const { duration } = req.body; // duración en segundos
    
    if (!machinesState[machineId]) {
        return res.status(404).json({
            success: false,
            error: 'Máquina no encontrada'
        });
    }
    
    if (machinesState[machineId].status !== 'available') {
        return res.status(400).json({
            success: false,
            error: 'La máquina no está disponible'
        });
    }
    
    // Iniciar ciclo
    machinesState[machineId] = {
        ...machinesState[machineId], // Mantener propiedades existentes como 'type'
        status: 'in-use',
        timeLeft: duration || (machineId.includes('lavadora') ? 2700 : 1800) // 45min lavadora, 30min secadora
    };
    
    console.log(`Ciclo iniciado en ${machineId}:`, machinesState[machineId]);
    
    // Enviar actualización via SSE
    broadcastUpdate(machineId, machinesState[machineId]);
    
    res.json({
        success: true,
        message: `Ciclo iniciado en ${machineId}`,
        data: machinesState[machineId],
        timestamp: new Date().toISOString()
    });
});

// Simulador de temporizadores (decrementa tiempo cada segundo)
setInterval(() => {
    let hasUpdates = false;
    
    Object.keys(machinesState).forEach(machineId => {
        if (machinesState[machineId].status === 'in-use' && machinesState[machineId].timeLeft > 0) {
            machinesState[machineId].timeLeft--;
            hasUpdates = true;
            
            // Enviar actualización individual para cada máquina que cambia
            broadcastUpdate(machineId, machinesState[machineId]);
            
            // Si el tiempo llega a 0, marcar como disponible
            if (machinesState[machineId].timeLeft === 0) {
                machinesState[machineId] = {
                    ...machinesState[machineId], // Mantener propiedades existentes como 'type'
                    status: 'available',
                    timeLeft: 0
                };
                console.log(`Ciclo completado en ${machineId}`);
                // Enviar otra actualización para el cambio de estado
                broadcastUpdate(machineId, machinesState[machineId]);
            }
        }
    });
    
    // Enviar estado completo cada 30 segundos para sincronización
    if (Date.now() % 30000 < 1000) {
        broadcastFullState();
    }
}, 1000);

// Servir archivos estáticos (HTML, CSS, JS)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
    console.log(`📡 SSE endpoint: http://localhost:${PORT}/api/machines/stream`);
    console.log(`🔧 API REST: http://localhost:${PORT}/api/machines`);
    console.log('\n📋 Comandos de prueba:');
    console.log(`   GET  http://localhost:${PORT}/api/machines`);
    console.log(`   POST http://localhost:${PORT}/api/machines/lavadora-1/start`);
    console.log(`   POST http://localhost:${PORT}/api/machines/lavadora-1/update`);
});

// Manejo de errores
process.on('uncaughtException', (error) => {
    console.error('Error no capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Promesa rechazada no manejada:', reason);
});