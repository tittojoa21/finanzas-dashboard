import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { BudgetsPage } from './pages/BudgetsPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { FinanceProvider } from './state/FinanceProvider'

// El resumen (con la librería de gráficos) se carga aparte para que la primera carga sea más liviana.
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))

// HashRouter: GitHub Pages sirve archivos estáticos y no reescribe rutas al index.html.
export default function App() {
  return (
    <FinanceProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route
              index
              element={
                <Suspense fallback={<p className="text-sm text-ink-2">Cargando…</p>}>
                  <DashboardPage />
                </Suspense>
              }
            />
            <Route path="movimientos" element={<TransactionsPage />} />
            <Route path="presupuestos" element={<BudgetsPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </FinanceProvider>
  )
}
