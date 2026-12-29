"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeartOff } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { client } from "@/sanity/client";
import { useWishlistStore } from "@/store/useWishlistStore";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import NoProductFound from "@/components/cart/NoProductFound";

const WISHLIST_QUERY = `*[_type == "product" && _id in $ids]{
  _id,
  title,
  price,
  unit,
  "slug": slug.current,
  "imageUrl": image.asset->url
}`;

const gridClass = "grid grid-cols-2 gap-4 lg:grid-cols-4";

export default function WishlistPage() {
  const ids = useWishlistStore((s) => s.ids);
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const unsubscribe = useWishlistStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    if (useWishlistStore.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let ignore = false;
    client
      .fetch(WISHLIST_QUERY, { ids })
      .then((data) => {
        if (ignore) return;
        setProducts(data);
        setError(false);
      })
      .catch(() => !ignore && setError(true));
    return () => {
      ignore = true;
    };
  }, [hydrated, ids]);

  if (error) {
    return (
      <p role="alert" className="p-10 text-center">
        Could not load your wishlist. Please refresh the page.
      </p>
    );
  }

  if (!hydrated || !products) {
    return (
      <div className="grid grid-cols-2 px-5 py-4 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const items = products.filter((p) => ids.includes(p._id));

  if (!items.length) {
    return <NoProductFound message="Your wishlist is empty" />;
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-4">
      <h1 className="mb-4 text-2xl font-bold text-center">
        Your Wishlist ({items.length})
      </h1>
      <div className={gridClass}>
        {items.map((item) => (
          <ProductCard
            key={item._id}
            product={item}
            buttonText="Move to cart"
          />
        ))}
      </div>
    </main>
  );
}
