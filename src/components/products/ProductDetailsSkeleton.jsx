export default function ProductDetailsSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading product"
      className="mx-auto max-w-6xl p-4 sm:p-6"
    >
      <div className="skeleton mb-4 h-5 w-32 rounded bg-base-300" />
      <div className="grid overflow-hidden rounded-lg bg-base-200 shadow-xl md:grid-cols-2">
        <div className="skeleton aspect-square w-full rounded-none bg-base-300" />
        <div className="flex flex-col gap-4 p-5 sm:p-8">
          <div className="skeleton h-9 w-3/4 rounded bg-base-300" />
          <div className="skeleton h-8 w-28 rounded bg-base-300" />
          <div className="space-y-2 border-t border-base-300 pt-4">
            <div className="skeleton h-4 w-full rounded bg-base-300" />
            <div className="skeleton h-4 w-full rounded bg-base-300" />
            <div className="skeleton h-4 w-2/3 rounded bg-base-300" />
          </div>
          <div className="skeleton mt-auto h-12 w-full rounded-md bg-base-300" />
        </div>
      </div>
    </main>
  );
}
