import { useCartStore } from "@/store/useCartStore";
import { Minus, Plus } from "lucide-react";

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export default function ProductQuantitySelector({ quantity, item }) {
  const setQuantity = useCartStore((s) => s.setQuantity);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="join gap-1">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={quantity <= 1}
          onClick={() => setQuantity(item._id, quantity - 1)}
          className="btn btn-sm join-item"
        >
          <Minus size={14} />
        </button>
        <span
          aria-live="polite"
          className="join-item grid min-w-16 place-items-center px-2 text-sm font-bold tabular-nums border-2 border-base-300"
        >
          {quantity} {item.unit}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={quantity >= 10}
          onClick={() => setQuantity(item._id, quantity + 1)}
          className="btn btn-sm join-item"
        >
          <Plus size={14} />
        </button>
      </div>
      <p className="text-lg font-bold tabular-nums">
        {formatPrice(item.price * quantity)}
      </p>
    </div>
  );
}
