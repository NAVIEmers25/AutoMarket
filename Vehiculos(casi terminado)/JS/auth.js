// Sistema de autenticación premium
class AuthManager {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('premium_users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('current_premium_user')) || null;
        this.init();
    }

    init() {
        // Datos de ejemplo para testing
        if (this.users.length === 0) {
            this.users = [
                {
                    id: '1',
                    firstName: 'Admin',
                    lastName: 'Premium',
                    email: 'admin@automarket.com',
                    phone: '+503 1234-5678',
                    password: 'admin123',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                }
            ];
            this.saveUsers();
        }
        this.updateNavigation();
    }

    register(userData) {
        // Validar si el usuario ya existe
        if (this.users.find(user => user.email === userData.email)) {
            throw new Error('El correo electrónico ya está registrado');
        }

        // Validar contraseñas
        if (userData.password !== userData.confirmPassword) {
            throw new Error('Las contraseñas no coinciden');
        }

        // Validar fortaleza de contraseña
        if (userData.password.length < 8) {
            throw new Error('La contraseña debe tener al menos 8 caracteres');
        }

        // Crear nuevo usuario premium
        const newUser = {
            id: Date.now().toString(),
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            phone: userData.phone,
            password: userData.password,
            role: 'user',
            createdAt: new Date().toISOString(),
            premium: true
        };

        this.users.push(newUser);
        this.saveUsers();
        
        // Auto-login después del registro
        this.currentUser = newUser;
        localStorage.setItem('current_premium_user', JSON.stringify(newUser));
        
        this.updateNavigation();
        return newUser;
    }

    login(email, password) {
        const user = this.users.find(u => u.email === email && u.password === password);
        if (!user) {
            throw new Error('Correo electrónico o contraseña incorrectos');
        }

        this.currentUser = user;
        localStorage.setItem('current_premium_user', JSON.stringify(user));
        this.updateNavigation();
        return user;
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('current_premium_user');
        this.updateNavigation();
    }

    saveUsers() {
        localStorage.setItem('premium_users', JSON.stringify(this.users));
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    // Nueva función para actualizar la navegación
    updateNavigation() {
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');
        const logoutBtn = document.getElementById('logoutBtn');

        if (this.isAuthenticated()) {
            // Usuario logueado - mostrar menú de usuario
            if (loginBtn) loginBtn.style.display = 'none';
            if (registerBtn) registerBtn.style.display = 'none';
            if (userMenu) userMenu.style.display = 'block';
            if (userName) userName.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        } else {
            // Usuario no logueado - mostrar botones de login/registro
            if (loginBtn) loginBtn.style.display = 'block';
            if (registerBtn) registerBtn.style.display = 'block';
            if (userMenu) userMenu.style.display = 'none';
        }
    }

    // Función para obtener el nombre del usuario actual
    getCurrentUserName() {
        return this.currentUser ? `${this.currentUser.firstName} ${this.currentUser.lastName}` : '';
    }
}

// Instancia global del administrador de autenticación
const authManager = new AuthManager();

// Manejo del formulario de registro
if (document.getElementById('registerForm')) {
    const registerForm = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    // Medidor de fortaleza de contraseña
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            let strength = 0;
            let text = 'Seguridad de la contraseña';
            let color = '#ef4444';

            if (password.length >= 8) strength += 25;
            if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength += 25;
            if (password.match(/\d/)) strength += 25;
            if (password.match(/[^a-zA-Z\d]/)) strength += 25;

            if (strengthFill) strengthFill.style.width = strength + '%';

            if (strength >= 75) {
                color = '#10b981';
                text = 'Contraseña fuerte';
            } else if (strength >= 50) {
                color = '#f59e0b';
                text = 'Contraseña media';
            } else if (strength >= 25) {
                color = '#f59e0b';
                text = 'Contraseña débil';
            } else {
                color = '#ef4444';
                text = 'Contraseña muy débil';
            }

            if (strengthFill) strengthFill.style.background = color;
            if (strengthText) {
                strengthText.textContent = text;
                strengthText.style.color = color;
            }
        });
    }

    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            firstName: document.getElementById('firstName').value.trim(),
            lastName: document.getElementById('lastName').value.trim(),
            email: document.getElementById('email').value.trim().toLowerCase(),
            phone: document.getElementById('phone').value.trim(),
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value
        };

        try {
            // Validaciones adicionales
            if (formData.firstName.length < 2) {
                throw new Error('El nombre debe tener al menos 2 caracteres');
            }

            if (formData.lastName.length < 2) {
                throw new Error('El apellido debe tener al menos 2 caracteres');
            }

            if (!formData.email.includes('@')) {
                throw new Error('Ingresa un correo electrónico válido');
            }

            authManager.register(formData);
            
            // Mostrar mensaje de éxito
            showNotification('¡Registro exitoso! Bienvenido a AutoMarket.', 'success');
            
            // Redirigir después de 2 segundos
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            
        } catch (error) {
            showNotification(error.message, 'error');
        }
    });
}

// Manejo del formulario de login
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;

        try {
            authManager.login(email, password);
            
            // Mostrar mensaje de éxito
            showNotification(`¡Bienvenido de nuevo, ${authManager.getCurrentUserName()}!`, 'success');
            
            // Redirigir después de 1 segundo
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
            
        } catch (error) {
            showNotification(error.message, 'error');
        }
    });
}

// Función para logout
function handleLogout() {
    authManager.logout();
    showNotification('Sesión cerrada correctamente', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Función para mostrar notificaciones elegantes
function showNotification(message, type) {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Estilos para la notificación
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;

    document.body.appendChild(notification);

    // Remover después de 5 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Animaciones CSS para las notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 600;
    }
`;
document.head.appendChild(style);

// Actualizar navegación cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    authManager.updateNavigation();
});