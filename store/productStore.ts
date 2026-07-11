import { create } from 'zustand';

export interface Product {
  id: string | number;
  name: string;
  price: number;
  image: string;
  description: string;
  category: string;
}

interface ProductState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string | number, updatedProduct: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string | number) => Promise<void>;
}

const API_URL = 'https://api-production-f26e.up.railway.app/api/products';

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  isLoading: false,
  error: null,
  
  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Gagal memuat produk');
      const data = await res.json();
      set({ products: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },
  
  addProduct: async (product) => {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw new Error('Gagal menambah produk');
      const newProduct = await res.json();
      set((state) => ({ products: [newProduct, ...state.products] }));
    } catch (err: any) {
      console.error(err);
    }
  },
  
  updateProduct: async (id, updatedProduct) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      });
      if (!res.ok) throw new Error('Gagal update produk');
      const updated = await res.json();
      set((state) => ({
        products: state.products.map(p => p.id === id ? updated : p)
      }));
    } catch (err: any) {
      console.error(err);
    }
  },
  
  deleteProduct: async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Gagal hapus produk');
      set((state) => ({
        products: state.products.filter(p => p.id !== id)
      }));
    } catch (err: any) {
      console.error(err);
    }
  }
}));
