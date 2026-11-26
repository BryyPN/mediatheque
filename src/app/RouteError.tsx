import { Link, isRouteErrorResponse, useRouteError } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="grid gap-2 p-6">
        <h1 className="text-2xl font-bold">Page introuvable</h1>
        <p>{String(error.data)}</p>
        <Link to="/catalogue" className="text-primary underline">
          Retour au catalogue
        </Link>
      </div>
    );
  }
  const message = error instanceof Error ? error.message : "Une erreur est survenue.";
  return (
    <div className="p-6">
      <ErrorView message={message} />
    </div>
  );
}
