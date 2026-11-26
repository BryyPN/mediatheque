import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { HttpError } from "@/shared/api/http";
import { Field } from "@/shared/ui/Field";
import { Button } from "@/shared/ui/button";
import { useCreateBook } from "../api/mutations";
import { BookInputSchema, GENRE_LABELS, GENRES, type Book, type BookInput } from "../api/schemas";

const controlClass = "rounded-md border bg-background px-2 py-1";

export function BookForm({ onCreated }: { onCreated: (book: Book) => void }) {
  const createBook = useCreateBook();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema),
    defaultValues: { genre: "roman" },
  });

  async function onSubmit(input: BookInput) {
    try {
      const book = await createBook.mutateAsync(input);
      onCreated(book);
    } catch (error) {
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" });
      } else {
        setError("root", { message: "L'enregistrement a échoué, réessayez." });
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
      <Field label="Titre" error={errors.title?.message}>
        {(props) => <input {...props} className={controlClass} {...register("title")} />}
      </Field>
      <Field label="Auteur" error={errors.author?.message}>
        {(props) => <input {...props} className={controlClass} {...register("author")} />}
      </Field>
      <Field label="ISBN" error={errors.isbn?.message}>
        {(props) => (
          <input {...props} inputMode="numeric" className={controlClass} {...register("isbn")} />
        )}
      </Field>
      <Field label="Année" error={errors.year?.message}>
        {(props) => (
          <input
            {...props}
            type="number"
            className={controlClass}
            {...register("year", { valueAsNumber: true })}
          />
        )}
      </Field>
      <Field label="Genre" error={errors.genre?.message}>
        {(props) => (
          <select {...props} className={controlClass} {...register("genre")}>
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {GENRE_LABELS[genre]}
              </option>
            ))}
          </select>
        )}
      </Field>
      {errors.root && (
        <p role="alert" className="text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enregistrement…" : "Ajouter"}
      </Button>
    </form>
  );
}
