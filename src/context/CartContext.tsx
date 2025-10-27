import React, { createContext, useContext, useMemo, useState } from 'react';

type CartItem = { menuItemId: number; name: string; unitPriceCents: number; quantity: number };
type CartState = { vendorId: number | null; items: CartItem[] };

type CartContextValue = {
  items: CartItem[];
  vendorId: number | null;
  addItem: (vendorId: number, item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (menuItemId: number) => void;
  clearCart: () => void;
  totalCents: () => number;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CartState>({ vendorId: null, items: [] });

  const value = useMemo<CartContextValue>(() => ({
    items: state.items,
    vendorId: state.vendorId,
    addItem(vendorId, item, qty = 1) {
      setState(s => {
        if (s.vendorId && s.vendorId !== vendorId) {
          return { vendorId, items: [{ ...item, quantity: qty }] };
        }
        const existing = s.items.find(i => i.menuItemId === item.menuItemId);
        if (existing) {
          return {
            vendorId: vendorId ?? s.vendorId,
            items: s.items.map(i => i.menuItemId === item.menuItemId ? { ...i, quantity: i.quantity + qty } : i)
          };
        }
        return { vendorId: vendorId ?? s.vendorId, items: [...s.items, { ...item, quantity: qty }] };
      });
    },
    removeItem(menuItemId) {
      setState(s => ({ vendorId: s.vendorId, items: s.items.filter(i => i.menuItemId !== menuItemId) }));
    },
    clearCart() { 
      setState({ vendorId: null, items: [] }); 
    },
    totalCents() { 
      return state.items.reduce((sum, i) => sum + i.quantity * i.unitPriceCents, 0); 
    },
  }), [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
