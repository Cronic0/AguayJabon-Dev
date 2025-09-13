// Menú hamburguesa
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Cerrar menú al hacer click en un enlace
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Scroll suave para los enlaces de navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = target.offsetTop - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
            
            // Close mobile menu if open
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });
});

// Update navigation highlighting for separate sections
const updateActiveNav = () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
    
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.pageYOffset >= sectionTop) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
};

window.addEventListener('scroll', updateActiveNav);
updateActiveNav();

// Cambiar estilo del header al hacer scroll
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(4, 147, 147, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
    } else {
        header.style.background = 'linear-gradient(135deg, #049393 0%, #037373 100%)';
        header.style.backdropFilter = 'none';
    }
});

// Animación de aparición de elementos al hacer scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observar elementos para animaciones
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.service-card, .contact-item, .schedule-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Efecto de hover en las tarjetas de servicio
document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Función para mostrar la hora actual
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Si existe un elemento para mostrar la hora, actualizarlo
    const timeElement = document.querySelector('.current-time');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
}

// Actualizar la hora cada minuto
setInterval(updateTime, 60000);
updateTime(); // Llamar inmediatamente

// Función para verificar si está abierto
function checkOpenStatus() {
    const now = new Date();
    const currentHour = now.getHours();
    const isOpen = currentHour < 22; // Abierto hasta las 22:00
    
    const statusElements = document.querySelectorAll('.status-indicator');
    statusElements.forEach(element => {
        if (isOpen) {
            element.textContent = 'Abierto';
            element.style.color = '#4caf50';
        } else {
            element.textContent = 'Cerrado';
            element.style.color = '#f44336';
        }
    });
}

// Verificar estado cada minuto
setInterval(checkOpenStatus, 60000);
checkOpenStatus(); // Llamar inmediatamente

// Efecto de partículas en el hero (opcional)
function createParticle() {
    const particle = document.createElement('div');
    particle.style.position = 'absolute';
    particle.style.width = '4px';
    particle.style.height = '4px';
    particle.style.background = 'rgba(255, 255, 255, 0.5)';
    particle.style.borderRadius = '50%';
    particle.style.pointerEvents = 'none';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = '100%';
    particle.style.animation = 'floatUp 3s linear forwards';
    
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.position = 'relative';
        hero.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 3000);
    }
}

// Crear partículas ocasionalmente
setInterval(createParticle, 2000);

// Agregar estilos CSS para la animación de partículas
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        to {
            transform: translateY(-100vh);
            opacity: 0;
        }
    }
    
    .hamburger.active span:nth-child(1) {
        transform: rotate(-45deg) translate(-5px, 6px);
    }
    
    .hamburger.active span:nth-child(2) {
        opacity: 0;
    }
    
    .hamburger.active span:nth-child(3) {
        transform: rotate(45deg) translate(-5px, -6px);
    }
