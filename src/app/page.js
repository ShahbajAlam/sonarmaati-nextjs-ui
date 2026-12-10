import { client } from "@/sanity/client";
import Image from "next/image";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import Link from "next/link";

const PRODUCTS_QUERY = `*[_type == "product"] | order(_createdAt desc) {
  _id,
  title,
  "slug": slug.current,
  price,
  description,
  "imageUrl": image.asset->url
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

  return (
    <div className="grid grid-cols-2 gap-4">
      {products.map((product) => (
        <article
          key={product._id}
          className="grid grid-rows-subgrid row-span-5 gap-4 rounded-lg bg-gray-100 p-4"
        >
          {product.imageUrl ? (
            <Image
              width={400}
              height={400}
              src={product.imageUrl}
              alt={product.title}
              className="h-40 w-40 rounded-full border-4 border-red-200 object-cover"
            />
          ) : (
            <div className="flex h-40 w-40 items-center justify-center rounded-full bg-gray-200">
              No image
            </div>
          )}

          <div className="text-black">
            <h2 className="font-semibold">{product.title}</h2>
            <p>{product.description}</p>
            <strong>₹{product.price}</strong>
          </div>

          <Link
            href={`/details/${product._id}/${product.slug}`}
            className="bg-gray-800 py-2 text-center text-white"
          >
            Check out this product
          </Link>
        </article>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main className="p-10">
      <h1 className="text-2xl font-bold">Our Products</h1>

      <Suspense fallback={<p>Loading products...</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}
