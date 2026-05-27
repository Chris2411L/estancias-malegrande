const API_URL = "";
let alojamientoId = "", nombreAlojamiento = "", fechaEntradaElegida = "", fechaSalidaElegida = "", totalFinal = 0, instanciaCalendario = null;
const precios = { 'casa_completa': 1500, 'recamara_sencilla': 800, 'habitacion_doble': 1000, 'estancia_sin_cama': 500 };

function seleccionarOpcion(id, nombre) {
    alojamientoId = id; nombreAlojamiento = nombre;
    document.getElementById("div-personas-extra").classList.toggle("hidden", id !== 'casa_completa');
    document.getElementById("seccion-habitaciones").classList.add("hidden");
    document.getElementById("seccion-calendario").classList.remove("hidden");
    calcularTotal();
    if (instanciaCalendario) instanciaCalendario.destroy();
    instanciaCalendario = flatpickr("#calendario-input", { locale: "es", mode: "range", minDate: "today", dateFormat: "Y-m-d", onChange: (dates) => {
        if (dates.length === 2) { fechaEntradaElegida = dates[0].toISOString().split('T')[0]; fechaSalidaElegida = dates[1].toISOString().split('T')[0]; }
    }});
}

function calcularTotal() {
    let numExtras = parseInt(document.getElementById("personas-extra").value) || 0;
    totalFinal = (precios[alojamientoId] || 0) + (numExtras * 120);
    document.getElementById("display-total").innerText = totalFinal;
}

function regresarAHabitaciones() {
    document.getElementById("seccion-calendario").classList.add("hidden");
    document.getElementById("seccion-habitaciones").classList.remove("hidden");
}

async function enviarApartado() {
    const cliente = document.getElementById("input-cliente").value;
    const telefono = document.getElementById("input-telefono").value;
    if (!cliente || !telefono || !fechaEntradaElegida) return alert("Completa todos los campos");
    try {
        await fetch(`/api/reservaciones`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ alojamiento: alojamientoId, cliente, telefono, fecha_entrada: fechaEntradaElegida, fecha_salida: fechaSalidaElegida }) });
        const res = await fetch(`/api/crear-sesion-pago`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ precio: totalFinal, alojamiento: nombreAlojamiento }) });
        const data = await res.json();
        window.location.href = data.url;
    } catch (e) { alert("Error de conexión"); }
}