import { FaceSlightlyFrowning } from "lucide-react";
import Link from "next/link";

export default function NoProductFound({ message }) {
  return (
    <main className="p-10 text-center">
      <FaceSlightlyFrowning size={30} className="block mx-auto mt-5 mb-2" />
      <p className="mb-4 text-lg font-bold">{message}</p>
      <Link href="/" className="btn btn-neutral rounded-md text-lg">
        Browse products
      </Link>
    </main>
  );
}
