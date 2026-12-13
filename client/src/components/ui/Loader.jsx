export default function Loader({ label = 'Loading...', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2.5 text-neutral-700 ${className}`}>
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-black" />
      <span className="text-xs uppercase tracking-[0.14em]">{label}</span>
    </div>
  );
}
