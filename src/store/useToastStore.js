import { create } from "zustand";

let nextId = 0;

export const useToastStore = create((set) => ({
  toasts: [],
  show: (message, type) => {
    const id = ++nextId;
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(
      () => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      2500,
    );
  },
}));
