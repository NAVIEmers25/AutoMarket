// Gestión del catálogo de vehículos
class VehicleManager {
    constructor() {
        this.vehicles = JSON.parse(localStorage.getItem('vehicles')) || [];
        this.loadInitialData();
    }

    loadInitialData() {
        if (this.vehicles.length === 0) {
            // Datos iniciales de ejemplo - CLASE MEDIA-ALTA
            this.vehicles = [
                {
                    id: '1',
                    marca: 'Toyota',
                    modelo: 'Corolla',
                    anio: 2023,
                    precio: 22500,
                    tipo: 'Sedán',
                    estado: 'Disponible',
                    descripcion: 'Sedán compacto con excelente rendimiento'
                },
                {
                    id: '2',
                    marca: 'Honda',
                    modelo: 'CR-V',
                    anio: 2022,
                    precio: 28750,
                    tipo: 'SUV',
                    estado: 'Disponible',
                    descripcion: 'SUV familiar espaciosa'
                },
                {
                    id: '3',
                    marca: 'Hyundai',
                    modelo: 'Tucson',
                    anio: 2023,
                    precio: 28500,
                    tipo: 'SUV',
                    estado: 'Disponible',
                    descripcion: 'SUV moderna con diseño elegante'
                }
            ];
            this.saveVehicles();
        }
    }

    addVehicle(vehicleData) {
        const newVehicle = {
            id: Date.now().toString(),
            ...vehicleData
        };
        this.vehicles.push(newVehicle);
        this.saveVehicles();
        return newVehicle;
    }

    updateVehicle(id, vehicleData) {
        const index = this.vehicles.findIndex(v => v.id === id);
        if (index !== -1) {
            this.vehicles[index] = { id, ...vehicleData };
            this.saveVehicles();
            return this.vehicles[index];
        }
        return null;
    }

    deleteVehicle(id) {
        this.vehicles = this.vehicles.filter(v => v.id !== id);
        this.saveVehicles();
    }

    getVehicle(id) {
        return this.vehicles.find(v => v.id === id);
    }

    getAllVehicles() {
        return this.vehicles;
    }

    getAvailableVehicles() {
        return this.vehicles.filter(v => v.estado === 'Disponible');
    }

    saveVehicles() {
        localStorage.setItem('vehicles', JSON.stringify(this.vehicles));
    }

    // Nuevo método para estadísticas
    getStats() {
        const total = this.vehicles.length;
        const available = this.vehicles.filter(v => v.estado === 'Disponible').length;
        const sold = this.vehicles.filter(v => v.estado === 'Vendido').length;
        
        return { total, available, sold };
    }
}

// Instancia global
const vehicleManager = new VehicleManager();

// UI Management
class VehicleUI {
    constructor() {
        this.vehicleManager = vehicleManager;
        this.currentEditId = null;
        this.init();
    }

    init() {
        this.updateStats();
        this.renderVehicles();
        this.setupEventListeners();
        this.setupFilters();
    }

