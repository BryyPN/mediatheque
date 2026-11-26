import { formatDate } from "@/shared/lib/format";
import type { Book } from "../api/schemas";

export function Availability({ book }: { book: Pick<Book, "borrowedBy" | "dueDate"> }) {
  if (!book.borrowedBy || !book.dueDate) {
    return <p className="text-emerald-700">Disponible</p>;
  }
  return (
    <p className="text-muted-foreground">
      Emprunté, retour prévu le {formatDate(book.dueDate)}
    </p>
  );
}
