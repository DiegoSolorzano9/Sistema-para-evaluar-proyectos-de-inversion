# Evalúa · Evaluación económica de proyectos de inversión

Aplicación web para evaluar **cualquier proyecto de inversión**: se cargan los datos (ingresos, costos,
inversión, localización y financiamiento) y se obtienen al instante VPN, TIR, periodo de recuperación,
relación B/C, flujo del inversionista con crédito (método francés o alemán), caja mensual y sensibilidad.

Nació del proyecto final de Ingeniería Económica (IND-210, USFX). La plantilla **EduGest** reproduce
exactamente el modelo `EduGest_AnalisisEconomico.xlsx` (verificado con pruebas automáticas).

- **Backend:** Node.js + Express. Motor financiero puro, API REST, validación con Zod, persistencia en JSON.
- **Frontend:** Vue 3 + Vite + Pinia + Vue Router + Chart.js.

## Puesta en marcha

Requisitos: Node.js 20 o superior.

```powershell
npm run install:all
npm run dev
```

- Aplicación: http://localhost:5173
- API: http://localhost:4000/api

```powershell
npm test
```

## Despliegue

Un solo servicio Node entrega la API y la aplicación compilada:

```powershell
npm run build:prod
```

```powershell
npm start
```

`render.yaml` configura el plan gratuito de Render. Como en ese plan el disco es temporal, los proyectos
se guardan en PostgreSQL (por ejemplo, el plan gratuito de Neon):

- Si existe la variable de entorno `DATABASE_URL`, se usa PostgreSQL; las tablas se crean solas.
- Si no existe (desarrollo local), se usa `backend/storage/projects.json`.

La cadena de conexión es secreta: se configura en el panel de Render y no se guarda en el repositorio.

## Cómo se usa

1. **Mis proyectos**: galería con los proyectos guardados. La primera vez se carga el caso
   EduGest; desde ahí se pueden crear más proyectos.
2. **Nuevo proyecto**: asistente de 7 pasos (plantilla → proyecto → ingresos → costos → inversión →
   localización → financiamiento) con vista previa en vivo de los indicadores.
3. Dentro de un proyecto:
   - **Resumen**: dictamen, VPN, medidor TIR vs. TMAR, anillo de recuperación, cascada del VPN.
   - **Datos del proyecto**: todo editable; se recalcula y se guarda automáticamente.
   - **Ingeniería (Fase II)**, **Flujo de caja libre (Fase III)**, **Apalancamiento (Fase IV)**,
     **Caja mensual** y **Sensibilidad** (simulador con deslizadores, tornado y puntos de quiebre).
4. **Fórmulas y calculadora**: factores F/P, P/F, P/A, A/P, A/F, F/A y biblioteca de fórmulas.

### Modelo de datos genérico

| Sección | Qué se define |
| --- | --- |
| Proyecto | Nombre, sector, moneda, tipo de cambio, horizonte (1–15 años), justificación, supuestos, fuentes y registro de cambios |
| Mercado | Clientes al cierre de cada año y mercado atendible; opcionalmente la demanda se deriva de ellos |
| Ingresos | Líneas de producto/servicio: precio, crecimiento de precio, cantidad por año; IVA; curva mensual del Año 1 |
| Costos | Inflación, beneficios sociales, personal y costos con modo *mensual*, *por año* o *% de ventas*, fijos o variables |
| Infraestructura | Opcional: costo escalable por tramos de clientes o correos, con tipo de cambio y costo por transacción |
| Inversión | Activos con vida útil (depreciación lineal), contingencia y meses de capital de trabajo |
| Localización | Matriz opcional de alternativas (puntaje ponderado); puede fijar el alquiler |
| Financiamiento | TMAR, impuestos (IT, IUE con arrastre de pérdidas), % financiado, tasa, plazo, método |

## Estructura

```
backend/src/
  data/templates/      Plantillas (EduGest, en blanco)
  domain/              Lógica pura sin Express
    math/              VNA, TIR, PAGO, PRC, factores de equivalencia
    model/             Ingresos, costos, inversión, depreciación, localización
    evaluation/        Flujos, amortización, caja mensual, sensibilidad, resumen
    engine.js          Orquestador del modelo
  services/            Casos de uso (proyectos, cálculo)
  repositories/        Repositorio JSON genérico (intercambiable por una BD)
  controllers/ routes/ middlewares/ validators/

frontend/src/
  stores/              projects, workspace (proyecto abierto + autoguardado), ui, toast
  components/
    editor/            Formularios de datos, editor de listas y curva mensual arrastrable
    results/           Paneles de la Fase II
    ui/                KPI animados, medidor, anillo, sparklines, tablas, pestañas
    feedback/          Toasts, diálogo de confirmación, confeti, carga
    charts/            AppChart (envoltorio de Chart.js)
  views/               Galería, asistente, fórmulas y vistas de proyecto
  styles/              Tokens (paleta Zafiro y Ámbar, claro/oscuro) y animaciones
```

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET/POST | `/api/projects` | Listar (con indicadores) / crear desde plantilla o datos |
| GET/PUT/DELETE | `/api/projects/:id` | Consultar / guardar / eliminar |
| POST | `/api/projects/:id/duplicate` | Duplicar |
| GET | `/api/templates`, `/api/templates/:id` | Plantillas disponibles |
| POST | `/api/model/calculate` | `{ inputs }` → modelo completo |
| POST | `/api/model/simulate` | `{ inputs, factores }` → indicadores rápidos |
| GET | `/api/reference/formulas` | Biblioteca de fórmulas |
| POST | `/api/reference/equivalence` | Factores de equivalencia |
