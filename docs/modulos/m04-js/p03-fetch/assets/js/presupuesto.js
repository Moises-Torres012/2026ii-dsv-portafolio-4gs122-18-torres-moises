/* =====================================================================
   presupuesto.js — Programa de la Práctica 2 (Módulo IV)
   Presupuesto interactivo con el DOM y eventos.
   Se carga después de servicios.js (ambos con defer): aquí ya existe
   el arreglo SERVICIOS y el árbol del DOM está completo.

   Cómo trabajar este archivo:
   - Completa los TODO en orden, con la guía abierta: cada TODO tiene
     en la guía su explicación, un ejemplo y una comprobación.
   - Las funciones ya están declaradas con su nombre y sus parámetros:
     solo escribe su cuerpo. No cambies los nombres.
   - No uses innerHTML.
   ===================================================================== */
"use strict";

// Función pura de la Práctica 1
function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }
  return `B/. ${valor.toFixed(2)}`;
}

// =====================================================================
// PASO 1 · Referencias y tabla de servicios
// =====================================================================

const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");

// Referencias de estado de carga (Paso 2.3)
const estadoCarga = document.querySelector("#estado-carga");
const mensajeCarga = document.querySelector("#mensaje-carga");
const btnReintentar = document.querySelector("#btn-reintentar");

// Variable que se llenará desde data/servicios.json (Paso 2.2)
let servicios = [];

const plan = []; // códigos de los servicios elegidos, sin repetir. Ej.: ["VAC-01", "CON-01"]

function crearCelda(texto, clase) {
  const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.classList.add(clase);
  return td;
}

function crearFila(servicio) {
  const fila = document.createElement("tr");
  fila.dataset.codigo = servicio.codigo;

  fila.append(
    crearCelda(servicio.codigo),
    crearCelda(servicio.nombre),
    crearCelda(servicio.categoria),
    crearCelda(formatearPrecio(servicio.precioPerro), servicio.precioPerro === null ? "no-aplica" : ""),
    crearCelda(formatearPrecio(servicio.precioGato), servicio.precioGato === null ? "no-aplica" : ""),
  );

  // Sexta celda: el botón
  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.codigo = servicio.codigo;
  const celdaBoton = document.createElement("td");
  celdaBoton.append(boton);
  fila.append(celdaBoton);

  // ¿Ya está en el plan?
  if (plan.includes(servicio.codigo)) {
    fila.classList.add("en-plan");
    boton.textContent = "En el plan";
    boton.disabled = true;
  } else {
    boton.textContent = "Agregar";
  }

  return fila;
}

function pintarTabla() {
  const categoria = filtroCategoria.value;
  const texto = buscar.value.trim().toLowerCase();

  const visibles = servicios.filter((s) =>
    (categoria === "todas" || s.categoria === categoria) &&
    s.nombre.toLowerCase().includes(texto));

  tablaServicios.replaceChildren(...visibles.map(crearFila));
  sinResultados.hidden = visibles.length > 0;
}

// =====================================================================
// PASO 2 · Filtros
// =====================================================================

function llenarCategorias() {
  const categorias = [...new Set(servicios.map((s) => s.categoria))];
  const opciones = categorias.map((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    return opcion;
  });
  filtroCategoria.append(...opciones);
}

filtroCategoria.addEventListener("change", pintarTabla);
buscar.addEventListener("input", pintarTabla);
filtroEspecie.addEventListener("change", pintarPlan);

// =====================================================================
// PASO 3 · Mi plan
// =====================================================================

function precioSegunEspecie(servicio) {
  return filtroEspecie.value === "perro" ? servicio.precioPerro : servicio.precioGato;
}

function pintarPlan() {
  // 1. De códigos a servicios completos
  const elegidos = plan.map((codigo) => servicios.find((s) => s.codigo === codigo));

  // 2. Un <li> por servicio
  const items = elegidos.map((servicio) => {
    const li = document.createElement("li");
    li.dataset.codigo = servicio.codigo;

    const precio = precioSegunEspecie(servicio);
    const texto = document.createElement("span");
    texto.textContent = precio === null
      ? `${servicio.nombre} · no aplica a esta especie`
      : `${servicio.nombre} · ${formatearPrecio(precio)}`;
    if (precio === null) texto.classList.add("no-suma");

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.textContent = "Quitar";

    li.append(texto, quitar);
    return li;
  });
  listaPlan.replaceChildren(...items);

  // 3. Aviso de plan vacío: visible solo si no hay nada
  planVacio.hidden = plan.length > 0;

  // 4. Total
  const total = elegidos.reduce((suma, s) => suma + (precioSegunEspecie(s) ?? 0), 0);
  totalPlan.textContent = formatearPrecio(total);
}

tablaServicios.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-codigo]");
  if (!boton) return;

  const codigo = boton.dataset.codigo;
  if (!plan.includes(codigo)) {
    plan.push(codigo);
    pintarTabla();
    pintarPlan();
  }
});

listaPlan.addEventListener("click", (event) => {
  const boton = event.target.closest("button");
  if (!boton) return;

  const codigo = boton.closest("li").dataset.codigo;
  plan.splice(plan.indexOf(codigo), 1);
  pintarTabla();
  pintarPlan();
});

// =====================================================================
// PASO 4 · Solicitud con validación
// =====================================================================

const { dueno, correo, mascota, fecha } = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];

function mensajePara(campo) {
  const v = campo.validity;
  if (v.valueMissing) return "Este dato es obligatorio.";
  if (v.typeMismatch) return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
  if (v.customError) return campo.validationMessage;
  return "";
}

