import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search";

const parse = (query: string) => parseCatalogSearch(new URLSearchParams(query));

describe("parseCatalogSearch", () => {
  test("URL vide : valeurs par défaut", () => {
    expect(parse("")).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });

  test("valeurs invalides : remplacées par le défaut", () => {
    expect(parse("genre=poesie&page=-3&sort=prix")).toEqual({
      q: "",
      genre: "tous",
      sort: "title",
      page: 1,
    });
  });

  test("conversion de page et valeurs valides", () => {
    expect(parse("genre=sf&sort=-year&page=2&q=%20dune%20")).toEqual({
      q: "dune",
      genre: "sf",
      sort: "-year",
      page: 2,
    });
    expect(parse("page=abc").page).toBe(1);
    expect(parse("page=1.5").page).toBe(1);
  });
});
