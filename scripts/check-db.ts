import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const file = process.argv[2] ?? "db.json";
const db: unknown = JSON.parse(readFileSync(file, "utf8"));
const books = z.object({ books: z.array(z.unknown()) }).parse(db).books;

let valid = 0;
let rejected = 0;
books.forEach((book, index) => {
  const result = BookSchema.safeParse(book);
  if (result.success) {
    valid++;
  } else {
    rejected++;
    const id = z.object({ id: z.string() }).safeParse(book);
    console.error(`Livre n°${id.success ? id.data.id : index} refusé :`);
    console.error(z.prettifyError(result.error));
  }
});
console.log(`${file} : ${valid} livres valides, ${rejected} refusés`);
