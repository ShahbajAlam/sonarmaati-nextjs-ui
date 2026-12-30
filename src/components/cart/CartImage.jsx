import Link from "next/link";
import { Image as SanityImage } from "next-sanity/image";

export default function CartImage({ item }) {
  return (
    <Link
      href={`/details/${item._id}/${item.slug}`}
      className="relative size-24 shrink-0 overflow-hidden rounded-md bg-base-300"
    >
      {item.imageUrl && (
        <SanityImage
          src={item.imageUrl}
          alt={item.title}
          fill
          sizes="96px"
          className="object-cover"
          placeholder="blur"
          blurDataURL={item.lqip}
        />
      )}
    </Link>
  );
}
