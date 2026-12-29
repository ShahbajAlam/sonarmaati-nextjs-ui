import Image from "next/image";
import Link from "next/link";

export default function CartImage({ item }) {
  return (
    <Link
      href={`/details/${item._id}/${item.slug}`}
      className="relative size-24 shrink-0 overflow-hidden rounded-md bg-base-300"
    >
      {item.imageUrl && (
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          sizes="96px"
          className="object-cover"
        />
      )}
    </Link>
  );
}
