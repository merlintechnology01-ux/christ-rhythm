import type { ButtonHTMLAttributes } from 'react';

export default function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`px-4 py-2.5 rounded-xl font-bold text-sm transition bg-[#06295c] text-white hover:bg-blue-900 disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}
