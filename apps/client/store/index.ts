import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { itemsProps, OrderItem, TablesProps } from "@/utils/types";

interface OrderState {
  items: OrderItem[];
  total: number;
  type: "dine-in" | "take-away";
  table?: TablesProps | null;
}

interface OrderActions {
  addItem: (product: itemsProps) => void;
  updateQuantity: (id: string, amount: number) => void;
  removeItem: (index: number) => void;
  setType: (type: "dine-in" | "take-away") => void;
  setTable: (table: TablesProps | null) => void;
  reset: () => void;
}

type OrderStore = OrderState & OrderActions;

const calculateTotal = (items: OrderItem[]) => {
  return items.reduce(
    (acc, item) => acc + (item.price || 0) * item.quantity,
    0,
  );
};

const createOrderStore = (storageKey: string) => {
  return create<OrderStore>()(
    persist(
      (set, get) => ({
        items: [],
        total: 0,
        type: "dine-in",
        table: null,

        addItem: (product) => {
          const { items } = get();
          const existingItem = items.find((item) => item.id === product.id);

          let newItems;
          if (existingItem) {
            newItems = items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            );
          } else {
            newItems = [...items, { ...product, quantity: 1 }];
          }

          set({ items: newItems, total: calculateTotal(newItems) });
        },

        updateQuantity: (id, amount) => {
          const { items } = get();
          let newItems = items.map((item) =>
            item.id === id
              ? { ...item, quantity: item.quantity + amount }
              : item
          );

          newItems = newItems.filter((item) => item.quantity > 0);

          set({ items: newItems, total: calculateTotal(newItems) });
        },

        removeItem: (index) => {
          const { items } = get();
          const newItems = items.filter((_, i) => i !== index);
          set({ items: newItems, total: calculateTotal(newItems) });
        },

        setType: (type) => {
          set({ type });
        },

        setTable: (table) => {
          set({ table });
        },

        reset: () => {
          set({ items: [], total: 0, type: "dine-in", table: null });
        },
      }),
      {
        name: storageKey,
        merge: (persistedState: any, currentState) => {
          if (persistedState) {
            return {
              ...currentState,
              ...persistedState,
              items: Array.isArray(persistedState.items)
                ? persistedState.items
                : [],
            };
          }
          return currentState;
        },
      }
    )
  );
};

export const useHomeCart = createOrderStore("homeCart");
export const usePosCart = createOrderStore("posCart");