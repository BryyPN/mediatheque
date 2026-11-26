import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { HttpError } from "@/shared/api/http";
import { Field } from "@/shared/ui/Field";
import { Panel } from "@/shared/ui/Panel";
import { Button } from "@/shared/ui/button";
import { login } from "../api";
import { useAuthStore } from "../store";

type FormState = { error: string | null; email: string };

// Le paramètre redirect vient de l'URL : on n'accepte qu'un chemin interne.
function safeRedirect(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/catalogue";
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Connexion…" : "Se connecter"}
    </Button>
  );
}

const controlClass = "rounded-md border bg-background px-2 py-1";

export function LoginPage() {
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));
  const navigate = useNavigate();
  const storeLogin = useAuthStore((state) => state.login);

  const [state, formAction] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const email = String(formData.get("email") ?? "");
      const password = String(formData.get("password") ?? "");
      try {
        const user = await login(email, password);
        storeLogin(user);
        await navigate(redirect, { replace: true });
        return { error: null, email };
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) {
          return { error: "E-mail ou mot de passe incorrect.", email };
        }
        return { error: "La connexion a échoué, réessayez.", email };
      }
    },
    { error: null, email: "" },
  );

  return (
    <Panel title="Connexion">
      <form action={formAction} className="grid max-w-sm gap-4">
        <Field label="E-mail">
          {(props) => (
            <input
              {...props}
              name="email"
              type="email"
              required
              defaultValue={state.email}
              className={controlClass}
            />
          )}
        </Field>
        <Field label="Mot de passe">
          {(props) => (
            <input {...props} name="password" type="password" required className={controlClass} />
          )}
        </Field>
        {state.error && (
          <p role="alert" className="text-destructive">
            {state.error}
          </p>
        )}
        <SubmitButton />
      </form>
    </Panel>
  );
}
