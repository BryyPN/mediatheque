import { z } from "zod";
import { http } from "@/shared/api/http";
import { addDays, toIsoDate } from "@/shared/lib/format";
import type { CatalogSearch } from "../search";
import { BookPageSchema, BookSchema, type BookInput } from "./schemas";

export function fetchBooks({ q, genre, sort, page }: CatalogSearch) {
  const params = new URLSearchParams({
    _page: String(page),
    _per_page: import.meta.env.VITE_PAGE_SIZE,
    _sort: sort,
  });
  if (q) params.set("title:contains", q);
  if (genre !== "tous") params.set("genre", genre);
  return http(`/books?${params}`, BookPageSchema);
}

export function fetchBook(id: string) {
  return http(`/books/${id}`, BookSchema);
}

export function fetchBorrowedBy(userId: string) {
  const params = new URLSearchParams({ borrowedBy: userId, _sort: "dueDate" });
  return http(`/books?${params}`, z.array(BookSchema));
}

export function borrowBook(id: string, userId: string) {
  return http(`/books/${id}`, BookSchema, {
    method: "PATCH",
    body: JSON.stringify({
      borrowedBy: userId,
      dueDate: toIsoDate(addDays(new Date(), 21)),
    }),
  });
}

export function returnBook(id: string) {
  return http(`/books/${id}`, BookSchema, {
    method: "PATCH",
    body: JSON.stringify({ borrowedBy: null, dueDate: null }),
  });
}

export function createBook(input: BookInput) {
  return http("/books", BookSchema, { method: "POST", body: JSON.stringify(input) });
}
