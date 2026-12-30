import { client } from "@/sanity/client";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import Products from "@/components/products/Products";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";

const PRODUCTS_QUERY = `*[_type == "product"] | order(_createdAt desc) {
  _id,
  title,
  "slug": slug.current,
  price,
  description,
  "imageUrl": image.asset->url,
  "lqip": image.asset->metadata.lqip,
  unit
}`;

async function getProducts() {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 300,
    expire: 3600,
  });

  return client.fetch(PRODUCTS_QUERY);
}

async function ProductList() {
  const products = await getProducts();

  if (!products.length) {
    return <p>No products available yet.</p>;
  }

  return <Products products={products} buttonText="Add to cart" />;
}

export default function Home() {
  return (
    <main className="px-5 py-4">
      <h1 className="text-2xl font-bold text-center mb-6">Our Products</h1>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <ProductList />
      </Suspense>
    </main>
  );
}
