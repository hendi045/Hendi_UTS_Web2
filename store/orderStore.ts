import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Definisikan tipe data untuk mengatasi error TypeScript 'any' dan 'unknown'
export interface Customer {
  firstName: string;
  lastName?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip?: string;
}

// Tambahkan interface untuk item pesanan agar tidak menggunakan 'any'
export interface OrderItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  category?: string;
  description?: string;
}

export interface Order {
  id: string;
  date: string;
  customer: Customer;
  items: OrderItem[]; // Gunakan OrderItem[] menggantikan any[]
  shippingCost: number;
  tax: number;
  totalAmount: number;
  status: string;
}

interface OrderState {
  orders: Order[];
  addOrder: (orderData: Order) => void;
  getOrdersByEmail: (email: string) => Order[];
  updateOrderStatus: (id: string, status: string) => void;
}

export const useOrderStore = create<OrderState & { fetchOrders: () => Promise<void> }>((set, get) => {
  const API_URL = 'https://api-production-f26e.up.railway.app/api/orders';
  
  return {
    orders: [],
    
    fetchOrders: async () => {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Gagal memuat orders');
        const data = await res.json();
        set({ orders: data });
      } catch (err) {
        console.error(err);
      }
    },
    
    addOrder: (orderData) => {
      // Logic for addOrder will actually be handled by checkout API response
      // But we update state here just in case
      const currentOrders = get().orders;
      set({ orders: [orderData, ...currentOrders] });
    },

    getOrdersByEmail: (email) => {
      return get().orders.filter(order => order.customer?.email === email);
    },

    updateOrderStatus: async (id, status) => {
      try {
        const res = await fetch(`${API_URL}/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        });
        if (res.ok) {
          set((state) => ({
            orders: state.orders.map(order => 
              order.id === id ? { ...order, status } : order
            )
          }));
        }
      } catch (error) {
        console.error(error);
      }
    }
  };
});