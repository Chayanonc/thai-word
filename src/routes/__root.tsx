import { Link, Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => (
    <main className="page narrow-page empty-state">
      <div className="empty-icon">🧭</div>
      <h1>ไม่พบหน้าที่ต้องการ</h1>
      <Link className="button button-primary" to="/">
        กลับหน้าหลัก
      </Link>
    </main>
  ),
})

function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const isGame = pathname === '/game'

  return (
    <div className={isGame ? 'app-shell game-shell' : 'app-shell'}>
      {!isGame && (
        <header className="site-header">
          <Link className="brand" to="/" aria-label="คำสนุก หน้าหลัก">
            <span className="brand-mark">ก</span>
            <span>
              <strong>คำสนุก</strong>
              <small>เกมสะกดคำด้วยมือ</small>
            </span>
          </Link>
          <nav aria-label="เมนูหลัก">
            <Link to="/" activeProps={{ className: 'active' }} activeOptions={{ exact: true }}>
              ตั้งค่ากิจกรรม
            </Link>
            <Link to="/words" activeProps={{ className: 'active' }}>
              คลังคำศัพท์
            </Link>
          </nav>
        </header>
      )}
      <Outlet />
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </div>
  )
}
