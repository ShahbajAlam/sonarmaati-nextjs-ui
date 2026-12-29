import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create(
  persist(
    (set) => ({
      ids: [],
      quantities: {},
      add: (id) =>
        set((s) => (s.ids.includes(id) ? s : { ids: [...s.ids, id] })),
      setQuantity: (id, quantity) =>
        set((s) => ({
          quantities: {
            ...s.quantities,
            [id]: Math.min(10, Math.max(1, quantity)),
          },
        })),
      remove: (id) =>
        set((s) => {
          const quantities = { ...s.quantities };
          delete quantities[id];
          return { ids: s.ids.filter((x) => x !== id), quantities };
        }),
      clear: () => set({ ids: [], quantities: {} }),
    }),
    { name: "cart__sonarmaati", skipHydration: true },
  ),
);
