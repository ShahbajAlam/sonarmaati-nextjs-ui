"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/store/useAuthStore";
import { HeartPlus, ShoppingCart, Loader, CircleUserRound } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import UserMenu from "./UserMenu";

export default function Navbar() {
  const { isLoggedIn, isLoading, logout, user } = useAuthStore();
  const cartCount = useCartStore((s) => s.ids.length);
  const wishlistCount = useWishlistStore((s) => s.ids.length);

  async function handleLogout() {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
    });
    if (res.ok) logout();
    const data = await res.json();
    console.log(data);
  }

  return (
    <nav className="px-6 py-4 flex justify-between items-center fixed top-0 w-full z-1 bg-base-100 shadow-lg">
      <Link href="/">
        <Image
          src="/sonarmaati_logo.png"
          width={60}
          height={60}
          alt="app logo"
        />
      </Link>

      <div className="flex items-center gap-4">
        <Link href="/wishlist" className="relative">
          <HeartPlus className="cursor-pointer" size={30} />
          {wishlistCount > 0 && (
            <span className="indicator-item badge badge-primary badge-sm absolute top-full left-[50%] translate-x-[-50%] mt-1">
              {wishlistCount}
            </span>
          )}
        </Link>
        <Link href="/cart" className="relative">
          <ShoppingCart className="cursor-pointer" size={30} />
          {cartCount > 0 && (
            <span className="indicator-item badge badge-primary badge-sm absolute top-full left-[50%] translate-x-[-50%] mt-1">
              {cartCount}
            </span>
          )}
        </Link>
        <div className="flex justify-center">
          {isLoading && <Loader className="animate-spin" size={30} />}
          {!isLoading && isLoggedIn && (
            <UserMenu name={user?.name} onLogout={handleLogout} />
          )}
          {!isLoading && !isLoggedIn && (
            <Link href="/login">
              <CircleUserRound className="cursor-pointer" size={30} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
