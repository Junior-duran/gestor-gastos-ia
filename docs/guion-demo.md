# Guion de la demostración: funciones de IA

Este guion muestra, paso a paso, las tres funciones de IA del gestor de gastos con la aplicación completa levantada en Docker y la IA ejecutándose en local con Ollama. No se usa ningún servicio externo.

| Función | Endpoint | Modelo |
|---|---|---|
| Clasificación automática de un gasto | `POST /api/ai/classify` | `llama3.2` |
| Lectura de un ticket por foto | `POST /api/ai/receipt` | `qwen2.5vl:3b` (visión) |
| Resumen mensual, alertas y recomendaciones | `GET /api/ai/summary` | `llama3.2` |

Todas las rutas `/api/ai/*` exigen la sesión del usuario (`Authorization: Bearer <token>`).

---

## 1. Requisitos

- Docker Desktop en marcha.
- Ollama instalado en el equipo anfitrión, con los modelos descargados:

  ```powershell
  ollama pull llama3.2
  ollama pull qwen2.5vl:3b
  ```

  El valor por defecto del modelo de visión es `llama3.2-vision` (unos 8 GB). La demostración se probó con `qwen2.5vl:3b`, más ligero y rápido; se elige con la variable `OLLAMA_VISION_MODEL`.

## 2. Preparación

Desde la raíz del repositorio:

```powershell
Copy-Item .env.example .env
```

En `.env`, cambiar `JWT_SECRET` por un valor propio y, si se usa el modelo ligero, `OLLAMA_VISION_MODEL=qwen2.5vl:3b`. Después:

```powershell
docker compose up --build -d
docker compose ps
```

Los tres contenedores (`gestor-gastos-db`, `gestor-gastos-backend` y `gestor-gastos-frontend`) deben aparecer como `healthy` o `running`. El frontend queda en `http://localhost:5173` y la API en `http://localhost:4000/api`.

## 3. Guion paso a paso

Los comandos se ejecutan en PowerShell, en la raíz del repositorio y en el mismo orden.

### Paso 1. Función de apoyo para llamar a la API

La función envía el cuerpo en UTF-8 para que las tildes lleguen bien desde Windows PowerShell.

```powershell
$api = "http://localhost:4000/api"
function Send-Api($Method, $Path, $Body) {
  $params = @{ Method = $Method; Uri = "$api$Path"; Headers = $headers }
  if ($Body) {
    $params.ContentType = "application/json; charset=utf-8"
    $params.Body = [Text.Encoding]::UTF8.GetBytes(($Body | ConvertTo-Json -Depth 5))
  }
  Invoke-RestMethod @params
}
```

### Paso 2. Registrar un usuario e iniciar sesión

```powershell
$headers = @{}
$correo = "demo$(Get-Random)@ejemplo.com"
$sesion = Send-Api Post "/auth/register" @{ name = "Usuario Demo"; email = $correo; password = "demo12345" }
$headers = @{ Authorization = "Bearer $($sesion.token)" }
```

Qué explicar: sin este token las rutas de IA responden `401` con `{ "error": { "message": "Debes iniciar sesión" } }`.

### Paso 3. Comprobar que la IA local está lista

```powershell
Send-Api Get "/ai/status" | ConvertTo-Json -Depth 5
```

Resultado esperado: `reachable: true`, `ready: true` y los dos modelos con `installed: true`.

### Paso 4. Clasificar un gasto por su descripción

```powershell
Send-Api Post "/ai/classify" @{ description = "Compra de gasolina en la bomba Shell"; amount = 1500 } | ConvertTo-Json
```

Resultado obtenido en la prueba:

```json
{ "category": "Transporte", "confidence": 1, "model": "llama3.2" }
```

Qué explicar: el modelo solo puede responder con una de las categorías del sistema; si la respuesta no coincide con ninguna, se asigna `Otros`.

### Paso 5. Leer un ticket a partir de su foto

El ticket de ejemplo está en [`docs/demo/ticket-ejemplo.jpg`](demo/ticket-ejemplo.jpg).

```powershell
$foto = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path "docs\demo\ticket-ejemplo.jpg")))
Send-Api Post "/ai/receipt" @{ image = "data:image/jpeg;base64,$foto" } | ConvertTo-Json
```

Resultado obtenido en la prueba:

```json
{
  "merchant": "SUPERMERCADO EL EJEMPLO",
  "date": "2026-11-28",
  "amount": 1486.8,
  "currency": "DOP",
  "category": "Alimentación",
  "model": "qwen2.5vl:3b"
}
```

Qué explicar: la imagen se valida antes de enviarla al modelo (JPG, PNG o WEBP, máximo 5 MB) y el servidor normaliza la fecha (`28/11/2026` → `2026-11-28`), el monto (`RD$ 1,486.80` → `1486.8`) y la moneda (`RD$` → `DOP`). Con estos datos el frontend rellena el formulario del gasto para que el usuario lo confirme.

