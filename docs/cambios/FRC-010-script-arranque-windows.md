# FRC-010: Script de Arranque Automático en Windows

## 1. Información General

| Campo | Valor |
|---|---|
| **Código del FRC** | `FRC-010` |
| **Título del cambio** | Script de Arranque Automático en Windows |
| **Fecha de registro** | 2026-12-11 |
| **Autor del script** | Alejandro Capellán (`2023-0669`) — Rol 1 |
| **Línea Base origen** | `v1.0.0` |
| **Línea Base destino** | Por definir |
| **Tipo de cambio** | Perfectivo |
| **Estado actual** | **Propuesto (PR #15 abierto)** |

---

## 2. Elementos de Configuración de Software (ECS) Afectados

- `iniciar-proyecto.bat` — Nuevo archivo.

---

## 3. Descripción y Justificación

El script comprueba Docker, lo abre si hace falta, crea `.env` con un `JWT_SECRET` aleatorio sin sobrescribir uno existente, levanta los contenedores y abre el navegador cuando la API responde. Evita los pasos manuales en Windows.

---

## 4. Análisis de Impacto

No modifica la aplicación ni los contenedores. Para revertirlo basta con eliminar el archivo.

---

## 5. Resolución del Comité de Control de Cambios (CCB) y Trazabilidad

| Campo | Registro |
|---|---|
| **Decisión del CCB** | Pendiente |
| **Rama y Pull Request** | `feature/alejandro-fullstack` → PR #15 |
