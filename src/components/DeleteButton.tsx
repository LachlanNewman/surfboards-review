"use client";

export function DeleteButton({ action }: { action: () => Promise<void> }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm("Delete this board and its review?")) e.preventDefault();
      }}
    >
      <button className="rounded-lg px-4 py-2 text-sm text-red-600 hover:bg-red-50">Delete</button>
    </form>
  );
}