### Paso 6. Registrar gastos y presupuestos del mes

```powershell
$categorias = (Send-Api Get "/categories").categories
$id = @{}; $categorias | ForEach-Object { $id[$_.name] = $_.id }
$hoy = Get-Date
$mes = $hoy.Month; $anio = $hoy.Year
$fecha = { param($d) (Get-Date -Year $anio -Month $mes -Day $d).ToString("yyyy-MM-dd") }
@(
  @("Supermercado semanal", 4200.50, "Alimentación", 1),
  @("Restaurante con amigos", 3050, "Alimentación", 3),
  @("Gasolina", 1700, "Transporte", 2),
  @("Factura de luz", 3200, "Servicios", 4)
) | ForEach-Object {
  Send-Api Post "/expenses" @{ description = $_[0]; amount = $_[1]; categoryId = $id[$_[2]]; date = (& $fecha $_[3]) } | Out-Null
}
@(@("Alimentación", 6000), @("Transporte", 2000), @("Servicios", 3500)) | ForEach-Object {
  Send-Api Post "/budgets" @{ categoryId = $id[$_[0]]; amount = $_[1]; month = $mes; year = $anio } | Out-Null
}
```

### Paso 7. Resumen mensual, alertas y recomendaciones

```powershell
$resumen = Send-Api Get "/ai/summary?month=$mes&year=$anio"
$resumen.summary
$resumen.alerts | ForEach-Object { $_.message }
$resumen.recommendations
```

Resultado obtenido en la prueba (diciembre de 2026):

```text
En diciembre de 2026 gastaste RD$ 12,150.50 en 4 gasto(s). Superaste el presupuesto de Alimentación (120.8 % usado).
Superaste el presupuesto de Alimentación: RD$ 7,250.50 de RD$ 6,000.00 (120.8 %).
Llevas el 91.4 % del presupuesto de Servicios: RD$ 3,200.00 de RD$ 3,500.00.
Llevas el 85 % del presupuesto de Transporte: RD$ 1,700.00 de RD$ 2,000.00.
Para la alimentación, considera planificar comidas con ingredientes frescos y evitar compras impulsivas para reducir gastos innecesarios.
Para los servicios, revisa las opciones de proveedores y busca ofertas o planes que te ahorren dinero mensualmente.
Para el transporte, evalúa la posibilidad de compartir viajes o utilizar métodos de transporte más económicos como bicicleta o caminata.
```

Qué explicar:

- Las cifras, el resumen y las alertas (desde el 80 % y el 100 % del presupuesto) se calculan en el servidor, por lo que siempre son exactos.
- El modelo redacta una recomendación de ahorro por categoría, empezando por la que más presupuesto ha consumido. Si una recomendación trae montos que no están en los datos, se descarta.
- El resultado se guarda en la tabla `AiRecommendation` (tipos `monthly_summary` y `alert`). Se puede comprobar con:

  ```powershell
  docker exec gestor-gastos-db psql -U gastos_user -d gestor_gastos_db -c 'SELECT type, prompt, "createdAt" FROM "AiRecommendation";'
  ```

- Si el mes trae datos del mes anterior, el resumen añade la comparación (por ejemplo, «un 124 % más que el mes anterior»).

## 4. Tiempos de respuesta observados

Prueba en el equipo de desarrollo con Ollama local:

| Función | Tiempo |
|---|---|
| Clasificación | 1 a 8 s (la primera llamada carga el modelo) |
| Lectura de ticket | unos 15 s (incluye cargar el modelo de visión) |
| Resumen mensual | 2 a 10 s (más si antes se usó el modelo de visión) |

Si Ollama tarda más de 90 s, la API responde `504` con el mensaje «La IA tardó demasiado en responder». En el resumen mensual se devuelven igual el resumen, las cifras y las alertas, con las recomendaciones vacías.

## 5. Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| `401 Debes iniciar sesión` | Falta el header `Authorization`. Repetir el paso 2. |
| `/ai/status` con `ready: false` | Falta algún modelo. Ejecutar el `ollama pull` que corresponda o revisar `OLLAMA_MODEL` y `OLLAMA_VISION_MODEL` en `.env`. |
| `503 El modelo ... no está instalado en Ollama` | El mensaje indica el comando exacto: `ollama pull <modelo>`. |
| `503 No se pudo conectar con Ollama` | Ollama no está en marcha en el anfitrión o el contenedor no llega a `host.docker.internal:11434`. Abrir Ollama y repetir. |
| `504 La IA tardó demasiado en responder` | Primera carga de un modelo grande en un equipo lento. Esperar unos segundos y repetir. |

## 6. Cierre

```powershell
docker compose down
```

Para borrar también los datos de la base de datos de la demostración: `docker compose down -v`.
