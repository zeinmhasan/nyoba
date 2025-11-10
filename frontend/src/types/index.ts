// ==== User & Auth ====
export interface User {
  id: string;           // ✅ UUID dari backend
  email: string;
  username?: string;
}

/** (Legacy) Hanya jika masih ada kode lama yang impor ini */
export interface AuthResponse {
  token: string;
  user?: User;
}

/** Respons login backend saat ini: { success, data: { access_token, user } } */
export interface LoginResponse {
  success: boolean;
  message?: string;
  data: {
    access_token: string;
    user: User;
  };
}

/** Respons register backend saat ini: { success, data: { id, email, username?, created_at? } } */
export interface RegisterResponse {
  success: boolean;
  message?: string;
  data: {
    id: string;
    email: string;
    username?: string;
    created_at?: string;
  };
}

// ==== Domain Entities ====
export interface Book {
  id: number;
  title: string;
  writer: string;
  publisher?: string;
  price: number;
  stock: number;
  genre_id: number;
  genre?: Genre;
  isbn?: string;
  description?: string;
  publication_year?: number;
  condition?: 'new' | 'used';
  book_image?: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Transaction {
  id: number;
  user_id: number;        // jika backend pakai UUID untuk user_id, ubah ke string
  amount: number;
  total_price: number;
  created_at: string;
  items?: TransactionItem[];
}

export interface TransactionItem {
  id: number;
  transaction_id: number;
  book_id: number;
  quantity: number;
  price: number;
  book?: Book;
}

// ==== Utils ====
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CartItem {
  book: Book;
  quantity: number;
}
