import { client } from "@/sanity/client";
import Image from "next/image";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import RazorpayCheckoutButton from "@/components/RazorpayCheckoutButton";

const PRODUCT_QUERY = `*[_type == "product" && _id == $id][0] {
  _id,
  title,
  "slug": slug.current,
  price,
  description,
  "imageUrl": image.asset->url
}`;

async function getProduct(id, slug) {
  "use cache";

  cacheLife({
    stale: 300,
    revalidate: 300,
    expire: 3600,
  });

  return client.fetch(PRODUCT_QUERY, { id, slug });
}

function ProductDetailsSkeleton() {
  return (
    <main className="max-w-6xl mx-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="w-full aspect-square rounded-xl bg-gray-200 animate-pulse" />

        <div className="space-y-5">
          <div className="h-9 w-3/4 rounded bg-gray-200 animate-pulse" />
          <div className="h-20 w-full rounded bg-gray-200 animate-pulse" />
          <div className="h-8 w-1/3 rounded bg-gray-200 animate-pulse" />
          <div className="h-12 w-40 rounded bg-gray-200 animate-pulse" />
        </div>
      </div>
    </main>
  );
}

async function ProductDetailsContent({ params }) {
  const { id, slug } = await params;

  const product = await getProduct(id, slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="max-w-6xl mx-auto p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {product.imageUrl && (
          <div className="w-125 aspect-square relative">
            <Image
              src={product.imageUrl}
              // width={600}
              // height={600}
              alt={product.title}
              className="object-cover rounded-xl"
              fill
            />
          </div>
        )}

        <div>
          <h1 className="text-3xl font-bold">{product.title}</h1>

          <p className="mt-4 text-gray-600">{product.description}</p>

          <p className="mt-6 text-2xl font-semibold">₹{product.price}</p>

          {/* <button className="mt-6 bg-black text-white px-6 py-3 rounded-lg">
            Add to Cart
          </button> */}
          <RazorpayCheckoutButton
            productId={product._id}
            slug={product.slug}
            productTitle={product.title}
            quantity={1}
          />
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailsPage({ params }) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
