# Matriz de Trazabilidad: Commits, FRC y Pull Requests

Relaciona cada commit con su solicitud de cambio. «Commit anterior» es el identificador previo a `FRC-011`, que añadió el código a 61 títulos.

`FRC-000` es un registro retroactivo: esos commits son anteriores al proceso de control de cambios. La asignación de los demás se hizo a partir de los registros de `docs/cambios/` y del Pull Request de cada commit.

La etiqueta `v0.3.0` menciona `FRC-005` en su mensaje, pero el módulo Full Stack (PR #7) corresponde a `FRC-008`.

| Commit | Commit anterior | Fecha | Autor | FRC | PR | Código añadido | Título |
|---|---|---|---|---|---|---|---|
| `669487a` | `9fdc4e8` | 2026-11-27 | Junior-duran | FRC-000 | — | Sí | chore(repo): inicializar repositorio con .gitignore, .env.example y CHANGELOG |
| `ea7939f` | `4043ff5` | 2026-11-27 | Junior-duran | FRC-000 | — | Sí | feat(scaffold): agregar estructura base de backend Express/Prisma y frontend React/Vite |
| `2a89d79` | `b35724e` | 2026-11-27 | Junior-duran | FRC-000 | — | Sí | chore(docker): configurar Dockerfiles multi-stage y orquestación en docker-compose |
| `ca017c2` | `8e6a559` | 2026-11-27 | Junior-duran | FRC-000 | — | Sí | ci(actions): montar pipeline CI/CD en GitHub Actions y plantillas del repositorio |
| `623cb4b` | `9d605fc` | 2026-11-27 | Junior-duran | FRC-000 | — | Sí | docs(architecture): redactar README principal y documentación técnica en docs/ |
| `8445c92` | `5f86c3c` | 2026-11-27 | Junior-duran | FRC-000 | — | Sí | chore(release): integrar configuración inicial DevOps en main (v0.1.0) |
| `9387abe` | `8a81d3c` | 2026-11-28 | Junior-duran | FRC-000 | — | Sí | docs(collab): asignar ramas dedicadas para Alejandro y John |
| `06ec743` | `2b5f45c` | 2026-11-28 | Junior-duran | FRC-000 | — | Sí | chore(branches): actualizar guía con ramas de colaboradores |
| `c086b5c` | `853b0ea` | 2026-11-28 | Junior-duran | FRC-001 | — | Sí | docs(ai): reemplazar Gemini por Ollama local en documentación, Docker y variables |
| `471466f` | `99878f4` | 2026-11-28 | Junior-duran | FRC-001 | — | Sí | chore(ai): actualizar configuración y documentación a IA local con Ollama |
| `fca7514` | `df36073` | 2026-11-28 | Junior-duran | FRC-001 | — | No | docs(scm): incorporar plantilla formal de FRC, registro FRC-001 y CHANGELOG v0.1.1 |
| `14a0516` | `f1ccdbc` | 2026-11-28 | Junior-duran | FRC-001 | — | No | chore(release): establecer línea base v0.1.1 con proceso FRC y FRC-001 |
| `b8f742c` | `3601748` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | feat(backend): implementar registro, inicio de sesión y sesión actual con JWT |
| `54a8cdd` | `9e21111` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | test(backend): cubrir registro, inicio de sesión y middleware de autenticación |
| `872a0d7` | `bc39a91` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | refactor(backend): extraer utilidades de validación compartidas |
| `3b172be` | `4acdbd0` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | feat(backend): implementar CRUD de gastos con filtros y categorías base |
| `02c4508` | `27ec1c0` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | test(backend): cubrir gastos, categorías y compartir base de datos en memoria |
| `dba5b93` | `5a7ccd2` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | refactor(backend): compartir validación de montos y verificación de categorías |
| `7a3aa59` | `10082a6` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | feat(backend): implementar CRUD de presupuestos mensuales por categoría |
| `9ef631e` | `8574bed` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | test(backend): cubrir presupuestos y restricción única por categoría y mes |
| `6c456a2` | `b25fa7f` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | feat(backend): agregar reportes mensuales, por categoría y estado de presupuestos |
| `bb876c6` | `cb75112` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | test(backend): cubrir reportes de gastos y presupuestos |
| `734e1d6` | `3d0da73` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | feat(frontend): agregar sesión con JWT, rutas protegidas y pantallas de acceso |
| `cf99c90` | `d38323c` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | feat(frontend): agregar resumen con gráficos y gestión de gastos y presupuestos |
| `22573d5` | `ad12895` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | test(frontend): cubrir inicio de sesión, rutas protegidas, formularios y resumen |
| `4735ff4` | `3aaaf4a` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | style(frontend): pulir el diseño del resumen, tablas y pantallas de acceso |
| `8d629dc` | `69ea9ef` | 2026-12-04 | Alejandro Capellan | FRC-008 | #7 / #14 | Sí | style(frontend): adoptar estilo Neo-Dark en toda la interfaz |
| `c66a0fd` | `7c35d92` | 2026-12-03 | John Alexander Cedano Reyes | FRC-002 | #2 | Sí | feat(ai): agregar configuración y cliente local de Ollama |
| `538bc13` | `b62d86f` | 2026-12-03 | John Alexander Cedano Reyes | FRC-002 | #2 | Sí | feat(ai): exponer GET /api/ai/status con disponibilidad de modelos locales |
| `ab2ed8a` | `b744b48` | 2026-12-03 | John Alexander Cedano Reyes | FRC-002 | #2 | Sí | test(ai): cubrir configuración, servicio y endpoint de estado de IA |
| `87622d7` | `82aa1df` | 2026-12-03 | John Alexander Cedano Reyes | FRC-003 | #4 | Sí | feat(ai): definir categorías base y prompt de clasificación de gastos |
| `44c250f` | `4bb2140` | 2026-12-03 | John Alexander Cedano Reyes | FRC-003 | #4 | Sí | feat(ai): exponer POST /api/ai/classify con validación de entrada |
| `a11515b` | `651c323` | 2026-12-03 | John Alexander Cedano Reyes | FRC-003 | #4 | Sí | test(ai): cubrir clasificación de gastos y endpoint classify |
| `965c8ea` | `0197f20` | 2026-12-04 | John Alexander Cedano Reyes | FRC-004 | #6 | Sí | feat(ai): validar imagen del ticket y normalizar datos extraídos |
| `e5ceed8` | `673d1ab` | 2026-12-04 | John Alexander Cedano Reyes | FRC-004 | #6 | Sí | feat(ai): exponer POST /api/ai/receipt con modelo de visión local |
| `5ef738f` | `bd2a06e` | 2026-12-04 | John Alexander Cedano Reyes | FRC-004 | #6 | Sí | test(ai): cubrir lectura de tickets por foto |
| `faf9ef1` | `ad8af36` | 2026-12-05 | Junior-duran | FRC-008 | #7 / #14 | Sí | chore(merge): unificar rutas Full Stack con módulo de IA local en app.js |
| `9f1744b` | `3792f20` | 2026-12-05 | Alejandro Capellan | FRC-010 | #15 | Sí | chore: agregar script para iniciar el proyecto en Windows |
| `3c9fe93` | `91508fd` | 2026-12-05 | Junior-duran | FRC-002 | #2 | Sí | Merge pull request #2 from Junior-duran/feature/ai-ollama-service |
| `3201091` | `b8fe166` | 2026-12-05 | Junior-duran | FRC-003 | #4 | Sí | Merge pull request #4 from Junior-duran/feature/ai-expense-classification |
| `d14ec68` | `059337f` | 2026-12-05 | Junior-duran | FRC-004 | #6 | Sí | Merge pull request #6 from Junior-duran/feature/ai-receipt-reading |
| `0b017b3` | `6172d2d` | 2026-12-05 | John Alexander Cedano Reyes | FRC-005 | #9 | Sí | feat(ai): calcular gasto mensual por categoría y alertas de presupuesto |
| `3eb3823` | `a841b9a` | 2026-12-05 | John Alexander Cedano Reyes | FRC-005 | #9 | Sí | feat(ai): generar resumen mensual con recomendaciones y guardarlo en AiRecommendation |
| `5b6c96d` | `22694c6` | 2026-12-05 | John Alexander Cedano Reyes | FRC-005 | #9 | Sí | feat(ai): exponer GET /api/ai/summary |
| `1bb3647` | `f9036d4` | 2026-12-05 | John Alexander Cedano Reyes | FRC-005 | #9 | Sí | test(ai): cubrir resumen mensual y alertas |
| `2dd4319` | `341a775` | 2026-12-05 | Junior-duran | FRC-008 | #7 / #14 | Sí | Merge pull request #7 from Junior-duran/feature/alejandro-fullstack |
| `6af73d4` | `86ad382` | 2026-12-05 | John Alexander Cedano Reyes | FRC-006 | #11 | Sí | chore: integrar main en la rama de IA |
| `c868d0b` | `f9668c4` | 2026-12-05 | John Alexander Cedano Reyes | FRC-006 | #11 | Sí | feat(ai): limitar el tiempo de espera de las peticiones a Ollama |
| `b00e1af` | `25c5a7d` | 2026-12-05 | John Alexander Cedano Reyes | FRC-006 | #11 | Sí | feat(ai): mensajes claros cuando la IA tarda o falta el modelo |
| `3ab0a2e` | `a2183b3` | 2026-12-05 | John Alexander Cedano Reyes | FRC-006 | #11 | Sí | feat(ai): proteger /api/ai con JWT y unificar el formato de errores |
| `17da7c2` | `01a765e` | 2026-12-05 | John Alexander Cedano Reyes | FRC-006 | #11 | Sí | test(ai): cubrir autenticación, tiempo de espera y validación de entradas |
| `31abd84` | `b3e8239` | 2026-12-05 | Junior-duran | FRC-005 | #9 | Sí | Merge pull request #9 from Junior-duran/feature/ai-monthly-summary |
| `2ae8b72` | `3a13d5c` | 2026-12-05 | Junior-duran | FRC-006 | #11 | Sí | chore(merge): sincronizar con main tras fusión de PR #9 |
| `c08bff5` | `63fd856` | 2026-12-05 | Junior-duran | FRC-006 | #11 | Sí | Merge pull request #11 from Junior-duran/feature/ai-auth-hardening |
| `6e6abcc` | `aabe021` | 2026-12-05 | John Alexander Cedano Reyes | FRC-007 | #13 | Sí | fix(ai): calcular el resumen mensual en el servidor y dejar a la IA las recomendaciones |
| `a0a51e4` | `d2bdc90` | 2026-12-05 | John Alexander Cedano Reyes | FRC-007 | #13 | Sí | test(ai): cubrir el resumen calculado y el filtro de recomendaciones |
| `25f64c6` | `a204ccc` | 2026-12-05 | John Alexander Cedano Reyes | FRC-007 | #13 | Sí | docs: guion de la demostración de las funciones de IA |
| `27a4555` | `85311e7` | 2026-12-05 | Junior-duran | FRC-007 | #13 | Sí | chore(merge): sincronizar con rama ai-auth-hardening actualizada |
| `22c8291` | `0985cb8` | 2026-12-05 | Junior-duran | FRC-007 | #13 | Sí | Merge pull request #13 from Junior-duran/docs/ai-demo-guide |
| `9128fe3` | `08c0063` | 2026-12-05 | Junior-duran | FRC-002..005 | #14 | No | chore(devops): endurecer contenedores, actualizar documentación y cerrar FRC-002..005 para v1.0.0 |
| `fdef4ca` | `4ee81d9` | 2026-12-05 | Junior-duran | FRC-008 | #7 / #14 | Sí | Merge remote-tracking branch 'origin/docs/ai-demo-guide' into chore/devops-setup |
| `ba597ac` | `26912dc` | 2026-12-05 | Junior-duran | FRC-005..008 | #14 | No | docs(scm): registrar cierre de FRC-005..008 e integrar guion de demostración en v1.0.0 |
| `6691644` | `ba86c7a` | 2026-12-05 | Junior-duran | FRC-008 | #7 / #14 | Sí | chore(merge): sincronizar entrega DevOps v1.0.0 con ramas actualizadas |
| `191cfea` | `721e3fb` | 2026-12-05 | Junior-duran | FRC-008 | #7 / #14 | Sí | Merge pull request #14 from Junior-duran/chore/devops-setup |
| `4bd8ea4` | `bed0558` | 2026-12-05 | Junior-duran | FRC-010 | #15 | Sí | chore(sync): sincronizar feature/alejandro-fullstack con main v1.0.0 |
| `aad34d2` | `0b1b7ac` | 2026-12-11 | Junior-duran | FRC-009 | Por abrir | No | fix(frontend): conectar la interfaz con la API de IA |
| `8796c2d` | `162ead6` | 2026-12-11 | Junior-duran | FRC-009 | Por abrir | No | test(frontend): cubrir la conexión con la API de IA |
| `38f357f` | `605a7e0` | 2026-12-11 | Junior-duran | FRC-009 | Por abrir | No | docs(scm): registrar FRC-009 de conexión frontend e IA |
