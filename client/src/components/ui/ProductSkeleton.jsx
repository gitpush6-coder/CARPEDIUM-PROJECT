export default function ProductSkeleton() {
  return (
    <div className="animate-pulse border border-neutral-200 bg-white">
      <div className="aspect-[4/5] w-full bg-neutral-100" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 bg-neutral-200" />
        <div className="h-4 w-3/4 bg-neutral-200" />
        <div className="h-4 w-1/4 bg-neutral-200" />
      </div>
    </div>
  );
}
