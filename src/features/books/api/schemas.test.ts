import { describe, expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, isValidIsbn13 } from "./schemas";

describe("isValidIsbn13", () => {
  test("accepte un ISBN valide", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
  });
  test("refuse une clé fausse ou un format incorrect", () => {
    expect(isValidIsbn13("9782253063338")).toBe(false);
    expect(isValidIsbn13("12345")).toBe(false);
    expect(isValidIsbn13("97822530633ab")).toBe(false);
  });
});

describe("BookInputSchema", () => {
  test("messages d'erreur en français", () => {
    const result = BookInputSchema.safeParse({ isbn: "", title: " ", author: "", genre: "x", year: NaN });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = z.flattenError(result.error).fieldErrors;
    expect(errors.title).toEqual(["Titre obligatoire"]);
    expect(errors.author).toEqual(["Auteur obligatoire"]);
    expect(errors.isbn?.[0]).toBe("L'ISBN compte 13 chiffres");
    expect(errors.genre).toEqual(["Genre inconnu"]);
    expect(errors.year).toEqual(["Année obligatoire"]);
  });

  test("clé de contrôle invalide", () => {
    const result = BookInputSchema.safeParse({
      isbn: "9782253063338",
      title: "Les Fourmis",
      author: "Bernard Werber",
      genre: "roman",
      year: 1991,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(z.flattenError(result.error).fieldErrors.isbn).toEqual(["Clé de contrôle invalide"]);
    }
  });
});
