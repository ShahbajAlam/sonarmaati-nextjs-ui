"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, SquareArrowUpRightExit } from "lucide-react";

export default function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) {
  const { _id, title, imageUrl, price, slug } = product;
  const detailsUrl = `/details/${_id}/${slug}`;
  const formattedPrice = Number(price).toLocaleString("en-IN");

  return (
    <article className="group row-span-4 grid grid-cols-1 grid-rows-subgrid gap-y-0 overflow-hidden rounded-lg bg-base-200 shadow-2xl transition-shadow duration-300 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-base-200">
        <Link
          href={detailsUrl}
          aria-label={title}
          className="absolute inset-0 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          />
        </Link>

        <button
          type="button"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isWishlisted}
          onClick={() => onToggleWishlist?.(product)}
          className="btn btn-square btn-sm absolute right-2 top-2 rounded-md border-none bg-base-100 shadow-sm"
        >
          <Heart
            size={20}
            className={
              isWishlisted ? "fill-error text-error" : "text-base-content"
            }
          />
        </button>
      </div>

      <div className="row-span-3 grid grid-cols-1 grid-rows-subgrid border-t border-base-300 p-2">
        <Link
          href={detailsUrl}
          className="flex items-start justify-between gap-2"
        >
          <h2 className="min-w-0 wrap-break-word text-base font-bold">
            {title}
          </h2>
          <SquareArrowUpRightExit size={20} className="shrink-0 self-center" />
        </Link>

        <p className="mb-3 mt-2 text-lg font-bold tabular-nums sm:text-xl">
          ₹{formattedPrice}
        </p>

        <button
          type="button"
          onClick={() => onAddToCart?.(product)}
          className="btn btn-neutral btn-block rounded-md"
        >
          <ShoppingBag size={16} />
          Add to cart
        </button>
      </div>
    </article>
  );
}
