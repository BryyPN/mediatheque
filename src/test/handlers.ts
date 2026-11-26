import { delay, http, HttpResponse } from "msw";
import type { Book } from "@/features/books";
import type { User } from "@/features/auth";

export const lea: User = { id: "u2", email: "lea@mediatheque.fr", name: "Léa Martin", role: "member" };
export const admin: User = {
  id: "u1",
  email: "admin@mediatheque.fr",
  name: "Camille Admin",
  role: "admin",
};

const PASSWORDS: Record<string, { password: string; user: User }> = {
  [lea.email]: { password: "lea", user: lea },
  [admin.email]: { password: "admin", user: admin },
};

const INITIAL_BOOKS: Book[] = [
  {
    id: "11",
    isbn: "9782625276015",
    title: "Dune",
    author: "Frank Herbert",
    genre: "sf",
    year: 1965,
    borrowedBy: "u2",
    dueDate: "2026-12-09",
  },
  {
    id: "12",
    isbn: "9782895559795",
    title: "Fondation",
    author: "Isaac Asimov",
    genre: "sf",
    year: 1951,
    borrowedBy: null,
    dueDate: null,
  },
  {
    id: "17",
    isbn: "9782842684655",
    title: "Le Seigneur des anneaux",
    author: "J. R. R. Tolkien",
    genre: "fantasy",
    year: 1954,
    borrowedBy: "u2",
    dueDate: "2026-11-20",
  },
  {
    id: "25",
    isbn: "9782962459577",
    title: "Le Petit Prince",
    author: "Antoine de Saint-Exupéry",
    genre: "jeunesse",
    year: 1943,
    borrowedBy: null,
    dueDate: null,
  },
];

let books: Book[] = structuredClone(INITIAL_BOOKS);

export function resetBooks() {
  books = structuredClone(INITIAL_BOOKS);
}

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    let result = [...books];
    const title = params.get("title:contains");
    if (title) result = result.filter((b) => b.title.toLowerCase().includes(title.toLowerCase()));
    const genre = params.get("genre");
    if (genre) result = result.filter((b) => b.genre === genre);
    const borrowedBy = params.get("borrowedBy");
    if (borrowedBy) result = result.filter((b) => b.borrowedBy === borrowedBy);

    const sort = params.get("_sort") ?? "title";
    const field = sort.replace(/^-/, "") as keyof Book;
    const direction = sort.startsWith("-") ? -1 : 1;
    result.sort((a, b) => String(a[field]).localeCompare(String(b[field]), "fr", { numeric: true }) * direction);

    const page = params.get("_page");
    if (!page) return HttpResponse.json(result);
    const perPage = Number(params.get("_per_page") ?? 10);
    const start = (Number(page) - 1) * perPage;
    return HttpResponse.json({
      data: result.slice(start, start + perPage),
      items: result.length,
      pages: Math.max(1, Math.ceil(result.length / perPage)),
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((b) => b.id === params.id);
    return book ? HttpResponse.json(book) : HttpResponse.json({ error: "not_found" }, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const body = (await request.json()) as Omit<Book, "id" | "borrowedBy" | "dueDate">;
    if (books.some((b) => b.isbn === body.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = { ...body, id: String(100 + books.length), borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    await delay(0);
    const book = books.find((b) => b.id === params.id);
    if (!book) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    const patch = (await request.json()) as Partial<Book>;
    if (patch.borrowedBy) {
      if (book.borrowedBy) return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      const loans = books.filter((b) => b.borrowedBy === patch.borrowedBy);
      if (loans.length >= 3) return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
    }
    Object.assign(book, patch);
    return HttpResponse.json(book);
  }),

  http.post("*/api/login", async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    const account = PASSWORDS[body.email];
    return account && account.password === body.password
      ? HttpResponse.json(account.user)
      : HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }),
];