`;
document.head.appendChild(style);

// Función para manejar el formulario de contacto (si se añade en el futuro)
function handleContactForm(event) {
    event.preventDefault();
    
    // Aquí se podría añadir lógica para enviar el formulario
    alert('¡Gracias por contactarnos! Te responderemos pronto.');
}

// Event listener para el formulario de contacto
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', handleContactForm);
}

// Sistema de gestión de máquinas con conexión en tiempo real
class MachineManager {
    constructor() {
        this.machines = {};
        this.eventSource = null;
        this.serverUrl = 'http://localhost:3000';
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.init();
    }

    init() {
        this.connectToServer();
        this.addClickListeners();
    }

    connectToServer() {
        try {
            console.log('🔌 Conectando al servidor...');
            
            // Cerrar conexión existente si existe
            if (this.eventSource) {
                this.eventSource.close();
            }
            
            // Crear nueva conexión SSE
            this.eventSource = new EventSource(`${this.serverUrl}/api/machines/stream`);
            
            this.eventSource.onopen = () => {
                console.log('✅ Conectado al servidor en tiempo real');
                this.reconnectAttempts = 0;
                this.showNotification('Conectado al sistema en tiempo real', 'success');
            };
            
            this.eventSource.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.handleServerMessage(data);
                } catch (error) {
                    console.error('Error procesando mensaje del servidor:', error);
                }
            };
            
            this.eventSource.onerror = (error) => {
                console.error('❌ Error de conexión SSE:', error);
                this.handleConnectionError();
            };
            
        } catch (error) {
            console.error('Error conectando al servidor:', error);
            this.handleConnectionError();
        }
    }

    handleServerMessage(data) {
        switch (data.type) {
            case 'connected':
            case 'full-state':
                this.machines = data.data;
                this.updateDisplay();
                console.log('📊 Estado completo recibido:', this.machines);
                break;
                
            case 'machine-update':
                if (data.machineId && data.status) {
                    const oldStatus = this.machines[data.machineId] ? this.machines[data.machineId].status : null;
                    this.machines[data.machineId] = {
                        ...this.machines[data.machineId],
                        ...data.status
                    };
                    this.updateMachineDisplay(data.machineId);
                    
                    // Mostrar notificación si cambió el estado
                    if (oldStatus && oldStatus !== data.status.status) {
                        const statusText = this.getStatusText(data.status.status);
                        this.showNotification(`${data.machineId}: ${statusText}`, 'info');
                    }
                    
                    console.log(`🔄 Máquina actualizada: ${data.machineId}`, data.status);
                }
                break;
                
            case 'machines-state':
                if (data.machines) {
                    this.machines = { ...data.machines };
                    this.updateDisplay();
                    console.log('📊 Estado de máquinas recibido:', this.machines);
                }
                break;
                
            default:
                console.log('📨 Mensaje del servidor:', data);
        }
    }

    handleConnectionError() {
        this.showNotification('Conexión perdida. Reintentando...', 'error');
        
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
            
            console.log(`🔄 Reintentando conexión en ${delay/1000}s (intento ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            
            setTimeout(() => {
                this.connectToServer();
            }, delay);
        } else {
            console.error('❌ Máximo número de reintentos alcanzado');
            this.showNotification('No se pudo conectar al servidor. Modo offline.', 'error');
        }
    }

    updateDisplay() {
        Object.keys(this.machines).forEach(machineId => {
            this.updateMachineDisplay(machineId);
        });
    }

    updateMachineDisplay(machineId) {
        const machine = this.machines[machineId];
        const card = document.querySelector(`[data-machine="${machineId}"]`);
        
        if (card && machine) {
            const statusElement = card.querySelector('.machine-status');
            const timeElement = card.querySelector('.machine-time');
            const progressContainer = card.querySelector('.machine-progress');
            
            // Actualizar estado
            statusElement.className = `machine-status ${machine.status}`;
            statusElement.textContent = this.getStatusText(machine.status);
            
            // Actualizar tiempo
            if (machine.status === 'in-use' && machine.timeLeft > 0) {
                timeElement.textContent = this.formatTime(machine.timeLeft);
            } else {
                timeElement.textContent = '--:--';
            }
            
            // Actualizar barra de progreso
            if (progressContainer) {
                const progressBar = progressContainer.querySelector('.machine-progress-bar');
                const progressText = progressContainer.querySelector('.machine-progress-text');
                
                if (machine.status === 'in-use' && machine.timeLeft > 0) {
                    // Calcular progreso basado en el tiempo restante
                    const totalTime = machine.type === 'washer' ? 2700 : 1800; // 45 min lavadoras, 30 min secadoras
                    const progress = Math.max(0, Math.min(100, ((totalTime - machine.timeLeft) / totalTime) * 100));
                    
                    progressBar.style.width = `${progress}%`;
                    progressBar.classList.add('active');
                    progressText.textContent = `${Math.round(progress)}% completado`;
                } else if (machine.status === 'available') {
                    // Reiniciar barra de progreso cuando está disponible
                    progressBar.style.width = '0%';
                    progressBar.classList.remove('active');
                    progressText.textContent = '0% completado';
                } else if (machine.status === 'maintenance') {
                    // Estado de mantenimiento
                    progressBar.style.width = '0%';
                    progressBar.classList.remove('active');
                    progressText.textContent = 'En mantenimiento';
                }
            }
            
            // Añadir efecto visual de actualización
            card.classList.add('updated');
            setTimeout(() => {
                card.classList.remove('updated');
            }, 500);
        }
    }

    getStatusText(status) {
        const statusTexts = {
            'available': 'Disponible',
            'in-use': 'En uso',
            'maintenance': 'Mantenimiento'
        };
        return statusTexts[status] || 'Desconocido';
    }

    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    addClickListeners() {
                // Las máquinas ya no son clickeables desde la web
                // Solo se pueden controlar desde el simulador de punto de venta
                document.querySelectorAll('.machine-card').forEach(card => {
                    card.addEventListener('click', () => {
                        this.showNotification('Use el simulador de punto de venta para controlar las máquinas', 'info');
                    });
                });
            }

    showNotification(message, type = 'info') {
        // Crear notificación visual
        const notification = document.createElement('div');
        notification.className = `machine-notification ${type}`;
        notification.textContent = message;
        
        const colors = {
            success: '#4caf50',
            error: '#f44336',
            info: '#049393'
        };
        
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, type === 'error' ? 5000 : 3000);
    }

    // Método para desconectar (útil para cleanup)
    disconnect() {
        if (this.eventSource) {
            this.eventSource.close();
            this.eventSource = null;
            console.log('🔌 Desconectado del servidor');
        }
    }
}

// Inicializar el gestor de máquinas cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.machineManager = new MachineManager();
});

// Cleanup al cerrar la página
window.addEventListener('beforeunload', () => {
    if (window.machineManager) {
        window.machineManager.disconnect();
    }
});

// Añadir estilos para las animaciones de notificación
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .machine-card {
        cursor: pointer;
    }
    
    .machine-card[data-machine] .machine-status.available {
        cursor: pointer;
    }
    
    .machine-card[data-machine] .machine-status.available:hover {
        background: #e0f7f7 !important;
        transform: scale(1.05);
    }
`;
document.head.appendChild(notificationStyles);

console.log('🧼 Agua y Jabón - Sitio web cargado correctamente');
console.log('💻 Sistema de gestión de máquinas activado');