# Arquitectura del Sistema

## 1. Visión General

**Gestor de Gastos con Inteligencia Artificial** sigue una arquitectura de tres capas contenerizadas más la integración segura con un proveedor externo de IA:

1. **Capa de Presentación (`frontend/`):** Aplicación SPA construida con **React 18**, **Vite** y **Tailwind CSS** (diseño Neo-Dark con `LoginPage`, `RegisterPage`, `DashboardPage` con gráficos `Recharts`, `ExpensesPage` y `BudgetsPage`). En producción se sirve desde un contenedor **Nginx Alpine** que resuelve rutas SPA (`React Router`), permite cargas de tickets de hasta 10 MB y actúa como proxy inverso hacia `/api`.
2. **Capa de Negocio e IA (`backend/`):** API REST en **Node.js 20 + Express** encargada de autenticación con **JWT** (`/api/auth`), categorías con auto-seed (`/api/categories`), gastos (`/api/expenses`), presupuestos (`/api/budgets`), reportes agregados (`/api/reports`), acceso a datos mediante **Prisma ORM** y comunicación directa con el servidor local de IA **Ollama** (`/api/ai/status`, `/api/ai/classify`, `/api/ai/receipt`, `/api/ai/summary` protegidos con JWT y timeout de 90s).
3. **Capa de Persistencia (`db`):** Motor relacional **PostgreSQL 16** ejecutado en su propio contenedor con volumen persistente (`gestor_gastos_postgres_data`) dentro de la red interna `gestor_gastos_network`.

---

## 2. Diagrama de Contenedores y Red

```mermaid
flowchart TB
    subgraph Host["Entorno Docker Compose (gestor_gastos_network)"]
        FE["gestor-gastos-frontend (Nginx :80 -> Host :5173)"]
        BE["gestor-gastos-backend (Node 20 + Express :4000)"]
        DB[("gestor-gastos-db (PostgreSQL 16 :5432)")]
        VOL[("Volumen Docker: gestor_gastos_postgres_data")]
    end

    Browser["Navegador del Usuario"] -->|"HTTP"| FE
    FE -->|"Proxy /api/*"| BE
    BE -->|"Prisma Client"| DB
    DB --- VOL
    BE -->|"HTTP Local :11434"| Ollama["Servidor IA Local (Ollama: Llama 3.2 / Vision)"]
```

---

## 3. Flujo de Secuencia (Registro y Clasificación de Gasto con IA Local)

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend (React)
    participant BE as Backend (Express + Prisma)
    participant AI as Ollama (IA Local)
    participant DB as PostgreSQL

    U->>FE: Ingresa gasto o sube foto de ticket
    FE->>BE: POST /api/ai/classify (JWT Bearer)
    BE->>AI: POST /api/chat o /api/generate (modelo local Ollama)
    AI-->>BE: Categoría sugerida, comercio, fecha y monto
    BE-->>FE: Respuesta estructurada JSON
    U->>FE: Confirma y guarda el gasto
    FE->>BE: POST /api/expenses
    BE->>DB: INSERT Expense + verifica Budget mensual
    DB-->>BE: Registro confirmado
    BE-->>FE: 201 Created (gasto + alerta si supera umbral)
```

---

## 4. Modelo Entidad-Relación Base (`prisma/schema.prisma`)

```mermaid
erDiagram
    USER ||--o{ EXPENSE : registra
    USER ||--o{ BUDGET : define
    USER ||--o{ AI_RECOMMENDATION : recibe
    CATEGORY ||--o{ EXPENSE : clasifica
    CATEGORY ||--o{ BUDGET : agrupa

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        datetime createdAt
    }
    CATEGORY {
        string id PK
        string name UK
        string icon
        string color
    }
    EXPENSE {
        string id PK
        decimal amount
        string description
        string merchant
        datetime date
        boolean aiSuggested
        string userId FK
        string categoryId FK
    }
    BUDGET {
        string id PK
        decimal amount
        int month
        int year
        string userId FK
        string categoryId FK
    }
    AI_RECOMMENDATION {
        string id PK
        string type
        string response
        string userId FK
        datetime createdAt
    }
```
