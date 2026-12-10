import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold">Product not found</h1>

      <Link href="/" className="mt-4 underline">
        Back to home
      </Link>
    </div>
  );
}
