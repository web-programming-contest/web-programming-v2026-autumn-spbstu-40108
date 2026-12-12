import {createContext, useContext, useEffect, useMemo, useState} from 'react';

const CartContext = createContext(null);

export function CartProvider({children}) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gadget-hub-cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('gadget-hub-cart', JSON.stringify(items));
  }, [items]);

  function changeQuantity(product, quantity) {
    setItems((current) => {
      if (quantity <= 0) {
        return current.filter((item) => item.id !== product.id);
      }
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? {...item, quantity} : item,
        );
      }
      return [...current, {...product, quantity}];
    });
  }

  function removeItems(ids) {
    setItems((current) => current.filter((item) => !ids.includes(item.id)));
  }

  function clearCart() {
    setItems([]);
  }

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{items, count, total, changeQuantity, removeItems, clearCart}}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
