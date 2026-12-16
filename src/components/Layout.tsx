import { NavLink, Outlet } from 'react-router'
import { useTheme } from '../state/useTheme'
import { IconChart, IconList, IconMoon, IconSun, IconTarget } from './Icons'

const links = [
  { to: '/', label: 'Resumen', icon: IconChart },
  { to: '/movimientos', label: 'Movimientos', icon: IconList },
  { to: '/presupuestos', label: 'Presupuestos', icon: IconTarget },
]

export function Layout() {
  const { theme, toggle } = useTheme()

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-6">
          <span className="flex items-center gap-2 font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-accent text-white">$</span>
            <span className="hidden sm:inline">Mis Finanzas</span>
          </span>
          <nav className="flex flex-1 gap-1" aria-label="Secciones">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-surface-2 text-ink' : 'text-ink-2 hover:text-ink'
                  }`
                }
              >
                <Icon />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
          </nav>
          <button
            className="btn-ghost"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Usar modo claro' : 'Usar modo oscuro'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-ink-2">
        Los datos se guardan solo en este navegador (localStorage). Proyecto de portfolio de Joaquín Rodríguez Gala.
      </footer>
    </div>
  )
}
