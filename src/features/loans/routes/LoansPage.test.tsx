import { screen, waitFor, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

function rowOf(title: string) {
  const row = screen.getByText(title).closest("li");
  if (!row) throw new Error(`Ligne introuvable : ${title}`);
  return within(row);
}

test("retour optimiste : le livre disparaît avant la réponse du serveur", async () => {
  server.use(http.patch("*/api/books/:id", () => delay("infinite")));
  const { user } = renderApp("/emprunts", { user: lea });
  await screen.findByText("Dune");

  await user.click(rowOf("Dune").getByRole("button", { name: "Rendre" }));

  await waitFor(() => expect(screen.queryByText("Dune")).not.toBeInTheDocument());
  expect(screen.getByText("Le Seigneur des anneaux")).toBeInTheDocument();
});

test("échec du retour : le livre revient", async () => {
  server.use(http.patch("*/api/books/:id", () => HttpResponse.json({}, { status: 500 })));
  const { user } = renderApp("/emprunts", { user: lea });
  await screen.findByText("Dune");

  await user.click(rowOf("Dune").getByRole("button", { name: "Rendre" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Le retour a échoué : le livre est revenu dans la liste.",
  );
  expect(await screen.findByText("Dune")).toBeInTheDocument();
});

test("un livre en retard est signalé", async () => {
  renderApp("/emprunts", { user: lea });
  await screen.findByText("Le Seigneur des anneaux");
  expect(rowOf("Le Seigneur des anneaux").getByText(/En retard/)).toBeInTheDocument();
});
