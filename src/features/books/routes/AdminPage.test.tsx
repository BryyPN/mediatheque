import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

async function openForm(user: ReturnType<typeof renderApp>["user"]) {
  await user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  return screen.findByRole("dialog", { name: "Nouveau livre" });
}

async function fill(
  user: ReturnType<typeof renderApp>["user"],
  values: { title: string; author: string; isbn: string; year: string },
) {
  await user.type(screen.getByLabelText("Titre"), values.title);
  await user.type(screen.getByLabelText("Auteur"), values.author);
  await user.type(screen.getByLabelText("ISBN"), values.isbn);
  await user.type(screen.getByLabelText("Année"), values.year);
  await user.click(screen.getByRole("button", { name: "Ajouter" }));
}

test("un lecteur est redirigé vers le catalogue", async () => {
  renderApp("/admin", { user: lea });
  expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Administration" })).not.toBeInTheDocument();
});

test("champs invalides", async () => {
  const { user } = renderApp("/admin", { user: admin });
  await openForm(user);
  await user.click(screen.getByRole("button", { name: "Ajouter" }));

  expect(await screen.findByText("Titre obligatoire")).toBeInTheDocument();
  expect(screen.getByText("Auteur obligatoire")).toBeInTheDocument();
  expect(screen.getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
  expect(screen.getByText("Année obligatoire")).toBeInTheDocument();
});

test("ISBN déjà présent", async () => {
  const { user } = renderApp("/admin", { user: admin });
  await openForm(user);
  await fill(user, { title: "Doublon", author: "Quelqu'un", isbn: "9782625276015", year: "1965" });

  expect(await screen.findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
});

test("création réussie : ouvre la fiche", async () => {
  const { user, router } = renderApp("/admin", { user: admin });
  await openForm(user);
  await fill(user, {
    title: "Les Fourmis",
    author: "Bernard Werber",
    isbn: "9782253063339",
    year: "1991",
  });

  expect(await screen.findByRole("heading", { name: "Les Fourmis" })).toBeInTheDocument();
  expect(router.state.location.pathname).toMatch(/^\/catalogue\/\d+$/);
});
