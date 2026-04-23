export interface Book {
  id: number;
  title: string;
  author: string;
  price: string;
  published_date: string;
  copies_total: number;
  copies_available: number;
  is_available: boolean;
  active_borrower_count: number;
  is_borrowed_by_me: boolean;
}

export interface Borrow {
  id: number;
  book: number;
  book_title: string;
  book_author: string;
  user: string;
  borrowed_at: string;
  returned_at: string | null;
}
