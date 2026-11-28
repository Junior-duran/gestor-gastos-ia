export default function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          Entorno Base v0.1.0 Operativo
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Gestor de Gastos con Inteligencia Artificial
        </h1>
        <p className="mt-2 text-slate-600">
          Infraestructura base lista con React, Vite, Express, Prisma, PostgreSQL y Docker.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-4">
            <h2 className="font-semibold text-slate-800">Rol 1 · Full Stack</h2>
            <p className="mt-1 text-sm text-slate-600">
              Autenticación JWT, CRUD de gastos, presupuestos y gráficos.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <h2 className="font-semibold text-slate-800">Rol 2 · IA y Datos</h2>
            <p className="mt-1 text-sm text-slate-600">
              Clasificación inteligente, lectura de tickets, resúmenes y alertas.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <h2 className="font-semibold text-slate-800">Rol 3 · DevOps</h2>
            <p className="mt-1 text-sm text-slate-600">
              Repositorio, Docker Compose, GitHub Actions y documentación técnica.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
