import { useCartStore } from "@/store/useCartStore";
import { Trash2 } from "lucide-react";

const formatPrice = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

export default function ProductTitleWithTrashButton({ item }) {
  const remove = useCartStore((s) => s.remove);

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <h2 className="wrap-break-word text-lg font-bold">{item.title}</h2>
        <p className="text-sm text-base-content/60">
          {formatPrice(item.price)}
          {item.unit && ` / ${item.unit}`}
        </p>
      </div>
      <button
        type="button"
        aria-label={`Remove ${item.title}`}
        onClick={() => remove(item._id)}
        className="btn btn-ghost btn-square btn-sm"
      >
        <Trash2 size={22} />
      </button>
    </div>
  );
}
