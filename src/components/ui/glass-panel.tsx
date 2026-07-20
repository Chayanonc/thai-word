import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

function GlassPanel({ className, children, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn(
        'liquid-glass-panel relative isolate overflow-hidden rounded-[28px] border border-white/70 bg-white/60 shadow-[0_24px_70px_rgba(42,47,73,0.13)] backdrop-blur-2xl backdrop-saturate-150',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-300/20 blur-3xl"
      />
      <div className="relative z-10">{children}</div>
    </section>
  )
}

export { GlassPanel }
