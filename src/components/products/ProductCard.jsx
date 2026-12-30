"use client";

import Link from "next/link";
import { Image as SanityImage } from "next-sanity/image";
import { Heart, ShoppingBag, SquareArrowUpRightExit } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useToastStore } from "@/store/useToastStore";

export default function ProductCard({ product, buttonText }) {
  const { _id, title, imageUrl, price, slug, unit, lqip } = product;

  const detailsUrl = `/details/${_id}/${slug}`;
  const formattedPrice = Number(price).toLocaleString("en-IN");

  const isWishlisted = useWishlistStore((s) => s.ids.includes(_id));
  const toggle = useWishlistStore((s) => s.toggle);

  const addToCart = useCartStore((s) => s.add);
  const inCart = useCartStore((s) => s.ids.includes(_id));

  const showToast = useToastStore((s) => s.show);

  function handleAddToCart() {
    if (inCart) {
      showToast(`${title} is already in your cart`, "info");
    } else {
      addToCart(_id);
      showToast(`${title} added to cart`, "success");
    }
  }

  return (
    <article className="group row-span-4 grid grid-cols-1 grid-rows-subgrid gap-y-0 overflow-hidden rounded-lg bg-base-200 shadow-2xl transition-shadow duration-300 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-base-200">
        <Link
          href={detailsUrl}
          aria-label={title}
          className="absolute inset-0 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <SanityImage
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
            placeholder="blur"
            blurDataURL={lqip}
          />
        </Link>

        <button
          type="button"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={1}
          onClick={() => toggle(_id)}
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
          {unit && `/${unit}`}
        </p>

        <button
          type="button"
          onClick={handleAddToCart}
          className="btn btn-neutral btn-block rounded-md"
        >
          <ShoppingBag size={16} />
          {buttonText}
        </button>
      </div>
    </article>
  );
}
