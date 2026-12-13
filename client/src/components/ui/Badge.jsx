export default function Badge({ children, variant = 'dark', className = '' }) {
  const styles = {
    dark: 'bg-black text-white',
    light: 'bg-neutral-100 text-black border border-neutral-300',
    outline: 'bg-white text-black border border-black',
  };

  return (
    <span
      className={`inline-block px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
