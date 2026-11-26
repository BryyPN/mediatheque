import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { ErrorView } from "@/shared/ui/ErrorView";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import { DEFAULT_PARAMS, parseCatalogSearch, type CatalogSearch } from "../search";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, isPending, error, refetch, isPlaceholderData } = useQuery(bookQueries.list(search));

  function changeSearch(
    changes: Partial<Record<keyof CatalogSearch, string>>,
    { replace }: { replace?: boolean } = {},
  ) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === "" || value === DEFAULT_PARAMS[key]) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      <CatalogFilters search={search} onChange={changeSearch} />
      {isPending ? (
        <Spinner />
      ) : error ? (
        <ErrorView message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <p className="mb-2 text-sm">
            {data.items} livre{data.items > 1 ? "s" : ""}
          </p>
          <div className={isPlaceholderData ? "opacity-50" : undefined}>
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={search.page}
            pages={data.pages}
            onPage={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
