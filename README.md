# Mis Finanzas · Dashboard de finanzas personales

[![CI y deploy](https://github.com/tittojoa21/finanzas-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/tittojoa21/finanzas-dashboard/actions/workflows/ci.yml)

Aplicación web para registrar ingresos y gastos, ver en qué se va la plata y controlar presupuestos mensuales. Hecha con **React 19 + TypeScript**, gráficos con **Recharts**, estilos con **Tailwind CSS** y tests con **Vitest + Testing Library**.

🔗 **Demo:** https://tittojoa21.github.io/finanzas-dashboard/ (arranca con datos de ejemplo)

![Resumen del mes](docs/resumen.jpg)

## Funcionalidades

- **Resumen mensual**: ingresos, gastos, balance y tasa de ahorro, con la variación respecto del mes anterior.
- **Gráfico de ingresos vs. gastos** de los últimos 6 meses, con tooltip, vista de tabla accesible y clic para navegar a un mes.
- **Gastos por categoría** ordenados de mayor a menor.
- **Presupuestos** por categoría con estados *en rango / cerca del límite / excedido* (color + ícono + texto, nunca solo color).
- **Movimientos**: alta, edición y baja con validación; filtros por mes, tipo, categoría y búsqueda sin importar acentos; orden por fecha o monto.
- **Importar y exportar CSV** con reporte de filas inválidas.
- **Modo claro y oscuro**, diseño responsive y navegación por teclado.
- Los datos se guardan en el navegador (`localStorage`); no hace falta cuenta.

![Presupuestos en modo oscuro](docs/presupuestos-oscuro.jpg)

## Decisiones técnicas

- **Lógica separada de la UI**: los cálculos (resúmenes, presupuestos, filtros, CSV) son funciones puras en `src/domain`, testeadas sin renderizar nada.
- **Estado con `useReducer` + Context**: un reducer puro y testeado; el provider persiste en `localStorage` y expone acciones con nombre.
- **Paleta apta para daltonismo**: los colores de las series y los estados se validaron para que se distingan con los tipos de daltonismo más comunes, con tonos específicos para el modo oscuro.
- **Carga diferida**: la página de resumen (que incluye la librería de gráficos) se carga con `React.lazy`, así el resto de la app abre más rápido.
- **Accesibilidad**: `<dialog>` nativo para el formulario, `aria-sort` en la tabla, barras de progreso con `role="progressbar"`, foco visible y etiquetas en todos los campos.

## Estructura

```
src/
  domain/      tipos, cálculos, CSV, validación y datos de ejemplo (+ tests)
  state/       reducer, provider, persistencia y tema (+ tests)
  components/  gráficos, tabla, formulario, modal, tarjetas
  pages/       Resumen, Movimientos, Presupuestos
```

## Cómo correrlo

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 19 tests
npm run build
```

Cada push a `main` corre lint, tests y build en GitHub Actions y publica la demo en GitHub Pages.

## Tecnologías

React 19 · TypeScript · Vite · React Router · Recharts · Tailwind CSS 4 · Vitest · Testing Library · Oxlint · GitHub Actions · GitHub Pages

---

Joaquín Rodríguez Gala · [LinkedIn](https://www.linkedin.com/in/joaqu%C3%ADn-rodr%C3%ADguez-gala-2022a0279/)
