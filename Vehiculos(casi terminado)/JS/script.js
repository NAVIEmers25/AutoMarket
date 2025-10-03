// Funcionalidades comunes para todas las páginas
document.addEventListener('DOMContentLoaded', function() {
    // Cargar vehículos destacados en el home
    if (document.getElementById('featured-vehicles')) {
        loadFeaturedVehicles();
    }

    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

function loadFeaturedVehicles() {
    const vehicleManager = new VehicleManager();
    const featuredContainer = document.getElementById('featured-vehicles');
    const featuredVehicles = vehicleManager.getAvailableVehicles().slice(0, 3);

    if (featuredVehicles.length === 0) {
        featuredContainer.innerHTML = `
            <div class="col-12 text-center">
                <p class="text-muted">No hay vehículos destacados disponibles.</p>
            </div>
        `;
        return;
    }

    featuredContainer.innerHTML = featuredVehicles.map(vehicle => `
        <div class="col-md-4 mb-4">
            <div class="card vehicle-card h-100">
                <div class="card-img-top vehicle-img-placeholder d-flex align-items-center justify-content-center bg-light">
                    <i class="fas fa-car fa-5x text-primary"></i>
                </div>
                <div class="card-body">
                    <h5 class="card-title">${vehicle.marca} ${vehicle.modelo}</h5>
                    <p class="card-text">${vehicle.descripcion || 'Vehículo en excelente estado.'}</p>
                    <div class="vehicle-details">
                        <span class="badge bg-primary">${vehicle.anio}</span>
                        <span class="price">$${vehicle.precio.toLocaleString()}</span>
                    </div>
                </div>
                <div class="card-footer">
                    <a href="catalogo.html" class="btn btn-primary w-100">Ver Detalles</a>
                </div>
            </div>
        </div>
    `).join('');
}

// Verificar autenticación en páginas protegidas
function checkAuth() {
    const authManager = new AuthManager();
    if (!authManager.isAuthenticated()) {
        window.location.href = 'login.html';
    }
}

// Para páginas que requieren autenticación, agregar:
// document.addEventListener('DOMContentLoaded', checkAuth);