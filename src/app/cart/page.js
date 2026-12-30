"use client";

import { useEffect, useState } from "react";
import { client } from "@/sanity/client";
import { useCartStore } from "@/store/useCartStore";
import CartImage from "@/components/cart/CartImage";
import ProductTitleWithTrashButton from "@/components/cart/ProductTitleWithTrashButton";
import ProductQuantitySelector from "@/components/cart/ProductQuantitySelector";
import NoProductFound from "@/components/cart/NoProductFound";

const CART_QUERY = `*[_type == "product" && _id in $ids]{
  _id,
  title,
  price,
  unit,
  "slug": slug.current,
  "imageUrl": image.asset->url,
  "lqip": image.asset->metadata.lqip,
}`;

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export default function CartPage() {
  const ids = useCartStore((s) => s.ids);
  const quantities = useCartStore((s) => s.quantities);
  const [hydrated, setHydrated] = useState(false);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const unsubscribe = useCartStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    if (useCartStore.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    let ignore = false;
    client
      .fetch(CART_QUERY, { ids })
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
        Could not load your cart. Please refresh the page.
      </p>
    );
  }

  if (!hydrated || !products) {
    return (
      <main aria-busy="true" className="mx-auto max-w-3xl space-y-3 p-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-28 w-full rounded-lg" />
        ))}
      </main>
    );
  }

  const items = products.filter((p) => ids.includes(p._id));
  const total = items.reduce(
    (sum, p) => sum + p.price * (quantities[p._id] ?? 1),
    0,
  );

  if (!items.length) {
    return <NoProductFound message="Your cart is empty" />;
  }

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-2xl font-bold text-center">
        Your Cart ({items.length})
      </h1>

      <ul className="space-y-3">
        {items.map((item) => {
          const quantity = quantities[item._id] ?? 1;

          return (
            <li
              key={item._id}
              className="flex gap-3 rounded-lg bg-base-200 p-3 shadow-md"
            >
              <CartImage item={item} />

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <ProductTitleWithTrashButton item={item} />
                <ProductQuantitySelector item={item} quantity={quantity} />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex justify-between rounded-lg bg-base-200 p-4 text-lg font-bold shadow-md">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </div>
    </main>
  );
}
