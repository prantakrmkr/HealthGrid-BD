import { clsx } from 'clsx';
import { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function Button({ variant = 'primary', className, ...rest }: ButtonProps) {
  const base = 'rounded-md px-4 py-2 text-sm font-medium transition-colors';
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-500',
    secondary: 'border border-gray-300 text-gray-900 hover:bg-gray-100',
    ghost: 'text-gray-700 hover:bg-gray-100',
  } as const;
  return <button className={clsx(base, variants[variant], className)} {...rest} />;
}
