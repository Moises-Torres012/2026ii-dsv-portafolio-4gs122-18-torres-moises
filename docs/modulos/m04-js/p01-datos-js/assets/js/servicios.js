/* =====================================================================
   servicios.js — Datos de la Práctica 1 (Módulo IV)
   Los servicios de la clínica como un arreglo de objetos.
   Usa los mismos precios de tarifas.html, en balboas.
   Si un servicio no aplica a una especie, su precio vale null.
   ===================================================================== */
"use strict";

const SERVICIOS = [
  { codigo: "CON-01", nombre: "Consulta general", categoria: "consulta", precioPerro: 25, precioGato: 22, duracionMin: 30 },
  { codigo: "CON-02", nombre: "Consulta de emergencia", categoria: "consulta", precioPerro: 40, precioGato: 35, duracionMin: 45 },
  { codigo: "VAC-01", nombre: "Vacuna antirrábica", categoria: "vacunas", precioPerro: 18, precioGato: 16, duracionMin: 15 },
  { codigo: "VAC-02", nombre: "Vacuna polivalente canina", categoria: "vacunas", precioPerro: 22, precioGato: null, duracionMin: 15 },
  { codigo: "VAC-03", nombre: "Vacuna triple felina", categoria: "vacunas", precioPerro: null, precioGato: 20, duracionMin: 15 },
  { codigo: "VAC-04", nombre: "Vacuna contra la tos de las perreras", categoria: "vacunas", precioPerro: 20, precioGato: null, duracionMin: 15 },
  { codigo: "PRE-01", nombre: "Desparasitación interna", categoria: "prevención", precioPerro: 12, precioGato: 10, duracionMin: 15 },
  { codigo: "EST-01", nombre: "Baño y corte higiénico", categoria: "estética", precioPerro: 25, precioGato: 20, duracionMin: 60 },
  { codigo: "CIR-01", nombre: "Esterilización", categoria: "cirugía", precioPerro: 95, precioGato: 75, duracionMin: 90 }
];
