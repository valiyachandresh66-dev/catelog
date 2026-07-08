export default function ProductCardSkeleton() {
  return (
    <div className="card h-[340px] flex flex-col">
      <div className="aspect-[4/3] rounded-lg skeleton mb-4 flex-shrink-0" />
      <div className="h-5 w-3/4 rounded skeleton mb-3" />
      <div className="h-3 w-1/3 rounded skeleton mb-4" />
      <div className="mt-auto flex gap-2">
        <div className="h-6 w-20 rounded-full skeleton" />
        <div className="h-6 w-16 rounded-full skeleton" />
      </div>
    </div>
  )
}
