'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookMarked, Gamepad2, Layers, LayoutDashboard, Library } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: '대시보드', icon: LayoutDashboard },
  { href: '/words', label: '내 단어장', icon: Library },
  { href: '/study', label: '암기하기', icon: Layers },
  { href: '/game', label: '게임', icon: Gamepad2 },
]

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:py-0">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BookMarked className="size-4" aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-bold tracking-tight">단어장</span>
        </Link>

        <nav aria-label="주요 메뉴" className="-mx-1 overflow-x-auto">
          <ul className="flex items-center gap-1 px-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <li key={href} className="flex-1 sm:flex-none">
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4',
                      active
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
