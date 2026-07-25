import { Link, Outlet, createRootRoute, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { BookOpen, SlidersHorizontal } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { TooltipProvider } from '../components/ui/tooltip'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => (
    <main className="page narrow-page empty-state">
      <div className="empty-icon">🧭</div>
      <h1>ไม่พบหน้าที่ต้องการ</h1>
      <Button asChild className="mt-4">
        <Link to="/">กลับหน้าหลัก</Link>
      </Button>
    </main>
  ),
})

function RootLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const isGame = pathname === '/game'

  return (
    <TooltipProvider>
      <div className={isGame ? 'app-shell game-shell' : 'app-shell'}>
        {!isGame && (
          <header className="site-header">
            <Link className="brand" to="/" aria-label="คำสนุก หน้าหลัก">
              <span className="brand-mark">ก</span>
              <span>
                <strong>คำสนุก</strong>
                <small className="flex items-center gap-1">
                  เกมสะกดคำด้วยมือ <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-violet-200 text-violet-700 bg-violet-50">AI Vision</Badge>
                </small>
              </span>
            </Link>
            <nav aria-label="เมนูหลัก" className="flex items-center gap-2">
              <Button
                variant={pathname === '/' ? 'secondary' : 'ghost'}
                size="sm"
                asChild
                className={pathname === '/' ? 'bg-white shadow-sm text-violet-700 font-bold' : ''}
              >
                <Link to="/" activeOptions={{ exact: true }}>
                  <SlidersHorizontal className="size-3.5 mr-1" />
                  ตั้งค่ากิจกรรม
                </Link>
              </Button>

              <Button
                variant={pathname === '/words' ? 'secondary' : 'ghost'}
                size="sm"
                asChild
                className={pathname === '/words' ? 'bg-white shadow-sm text-violet-700 font-bold' : ''}
              >
                <Link to="/words">
                  <BookOpen className="size-3.5 mr-1" />
                  คลังคำศัพท์
                </Link>
              </Button>
            </nav>
          </header>
        )}
        <Outlet />
        {!isGame && (
          <footer className="site-footer">
            {/* Plain anchors: these are standalone static HTML pages, not
                TanStack Router routes, so <Link> would 404 them. */}
            <a href="/about">เกี่ยวกับคำสนุก</a>
            <a href="/help">วิธีเล่นและคำถาม</a>
            <a href="/articles">บทความ</a>
          </footer>
        )}
        {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
      </div>
    </TooltipProvider>
  )
}
