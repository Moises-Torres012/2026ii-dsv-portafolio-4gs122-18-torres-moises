
/* prestamos.js · Integrante C · catalogo.html
   «Mis préstamos» desde data/cuenta.json y la regla de renovación.
*/

"use strict";

const MAX_RENOVACIONES = 3;
const DIAS_POR_RENOVACION = 7;

// Referencias HTML
const cuerpoPrestamos = document.querySelector("#cuerpo-prestamos");
const estadoPrestamos = document.querySelector("#estado-prestamos");
const totalPrestamos = document.querySelector("#total-prestamos");
const avisoRenovacion = document.querySelector("#aviso-renovacion");

let cuenta = null;

// Función auxiliar: crear fecha
function crearFecha(iso) {
    const time = document.createElement("time");
    time.dateTime = iso;
    time.textContent = new Date(`${iso}T12:00`).toLocaleDateString("es-PA", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
    return time;
}

// Función auxiliar: sumar días
function sumarDias(iso, dias) {
    const fecha = new Date(`${iso}T12:00`);
    fecha.setDate(fecha.getDate() + dias);
    return fecha.toISOString().slice(0, 10);
}

// =====================================================
// C1 · motivoParaNoRenovar()
// =====================================================

function motivoParaNoRenovar(prestamo) {
    if (cuenta.adeudos) {
        return "Tienes adeudos pendientes.";
    }

    if (cuenta.multas > 0) {
        return "Tienes multas sin pagar.";
    }

    if (prestamo.renovaciones >= MAX_RENOVACIONES) {
        return "Ya usaste las tres renovaciones.";
    }

    return "";
}

// =====================================================
// C2 · crearFilaPrestamo()
// =====================================================

function crearFilaPrestamo(prestamo, indice) {
    const fila = document.createElement("tr");

    // 1. Título
    const th = document.createElement("th");
    th.scope = "row";

    const cite = document.createElement("cite");
    cite.textContent = prestamo.titulo;
    th.append(cite);

    // 2. Ejemplar
    const ejemplar = document.createElement("td");
    ejemplar.textContent = `e.${prestamo.ejemplar}`;

    // 3. Fecha de préstamo
    const prestado = document.createElement("td");
    prestado.append(crearFecha(prestamo.prestado));

    // 4. Fecha de devolución
    const devolver = document.createElement("td");
    devolver.append(crearFecha(prestamo.devolver));

    // 5. Renovaciones
    const renovaciones = document.createElement("td");
    renovaciones.textContent =
        `${prestamo.renovaciones} de ${MAX_RENOVACIONES}`;

    if (prestamo.renovaciones >= MAX_RENOVACIONES) {
        renovaciones.classList.add("limite");
    }

    // 6. Botón Renovar
    const accion = document.createElement("td");

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "renovar";
    boton.textContent = "Renovar";
    boton.dataset.indice = indice;

    accion.append(boton);

    // Comprobar si puede renovar
    const motivo = motivoParaNoRenovar(prestamo);

    if (motivo) {
        boton.disabled = true;

        const nota = document.createElement("span");
        nota.className = "motivo";
        nota.id = `motivo-${indice}`;
        nota.textContent = motivo;

        boton.setAttribute("aria-describedby", nota.id);

        accion.append(nota);
    }

    fila.append(
        th,
        ejemplar,
        prestado,
        devolver,
        renovaciones,
        accion
    );

    return fila;
}

// =====================================================
// C3 · pintarPrestamos()
// =====================================================

function pintarPrestamos() {
    cuerpoPrestamos.replaceChildren(
        ...cuenta.prestamos.map(crearFilaPrestamo)
    );

    totalPrestamos.textContent = cuenta.prestamos.length;
}

// =====================================================
// C4 · UN SOLO MANEJADOR PARA TODOS LOS BOTONES
// =====================================================

cuerpoPrestamos.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button.renovar");

    if (!boton) return;

    const prestamo = cuenta.prestamos[boton.dataset.indice];

    // Comprobar nuevamente la regla
    const motivo = motivoParaNoRenovar(prestamo);

    if (motivo) {
        avisoRenovacion.textContent = motivo;
        return;
    }

    // Renovar préstamo
    prestamo.renovaciones += 1;

    prestamo.devolver = sumarDias(
        prestamo.devolver,
        DIAS_POR_RENOVACION
    );

    // Actualizar tabla
    pintarPrestamos();

    // Mostrar confirmación
    avisoRenovacion.textContent =
        `Renovaste «${prestamo.titulo}». Nueva fecha de devolución: ${prestamo.devolver}.`;
});

// =====================================================
// C5 · cargarPrestamos()
// =====================================================

async function cargarPrestamos() {
    estadoPrestamos.classList.remove("con-error");
    estadoPrestamos.textContent = "Cargando tus préstamos…";

    try {
        const respuesta = await fetch("data/cuenta.json");

        if (!respuesta.ok) {
            throw new Error(
                `el servidor respondió ${respuesta.status}`
            );
        }

        cuenta = await respuesta.json();

        pintarPrestamos();

        estadoPrestamos.textContent = "";

    } catch (error) {
        console.error("Préstamos:", error);

        estadoPrestamos.classList.add("con-error");
        estadoPrestamos.textContent =
            "No se pudieron cargar tus préstamos. ";

        const reintentar = document.createElement("button");

        reintentar.type = "button";
        reintentar.textContent = "Reintentar";

        reintentar.addEventListener("click", cargarPrestamos);

        estadoPrestamos.append(reintentar);
    }
}

// =====================================================
// C6 · CARGA INICIAL
// =====================================================

cargarPrestamos();
