import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-semibold outline-none transition-[transform,box-shadow,background-color] duration-200 focus-visible:ring-4 focus-visible:ring-violet-400/25 disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        default:
          'border border-white/25 bg-gradient-to-br from-violet-500/95 to-indigo-700/95 text-white shadow-[0_12px_30px_rgba(80,70,200,0.28)] backdrop-blur-xl hover:-translate-y-0.5 hover:from-violet-500 hover:to-indigo-700 hover:shadow-[0_16px_34px_rgba(80,70,200,0.34)] active:translate-y-0',
        glass:
          'border border-white/70 bg-white/55 text-slate-800 shadow-[0_8px_24px_rgba(42,47,73,0.09)] backdrop-blur-xl hover:-translate-y-0.5 hover:bg-white/75',
        ghost: 'text-slate-600 hover:bg-white/55 hover:text-violet-700',
        outline:
          'border border-slate-200 bg-white text-slate-800 hover:bg-slate-100 hover:text-slate-900',
        secondary:
          'bg-slate-100 text-slate-900 hover:bg-slate-200/80',
        destructive:
          'bg-rose-600 text-white hover:bg-rose-700',
        link: 'text-violet-600 underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 rounded-xl px-5 text-sm',
        sm: 'h-9 rounded-lg px-3 text-sm',
        lg: 'h-14 rounded-2xl px-8 text-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button'

  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button, buttonVariants }
