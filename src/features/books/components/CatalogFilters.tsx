import { GENRE_LABELS, GENRES } from "../api/schemas";
import type { CatalogSearch } from "../search";

type Props = {
  search: CatalogSearch;
  onChange: (
    changes: Partial<Record<keyof CatalogSearch, string>>,
    options?: { replace?: boolean },
  ) => void;
};

const controlClass = "rounded-md border bg-background px-2 py-1";

export function CatalogFilters({ search, onChange }: Props) {
  return (
    <div className="mb-4 flex flex-wrap gap-4">
      <label className="grid gap-1 text-sm">
        Titre
        <input
          type="search"
          className={controlClass}
          value={search.q}
          onChange={(event) => onChange({ q: event.target.value, page: "1" }, { replace: true })}
        />
      </label>
      <label className="grid gap-1 text-sm">
        Genre
        <select
          className={controlClass}
          value={search.genre}
          onChange={(event) => onChange({ genre: event.target.value, page: "1" })}
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Tri
        <select
          className={controlClass}
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: "1" })}
        >
          <option value="title">Titre (A → Z)</option>
          <option value="-year">Plus récents</option>
        </select>
      </label>
    </div>
  );
}
