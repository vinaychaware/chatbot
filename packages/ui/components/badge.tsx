import React from 'react'
import { cn } from '../lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  ...props
}) => {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2',
        {
          'bg-slate-900 text-slate-50 hover:bg-slate-900/80': variant === 'default',
          'bg-slate-100 text-slate-900 hover:bg-slate-100/80': variant === 'secondary',
          'bg-red-500 text-slate-50 hover:bg-red-500/80': variant === 'destructive',
          'border border-slate-200 text-slate-900': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  )
}