    setupEventListeners() {
        // Form submit
        const vehicleForm = document.getElementById('vehicleForm');
        if (vehicleForm) {
            vehicleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit();
            });
        }

        // Cancel edit
        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.cancelEdit();
            });
        }

        // Update button
        const updateBtn = document.getElementById('updateBtn');
        if (updateBtn) {
            updateBtn.addEventListener('click', () => {
                this.handleFormSubmit();
            });
        }
    }

    setupFilters() {
        // Filtro de búsqueda
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.renderVehicles();
            });
        }

        // Filtro por tipo
        const filterType = document.getElementById('filterType');
        if (filterType) {
            filterType.addEventListener('change', () => {
                this.renderVehicles();
            });
        }

        // Filtro por estado
        const filterStatus = document.getElementById('filterStatus');
        if (filterStatus) {
            filterStatus.addEventListener('change', () => {
                this.renderVehicles();
            });
        }
    }

    handleFormSubmit() {
        const formData = {
            marca: document.getElementById('marca').value,
            modelo: document.getElementById('modelo').value,
            anio: parseInt(document.getElementById('anio').value),
            precio: parseFloat(document.getElementById('precio').value),
            tipo: document.getElementById('tipo').value,
            estado: document.getElementById('estado').value,
            descripcion: document.getElementById('descripcion').value
        };

        // Validaciones básicas
        if (!formData.marca || !formData.modelo || !formData.anio || !formData.precio) {
            alert('Por favor completa todos los campos obligatorios');
            return;
        }

        if (this.currentEditId) {
            // Actualizar vehículo existente
            vehicleManager.updateVehicle(this.currentEditId, formData);
            this.cancelEdit();
        } else {
            // Agregar nuevo vehículo
            vehicleManager.addVehicle(formData);
        }

        this.resetForm();
        this.updateStats();
        this.renderVehicles();
        
        // Mostrar mensaje de éxito
        this.showNotification(
            this.currentEditId ? 'Vehículo actualizado correctamente' : 'Vehículo agregado correctamente', 
            'success'
        );
    }

    editVehicle(id) {
        const vehicle = vehicleManager.getVehicle(id);
        if (vehicle) {
            this.currentEditId = id;
            
            // Llenar formulario
            document.getElementById('marca').value = vehicle.marca;
            document.getElementById('modelo').value = vehicle.modelo;
            document.getElementById('anio').value = vehicle.anio;
            document.getElementById('precio').value = vehicle.precio;
            document.getElementById('tipo').value = vehicle.tipo;
            document.getElementById('estado').value = vehicle.estado;
            document.getElementById('descripcion').value = vehicle.descripcion;

            // Actualizar UI
            document.getElementById('formTitle').innerHTML = '<i class="fas fa-edit me-2"></i>Editar Vehículo';
            document.getElementById('submitBtn').style.display = 'none';
            document.getElementById('updateBtn').style.display = 'inline-block';
            document.getElementById('cancelBtn').style.display = 'inline-block';
        }
    }

    deleteVehicle(id) {
        if (confirm('¿Estás seguro de que quieres eliminar este vehículo?')) {
            vehicleManager.deleteVehicle(id);
            this.updateStats();
            this.renderVehicles();
            this.showNotification('Vehículo eliminado correctamente', 'success');
        }
    }

    cancelEdit() {
        this.currentEditId = null;
        this.resetForm();
        document.getElementById('formTitle').innerHTML = '<i class="fas fa-plus-circle me-2"></i>Agregar Nuevo Vehículo';
        document.getElementById('submitBtn').style.display = 'inline-block';
        document.getElementById('updateBtn').style.display = 'none';
        document.getElementById('cancelBtn').style.display = 'none';
    }

    resetForm() {
        document.getElementById('vehicleForm').reset();
        document.getElementById('vehicleId').value = '';
    }

    updateStats() {
        const stats = vehicleManager.getStats();
        document.getElementById('totalVehicles').textContent = stats.total;
        document.getElementById('availableVehicles').textContent = stats.available;
        document.getElementById('soldVehicles').textContent = stats.sold;
    }

    renderVehicles() {
        const tbody = document.getElementById('vehiclesTable');
        if (!tbody) return;

        let vehicles = vehicleManager.getAllVehicles();

        // Aplicar filtros
        const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
        const filterType = document.getElementById('filterType')?.value || '';
        const filterStatus = document.getElementById('filterStatus')?.value || '';

        if (searchTerm) {
            vehicles = vehicles.filter(vehicle => 
                vehicle.marca.toLowerCase().includes(searchTerm) ||
                vehicle.modelo.toLowerCase().includes(searchTerm)
            );
        }

        if (filterType) {
            vehicles = vehicles.filter(vehicle => vehicle.tipo === filterType);
        }

        if (filterStatus) {
            vehicles = vehicles.filter(vehicle => vehicle.estado === filterStatus);
        }

        if (vehicles.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center py-4">
                        <i class="fas fa-car fa-2x text-muted mb-2"></i>
                        <p class="text-muted">No se encontraron vehículos</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = vehicles.map(vehicle => `
            <tr>
                <td><strong>${vehicle.marca}</strong></td>
                <td>${vehicle.modelo}</td>
                <td>${vehicle.anio}</td>
                <td class="price-tag">$${vehicle.precio.toLocaleString()}</td>
                <td>${vehicle.tipo}</td>
                <td>
                    <span class="status-badge ${this.getStatusBadgeClass(vehicle.estado)}">
                        ${vehicle.estado}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-edit" onclick="vehicleUI.editVehicle('${vehicle.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="vehicleUI.deleteVehicle('${vehicle.id}')" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getStatusBadgeClass(status) {
        switch (status) {
            case 'Disponible': return 'status-available';
            case 'Vendido': return 'status-sold';
            case 'Reservado': return 'status-reserved';
            default: return 'bg-secondary';
        }
    }

    showNotification(message, type) {
        // Crear notificación simple
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }
}

// Inicializar UI cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚗 Inicializando catálogo de vehículos...');
    window.vehicleUI = new VehicleUI();
});