import { Link } from "react-router";
import { GenreBadge, type Book } from "@/features/books";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

type Props = { book: Book; onReturn: (id: string) => void; disabled?: boolean };

export function LoanRow({ book, onReturn, disabled }: Props) {
  const dueDate = book.dueDate;
  const late = dueDate !== null && daysUntil(dueDate) < 0;
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
      <Link to={`/catalogue/${book.id}`} className="font-semibold underline">
        {book.title}
      </Link>
      <GenreBadge genre={book.genre} />
      {dueDate && (
        <span className={cn("text-sm", late && "text-red-600")}>
          {late ? "En retard : " : "À rendre "}
          {formatDueIn(dueDate)} ({formatDate(dueDate)})
        </span>
      )}
      <Button
        variant="outline"
        size="sm"
        className="ml-auto"
        disabled={disabled}
        onClick={() => onReturn(book.id)}
      >
        Rendre
      </Button>
    </li>
  );
}
