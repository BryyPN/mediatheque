import { Button } from "./button";

type Props = { message: string; onRetry?: () => void };

export function ErrorView({ message, onRetry }: Props) {
  return (
    <div role="alert" className="grid w-fit gap-2 rounded-xl border border-destructive p-4">
      <p className="text-destructive">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}
