"use client";

import ProductCard from "./ProductCard";

export default function Products({ products, buttonText }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          buttonText={buttonText}
        />
      ))}
    </div>
  );
}
