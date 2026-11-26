import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Panel } from "@/shared/ui/Panel";
import { BookForm } from "../components/BookForm";

export default function AdminPage() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <Panel title="Administration">
      <Button onClick={() => setOpen(true)}>Nouveau livre</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau livre</DialogTitle>
            <DialogDescription>Ajouter un livre au catalogue.</DialogDescription>
          </DialogHeader>
          <BookForm
            onCreated={(book) => {
              setOpen(false);
              void navigate(`/catalogue/${book.id}`);
            }}
          />
        </DialogContent>
      </Dialog>
    </Panel>
  );
}
