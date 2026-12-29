export default function ProductCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-lg bg-base-200 shadow-2xl"
    >
      <div className="skeleton aspect-square w-full rounded-none bg-base-300" />

      <div className="flex flex-1 flex-col border-t border-base-300 p-2">
        <div className="flex h-6 items-center justify-between gap-3">
          <div className="skeleton h-4 w-2/3 rounded bg-base-300" />
          <div className="skeleton size-5 shrink-0 rounded bg-base-300" />
        </div>

        <div className="mb-3 mt-2 flex h-7 items-center">
          <div className="skeleton h-5 w-20 rounded bg-base-300" />
        </div>

        <div className="skeleton mt-auto h-10 w-full rounded-md bg-base-300" />
      </div>
    </article>
  );
}
