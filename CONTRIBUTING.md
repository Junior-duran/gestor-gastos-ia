# Guía de Contribución y Gestión de Configuración

Este proyecto aplica buenas prácticas de **Gestión de Configuración de Software** utilizando **GitHub Flow**, **Conventional Commits** y **Versionado Semántico (SemVer)**.

## 1. Estrategia de ramas (GitHub Flow)

- **`main`**: Rama principal protegida. Siempre contiene una versión estable y desplegable. **Está prohibido hacer `git push` directo a `main`.**
- **`feature/<descripcion>`**: Nuevas funcionalidades (ej. `feature/auth-jwt`, `feature/expense-crud`, `feature/ollama-receipt-ocr`).
- **`fix/<descripcion>`**: Corrección de errores (ej. `fix/monthly-budget-total`).
- **`docs/<descripcion>`**: Cambios exclusivos de documentación (ej. `docs/api-endpoints`).
- **`chore/<descripcion>`**: Configuración, infraestructura, Docker o CI/CD (ej. `chore/devops-setup`).

## 2. Convención de mensajes de commit (Conventional Commits)

Cada commit debe seguir la estructura:

```text
<tipo>(<alcance opcional>): <descripción breve en minúsculas>
```

Ejemplos válidos:
- `feat(backend): implementar registro e inicio de sesión con JWT`
- `feat(ai): conectar servicio local de Ollama para clasificación de gastos`
- `feat(frontend): crear formulario y tabla de gastos mensuales`
- `fix(backend): validar montos negativos al registrar un gasto`
- `chore(devops): configurar docker-compose y pipeline CI/CD`
- `docs(readme): actualizar pasos de instalación con Docker`

## 3. Flujo de trabajo paso a paso para colaboradores

```bash
# 1. Asegurarte de estar en main actualizado
git checkout main
git pull origin main

# 2. Crear tu rama de trabajo según la tarea asignada
git checkout -b feature/nombre-de-tu-tarea

# 3. Realizar tus cambios y verificar calidad antes de subir
cd backend && npm run lint && npm test
cd ../frontend && npm run lint && npm test

# 4. Guardar cambios con Conventional Commits y subir la rama
git add .
git commit -m "feat(alcance): descripción clara del cambio"
git push -u origin feature/nombre-de-tu-tarea
```

5. Abre un **Pull Request** hacia `main` en GitHub, completa la plantilla de PR, verifica que el pipeline de **GitHub Actions** esté en verde y solicita la revisión de otro integrante del equipo.

## 4. Control Formal de Cambios sobre la Línea Base (FRC / RFC)

Cualquier modificación que altere un **Elemento de Configuración de Software (ECS)** ya establecido en la Línea Base vigente (arquitectura, esquema base, `Dockerfile`, `docker-compose.yml`, variables `.env.example` o dependencias estructurales) debe:

1. Registrarse mediante un **Formulario de Requerimiento de Cambio (FRC)** usando la plantilla de GitHub Issues (`solicitud_cambio_frc.md`) o agregando el registro en `docs/cambios/FRC-XXX-descripcion.md`.
2. Incluir justificación, análisis de impacto y aprobación del **Comité de Control de Cambios (CCB)** conformado por los tres roles del equipo.
3. Referenciar el código `FRC-XXX` en el Pull Request y en `CHANGELOG.md` al generar la nueva etiqueta SemVer.

## 5. Variables de entorno y secretos

- **Nunca** subas archivos `.env` ni claves reales de API/JWT al repositorio.
- Si tu funcionalidad requiere una nueva variable de entorno, agrégala con un valor ficticio descriptivo en `.env.example` y avisa al responsable de **Rol 3 (DevOps)** para registrarla en **GitHub Secrets** y en el entorno de despliegue.