function mostrarError(campo) {
  document.querySelector(`#error-${campo.id}`).textContent = mensajePara(campo);
  campo.classList.toggle("invalido", !campo.validity.valid);
}

function revisarFecha() {
  fecha.setCustomValidity("");
  if (fecha.value) {
    const dia = new Date(`${fecha.value}T12:00`).getDay();
    if (dia === 0) {
      fecha.setCustomValidity("La clínica no atiende los domingos. Elige otro día.");
    }
  }
}

formSolicitud.addEventListener("input", (event) => {
  if (event.target === fecha) revisarFecha();
  mostrarError(event.target);
});

formSolicitud.addEventListener("submit", (event) => {
  event.preventDefault();

  // 1. Validar los campos
  revisarFecha();
  campos.forEach(mostrarError);
  if (!formSolicitud.checkValidity()) {
    campos.find((c) => !c.validity.valid).focus();
    resumen.textContent = "Revisa los datos marcados.";
    return;
  }

  // 2. El plan no puede estar vacío
  if (plan.length === 0) {
    resumen.textContent = "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
    return;
  }

  // 3. Armar la solicitud
  const datos = Object.fromEntries(new FormData(formSolicitud));
  const solicitud = {
    ...datos,
    especie: filtroEspecie.value,
    servicios: [...plan],
    total: totalPlan.textContent,
  };
  console.log("Solicitud enviada:", solicitud);

  resumen.textContent =
    `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ${solicitud.mascota} ` +
    `(${plan.length} servicio(s), ${solicitud.total}) para el ${solicitud.fecha}. ` +
    `Te escribiremos a ${solicitud.correo}.`;
  formSolicitud.reset();
});

// =====================================================================
// CARGA ASÍNCRONA DE SERVICIOS (Práctica 3)
// =====================================================================

const controles = [filtroCategoria, filtroEspecie, buscar, formSolicitud.querySelector("button")];

async function cargarServicios() {
  // Estado «cargando»
  estadoCarga.classList.remove("con-error");
  mensajeCarga.textContent = "Cargando servicios…";
  btnReintentar.hidden = true;
  controles.forEach((control) => { control.disabled = true; });

  try {
    const respuesta = await fetch("data/servicios.json");
    if (!respuesta.ok) {
      throw new Error(`el servidor respondió ${respuesta.status} (${respuesta.statusText})`);
    }
    const datos = await respuesta.json();
    servicios = datos.servicios;
    console.log(`Servicios cargados: ${servicios.length} (actualizado el ${datos.actualizado})`);

    filtroCategoria.replaceChildren(filtroCategoria.options[0]);
    llenarCategorias();
    pintarTabla();
    pintarPlan();
    mensajeCarga.textContent = "";
  } catch (error) {
    console.error("No se pudieron cargar los servicios:", error);
    estadoCarga.classList.add("con-error");

    if (error instanceof TypeError) {
      mensajeCarga.textContent = "No se pudo conectar para leer los servicios. " +
        "Revisa que la página se abra con un servidor (http://), no con doble clic.";
    } else if (error instanceof SyntaxError) {
      mensajeCarga.textContent = "El archivo de servicios no tiene un formato JSON válido.";
    } else {
      mensajeCarga.textContent = `No se pudieron leer los servicios: ${error.message}.`;
    }

    btnReintentar.hidden = false;
  } finally {
    controles.forEach((control) => { control.disabled = false; });
  }
}

btnReintentar.addEventListener("click", cargarServicios);
async function cargarServicios() {
  // 1. Estado «cargando»
  estadoCarga.classList.remove("con-error"); // por si venía de un error anterior
  mensajeCarga.textContent = "Cargando servicios…";
  btnReintentar.hidden = true;
  controles.forEach((control) => { control.disabled = true; });

  try {
    // 2. Petición y validación de respuesta HTTP
    const respuesta = await fetch("data/servicios.json");
    if (!respuesta.ok) { // 404, 500…
      throw new Error(`el servidor respondió ${respuesta.status} (${respuesta.statusText})`);
    }

    // 3. Lectura del JSON y renderizado
    const datos = await respuesta.json();
    servicios = datos.servicios;
    console.log(`Servicios cargados: ${servicios.length} (actualizado el ${datos.actualizado})`);

    filtroCategoria.replaceChildren(filtroCategoria.options[0]); // deja solo «Todas» para evitar duplicados al reintentar
    llenarCategorias();
    pintarTabla();
    pintarPlan();
    mensajeCarga.textContent = ""; // todo bien: oculta el texto de carga
  } catch (error) {
    // 4. Manejo de errores según su tipo
    console.error("No se pudieron cargar los servicios:", error);
    estadoCarga.classList.add("con-error"); // pinta el recuadro en rojo

    if (error instanceof TypeError) {
      mensajeCarga.textContent = "No se pudo conectar para leer los servicios. " +
        "Revisa que la página se abra con un servidor (http://), no con doble clic.";
    } else if (error instanceof SyntaxError) {
      mensajeCarga.textContent = "El archivo de servicios no tiene un formato JSON válido.";
    } else {
      mensajeCarga.textContent = `No se pudieron leer los servicios: ${error.message}.`;
    }

    btnReintentar.hidden = false; // muestra el botón Reintentar
  } finally {
    // 5. Reactivar controles siempre (haya éxito o error)
    controles.forEach((control) => { control.disabled = false; });
  }
}

// Evento para el botón Reintentar
btnReintentar.addEventListener("click", cargarServicios);

// =====================================================================
// INICIO
// =====================================================================
pintarPlan();
cargarServicios();