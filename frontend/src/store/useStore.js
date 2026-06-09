import { create } from 'zustand';

const useStore = create((set) => ({
  cart: [],
  tableNumber: null,
  setTableNumber: (number) => set({ tableNumber: number }),
  addToCart: (item) => set((state) => {
    const existingItem = state.cart.find(i => i.id === item.id);
    if (existingItem) {
      return {
        cart: state.cart.map(i => 
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      };
    }
    return { cart: [...state.cart, { ...item, quantity: 1, note: '' }] };
  }),
  removeFromCart: (itemId) => set((state) => ({
    cart: state.cart.filter(i => i.id !== itemId)
  })),
  updateQuantity: (itemId, quantity) => set((state) => ({
    cart: state.cart.map(i => 
      i.id === itemId ? { ...i, quantity: Math.max(1, quantity) } : i
    )
  })),
  updateNote: (itemId, note) => set((state) => ({
    cart: state.cart.map(i => 
      i.id === itemId ? { ...i, note } : i
    )
  })),
  clearCart: () => set({ cart: [] }),
  getCartTotal: () => {
    return useStore.getState().cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }
}));

export default useStore;
