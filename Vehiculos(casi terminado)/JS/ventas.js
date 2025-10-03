// Gestión de ventas y reservas


class SalesManager {
    constructor() {
        this.sales = JSON.parse(localStorage.getItem('sales')) || [];
        this.vehicleManager = vehicleManager;
    }

    addSale(saleData) {
        const newSale = {
            id: Date.now().toString(),
            ...saleData
        };
        this.sales.push(newSale);
        this.saveSales();

        // Actualizar estado del vehículo
        if (saleData.tipoTransaccion === 'Venta') {
            this.vehicleManager.updateVehicle(saleData.vehicleId, {
                ...this.vehicleManager.getVehicle(saleData.vehicleId),
                estado: 'Vendido'
            });
        } else if (saleData.tipoTransaccion === 'Reserva') {
            this.vehicleManager.updateVehicle(saleData.vehicleId, {
                ...this.vehicleManager.getVehicle(saleData.vehicleId),
                estado: 'Reservado'
            });
        }

        return newSale;
    }

    deleteSale(id) {
        this.sales = this.sales.filter(s => s.id !== id);
        this.saveSales();
    }

    getAllSales() {
        return this.sales;
    }

    saveSales() {
        localStorage.setItem('sales', JSON.stringify(this.sales));
    }
}

// Instancia global
const salesManager = new SalesManager();

// UI Management para ventas
class SalesUI {
    constructor() {
        this.salesManager = salesManager;
        this.vehicleManager = vehicleManager;
        this.init();
    }

    init() {
        this.renderSales();
        this.populateVehicleSelect();
        this.setupEventListeners();
        
        // Establecer fecha actual
        document.getElementById('fecha').valueAsDate = new Date();
    }

    setupEventListeners() {
        document.getElementById('saleForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });
    }

    populateVehicleSelect() {
        const select = document.getElementById('vehicle');
        const availableVehicles = this.vehicleManager.getAvailableVehicles();
        
        select.innerHTML = '<option value="">Seleccionar vehículo...</option>' +
            availableVehicles.map(vehicle => 
                `<option value="${vehicle.id}" data-price="${vehicle.precio}">
                    ${vehicle.marca} ${vehicle.modelo} (${vehicle.anio}) - $${vehicle.precio.toLocaleString()}
                </option>`
            ).join('');

        // Actualizar monto cuando se selecciona un vehículo
        select.addEventListener('change', (e) => {
            const selectedOption = e.target.selectedOptions[0];
            if (selectedOption.value) {
                document.getElementById('monto').value = selectedOption.dataset.price;
            }
        });
    }

    handleFormSubmit() {
        const formData = {
            vehicleId: document.getElementById('vehicle').value,
            vehicleInfo: document.getElementById('vehicle').selectedOptions[0].text,
            cliente: document.getElementById('cliente').value,
            tipoTransaccion: document.getElementById('tipoTransaccion').value,
            fecha: document.getElementById('fecha').value,
            monto: parseFloat(document.getElementById('monto').value),
            estadoTransaccion: document.getElementById('estadoTransaccion').value
        };

        if (!formData.vehicleId) {
            alert('Muchas gracias por preferirnos');
            return;
        }

        salesManager.addSale(formData);
        this.resetForm();
        this.renderSales();
        this.populateVehicleSelect(); // Actualizar lista de vehículos disponibles
    }

    deleteSale(id) {
        if (confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
            salesManager.deleteSale(id);
            this.renderSales();
            this.populateVehicleSelect();
        }
    }

    resetForm() {
        document.getElementById('saleForm').reset();
        document.getElementById('fecha').valueAsDate = new Date();
    }

    renderSales() {
        const tbody = document.getElementById('salesTable');
        const sales = salesManager.getAllSales();

        tbody.innerHTML = sales.map(sale => `
            <tr>
                <td>${sale.vehicleInfo}</td>
                <td>${sale.cliente}</td>
                <td>${sale.tipoTransaccion}</td>
                <td>${new Date(sale.fecha).toLocaleDateString()}</td>
                <td>$${sale.monto.toLocaleString()}</td>
                <td>
                    <span class="badge ${this.getStatusBadgeClass(sale.estadoTransaccion)}">
                        ${sale.estadoTransaccion}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="salesUI.deleteSale('${sale.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    getStatusBadgeClass(status) {
        switch (status) {
            case 'Completada': return 'bg-success';
            case 'Pendiente': return 'bg-warning';
            case 'Cancelada': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }
}

// Inicializar UI cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Asegurarse de que vehicleManager esté disponible
    if (typeof vehicleManager === 'undefined') {
        window.vehicleManager = new VehicleManager();
    }
    window.salesUI = new SalesUI();
});

document.addEventListener('DOMContentLoaded', function() {
    // Asegurarse de que vehicleManager esté disponible
    if (typeof vehicleManager === 'undefined') {
        console.error('VehicleManager no está disponible');
        return;
    }
    
    // Inicializar SalesUI
    window.salesUI = new SalesUI();
    console.log('SalesUI inicializado correctamente');
});