"use client";

import ProductCard from "./ProductCard";

export default function Products({ products }) {
  function handleAddToCart() {}

  function handleWishlist() {}

  const wishlist = [];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleWishlist}
          isWishlisted={wishlist.some((item) => item._id === product._id)}
        />
      ))}
    </div>
  );
}
