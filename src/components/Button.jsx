import React from 'react'

export default function Button({ className = '', variant = 'primary', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-lg shadow-violet-500/20 hover:brightness-110',
    secondary: 'bg-white/60 text-slate-800 hover:bg-white/80 border border-white/50 dark:bg-slate-900/50 dark:text-slate-100 dark:border-white/10',
    ghost: 'bg-transparent text-slate-700 hover:bg-white/50 dark:text-slate-200 dark:hover:bg-white/5',
    danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-500/15'
  }
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />
}
