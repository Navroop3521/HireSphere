import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', size = 'md', dark = false }) {
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-5 h-5';
  return (
    <div className={`inline-flex items-center gap-2.5 text-sm font-medium ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
      <Loader2 className={`${iconSize} animate-spin ${dark ? 'text-lime-300' : 'text-indigo-600'}`} />
      {label && <span>{label}</span>}
    </div>
  );
}
