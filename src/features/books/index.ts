export { bookQueries } from "./api/queries";
export { useReturnBook } from "./api/mutations";
export type { Book } from "./api/schemas";
export { GenreBadge } from "./components/GenreBadge";
export { CatalogPage } from "./routes/CatalogPage";
export { BookPage } from "./routes/BookPage";
export { bookLoader } from "./routes/book-loader";
export const loadAdminPage = () => import("./routes/AdminPage");
