import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartStore {
  items: CartItem[];

  addItem: (item: CartItem) => void;

  removeItem: (id: string) => void;

  deleteItem: (id: string) => void;

  updateQuantity: (
    id: string,
    quantity: number
  ) => void;

  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product) =>
        set((state) => {
          const existingItem =
            state.items.find(
              (item) =>
                item.id === product.id
            );

          if (existingItem) {
            return {
              items: state.items.map(
                (item) =>
                  item.id === product.id
                    ? {
                        ...item,
                        quantity:
                          item.quantity + 1,
                      }
                    : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...product,
                quantity: 1,
              },
            ],
          };
        }),

      removeItem: (id) =>
        set((state) => {
          const existingItem =
            state.items.find(
              (item) =>
                item.id === id
            );

          if (!existingItem) {
            return state;
          }

          if (
            existingItem.quantity > 1
          ) {
            return {
              items: state.items.map(
                (item) =>
                  item.id === id
                    ? {
                        ...item,
                        quantity:
                          item.quantity - 1,
                      }
                    : item
              ),
            };
          }

          return {
            items: state.items.filter(
              (item) =>
                item.id !== id
            ),
          };
        }),

      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter(
            (item) =>
              item.id !== id
          ),
        })),

      updateQuantity: (
        id,
        quantity
      ) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (item) =>
                  item.id !== id
              ),
            };
          }

          return {
            items: state.items.map(
              (item) =>
                item.id === id
                  ? {
                      ...item,
                      quantity,
                    }
                  : item
            ),
          };
        }),

      clearCart: () =>
        set({
          items: [],
        }),
    }),
    {
      name: "shopping-cart",
    }
  )
);