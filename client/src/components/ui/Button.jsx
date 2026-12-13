export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'bg-black text-white border border-black hover:bg-neutral-800',
    secondary: 'bg-white text-black border border-black hover:bg-neutral-100',
    ghost: 'bg-transparent text-black border border-transparent hover:bg-neutral-100',
    outline: 'bg-transparent text-black border border-neutral-300 hover:border-black',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-xs',
    lg: 'px-6 py-3.5 text-xs',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
