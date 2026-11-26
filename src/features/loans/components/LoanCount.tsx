import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

export function LoanCount({ userId }: { userId: string }) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));
  return (
    <span aria-label="Nombre d'emprunts" className="ml-1 rounded-full bg-primary px-2 text-xs text-primary-foreground">
      {data?.length ?? "…"}
    </span>
  );
}
