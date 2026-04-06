# Panel de Facturación DESOL

Panel web para centralizar y exportar los tickets cerrados del mes anterior, facilitando el proceso de facturación mensual del equipo DESOL.

## ¿Para qué sirve?

Los primeros 2 días hábiles de cada mes, el responsable del equipo debe enviar a administración todos los tickets cerrados del mes anterior. Este panel:

- Muestra automáticamente el mes anterior al abrir
- Organiza los tickets por colaborador con métricas de horas
- Permite navegar entre meses para consultar períodos anteriores
- Exporta todo a Excel con un solo click, listo para enviar a administración

## Prerequisitos

- Node.js 18 o superior
- Acceso a la instancia Redmine de DESOL (`https://redmine.desol.cloud:8443`)
- API Key de Redmine con permisos de lectura sobre el proyecto

## Configuración

1. Clonar el repositorio e instalar dependencias:

```bash
npm install
```

2. Copiar `.env.example` a `.env.local` y completar las variables:

```bash
cp .env.example .env.local
```

```env
REDMINE_BASE_URL=https://redmine.desol.cloud:8443
REDMINE_API_KEY=tu_api_key_aqui
REDMINE_QUERY_ID=29
NEXT_PUBLIC_REDMINE_BASE_URL=https://redmine.desol.cloud:8443
```

**¿Dónde conseguir la API Key?**
En Redmine: *Mi cuenta* → sección *Clave de acceso API* (esquina inferior derecha).

## Correr en desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000). Redirige automáticamente a `/facturacion`.

## Uso del panel (flujo mensual)

1. Abrir el panel los primeros días del mes → carga automáticamente el mes anterior
2. Revisar las **4 tarjetas KPI** superiores: total tickets, facturables, horas estimadas vs. consumidas
3. Si aparece un **banner amarillo**: hay tickets sin fecha de fin que no están incluidos en el período — revisarlos en Redmine
4. Expandir cada **card de colaborador** para ver su lista de tickets
   - Chip **verde**: todos los tickets tienen fecha de fin cargada
   - Chip **rojo**: algún ticket del colaborador no tiene fecha de fin
5. Verificar que los tickets estén correctos
6. Click **"Exportar Excel"** → descarga `facturacion-DESOL-YYYY-MM.xlsx`
7. Enviar el Excel a administración

### Navegar entre meses

Usar las flechas ← → en el selector de mes del header para ir a meses anteriores o posteriores.

## Verificar que query_id=29 funciona

Hacer una petición directa a Redmine:

```bash
curl -H "X-Redmine-API-Key: TU_API_KEY" \
  "https://redmine.desol.cloud:8443/issues.json?query_id=29&status_id=*&limit=5" \
  -k | jq '.total_count'
```

Debe devolver un número mayor a 0. Si devuelve 0 o error, verificar:
- Que la API Key tenga permisos sobre el proyecto
- Que la consulta ID=29 exista y esté configurada como pública o pertenezca al usuario de la API Key

## Estructura del proyecto

```
├── app/
│   ├── facturacion/page.tsx     # Página principal
│   └── api/tickets/route.ts     # API: filtra tickets por mes
├── components/facturacion/
│   ├── MonthSelector.tsx        # Navegador de meses
│   ├── ResumenGeneral.tsx       # 4 KPI cards
│   ├── ColaboradorCard.tsx      # Card expandible por colaborador
│   ├── TicketsTable.tsx         # Tabla de tickets
│   └── ExportButton.tsx         # Exportación a Excel
├── lib/
│   ├── redmine.ts               # Cliente Redmine (server-side)
│   ├── excel.ts                 # Generación de Excel (SheetJS)
│   └── types.ts                 # Interfaces TypeScript
└── hooks/
    └── useTickets.ts            # React Query hook
```

## Build para producción

```bash
npm run build
npm start
```
