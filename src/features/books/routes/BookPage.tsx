import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { useAuthStore } from "@/features/auth";
import { HttpError } from "@/shared/api/http";
import { formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

const BORROW_ERRORS: Record<string, string> = {
  already_borrowed: "Quelqu'un vient d'emprunter ce livre.",
  loan_limit: "Vous avez déjà 3 emprunts : rendez un livre d'abord.",
};

export function BookPage() {
  const { bookId = "" } = useParams();
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId));
  const user = useAuthStore((state) => state.user);
  const borrow = useBorrowBook();
  const location = useLocation();
  const redirect = encodeURIComponent(location.pathname + location.search);

  const borrowError =
    borrow.error &&
    ((borrow.error instanceof HttpError && borrow.error.code && BORROW_ERRORS[borrow.error.code]) ||
      "L'emprunt a échoué, réessayez.");

  return (
    <article className="grid gap-3">
      <Link to="/catalogue" className="text-primary underline">
        &lt;- Retour au catalogue
      </Link>
      <h1 className="text-2xl font-bold">{book.title}</h1>
      <div>
        <GenreBadge genre={book.genre} />
      </div>
      <p>
        {book.author}, {book.year}
      </p>
      <Availability book={book} />
      {user && book.borrowedBy === user.id && book.dueDate ? (
        <p>Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.</p>
      ) : !book.borrowedBy ? (
        user ? (
          <Button
            className="w-fit"
            disabled={borrow.isPending}
            onClick={() => borrow.mutate({ id: book.id, userId: user.id })}
          >
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link to={`/login?redirect=${redirect}`} className="text-primary underline">
            Se connecter pour emprunter
          </Link>
        )
      ) : null}
      {borrowError && <p role="alert" className="text-destructive">{borrowError}</p>}
    </article>
  );
}
