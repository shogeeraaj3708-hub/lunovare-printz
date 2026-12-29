import { ArrowUpRight } from 'lucide-react'
import type { MouseEventHandler, ReactNode } from 'react'

interface Props {
  href: string
  children: ReactNode
  variant?: 'solid' | 'outline' | 'dark'
  onClick?: MouseEventHandler
  className?: string
}

const styles = {
  solid: 'bg-accent text-ink hover:bg-white',
  outline: 'border border-white/35 text-white hover:border-white hover:bg-white hover:text-ink',
  dark: 'bg-ink text-white hover:bg-white hover:text-ink',
}

export function Button({ href, children, variant = 'solid', onClick, className = '' }: Props) {
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className={`group inline-flex min-h-12 items-center justify-center gap-2.5 px-6 py-3 text-[0.8rem] font-bold tracking-[0.06em] uppercase transition-colors duration-300 ${styles[variant]} ${className}`}
    >
      {children}
      {external && <ArrowUpRight aria-hidden size={17} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </a>
  )
}
