import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowBook, createBook, returnBook } from "./books";
import { bookQueries } from "./queries";
import type { Book } from "./schemas";

export function useBorrowBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) => borrowBook(id, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useReturnBook(userId: string) {
  const queryClient = useQueryClient();
  const key = bookQueries.borrowedBy(userId).queryKey;
  return useMutation({
    mutationFn: (id: string) => returnBook(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Book[]>(key);
      queryClient.setQueryData<Book[]>(key, (books) => books?.filter((book) => book.id !== id));
      return { previous };
    },
    onError: (_error, _id, context) => {
      queryClient.setQueryData(key, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBook,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: bookQueries.all() }),
  });
}
