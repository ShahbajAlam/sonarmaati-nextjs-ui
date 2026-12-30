import { Suspense } from "react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { client } from "@/sanity/client";
import { Image as SanityImage } from "next-sanity/image";
import RazorpayCheckoutButton from "@/components/RazorpayCheckoutButton";
import ProductDetailsSkeleton from "@/components/products/ProductDetailsSkeleton";
import Rating from "@/components/Rating";
import { getRatingSummary } from "@/utils/getRatingSummary";

const PRODUCT_QUERY = `*[_type == "product" && _id == $id][0] {
  _id,
  title,
  "slug": slug.current,
  price,
  description,
  unit,
  "imageUrl": image.asset->url,
  "lqip": image.asset->metadata.lqip,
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

async function ProductDetailsContent({ params }) {
  const { id, slug } = await params;
  const product = await getProduct(id, slug);

  if (!product) {
    notFound();
  }

  const { average, count } = await getRatingSummary(product._id).catch(() => ({
    average: 0,
    count: null,
  }));

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-base-content/70 hover:text-base-content"
      >
        <ArrowLeft size={20} />
        Back to products
      </Link>

      <article className="grid overflow-hidden rounded-lg bg-base-200 shadow-xl md:grid-cols-2">
        <div className="relative aspect-square w-full bg-base-300">
          {product.imageUrl && (
            <SanityImage
              src={product.imageUrl}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 100vw, 576px"
              className="object-cover"
              placeholder="blur"
              blurDataURL={product.lqip}
            />
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4 p-5 sm:p-8">
          <h1 className="wrap-break-word text-2xl font-bold">
            {product.title}
          </h1>
          <div className="flex justify-between items-center">
            <p className="text-2xl font-bold tabular-nums">
              ₹{Number(product.price).toLocaleString("en-IN")}
              {product.unit && `/${product.unit}`}
            </p>

            {count !== null && (
              <div className="flex items-center gap-2">
                <Rating readOnly value={average} size={18} />
                <span className="text-sm text-base-content/70">
                  {count > 0 ? `${average} (${count})` : "No ratings yet"}
                </span>
              </div>
            )}
          </div>

          <p className="whitespace-pre-line border-t border-base-300 pt-4 leading-relaxed text-base-content/70">
            {product.description}
          </p>

          <div className="mt-auto [&_button]:w-full">
            <RazorpayCheckoutButton
              productId={product._id}
              slug={product.slug}
              productTitle={product.title}
              quantity={1}
            />
          </div>
        </div>
      </article>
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
