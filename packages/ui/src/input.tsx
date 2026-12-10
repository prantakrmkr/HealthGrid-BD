import { clsx } from 'clsx';
import { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, id, ...rest }: InputProps) {
  return (
    <label className="block" htmlFor={id}>
      {label ? <span className="text-sm text-gray-700">{label}</span> : null}
      <input
        id={id}
        className={clsx('mt-1 w-full rounded-md border border-gray-300 px-3 py-2', className)}
        {...rest}
      />
    </label>
  );
}
