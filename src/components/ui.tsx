import type { ButtonHTMLAttributes, ReactNode } from 'react'

// Shared, calm UI primitives so every screen feels of a piece.

type Variant = 'primary' | 'ghost' | 'soft'

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'primary', className = '', ...rest }: BtnProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition ' +
    'active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none tap-highlight-none select-none'
  const styles: Record<Variant, string> = {
    primary:
      'px-6 py-3 text-white bg-gradient-to-b from-clay to-[#C97A57] shadow-card hover:brightness-[1.04]',
    soft: 'px-5 py-2.5 text-ink bg-white/80 shadow-soft hover:bg-white',
    ghost: 'px-4 py-2 text-ink-soft hover:text-ink hover:bg-black/5',
  }
  return <button className={`${base} ${styles[variant]} ${className}`} {...rest} />
}

export function IconButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={
        'inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/70 text-ink ' +
        'shadow-soft transition hover:bg-white active:scale-95 tap-highlight-none ' +
        className
      }
      {...rest}
    />
  )
}

/** The app's centred phone-width column with a gentle entrance. */
export function Screen({
  children,
  className = '',
  scroll = true,
}: {
  children: ReactNode
  className?: string
  scroll?: boolean
}) {
  return (
    <div
      className={
        `animate-fade-up flex w-full max-w-[460px] flex-col ${scroll ? 'overflow-y-auto no-scrollbar' : 'overflow-hidden'} ` +
        className
      }
      style={{ height: '100dvh' }}
    >
      {children}
    </div>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[1.75rem] bg-white/75 p-5 shadow-card backdrop-blur-sm ${className}`}>
      {children}
    </div>
  )
}
