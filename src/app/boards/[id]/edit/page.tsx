import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BoardForm } from "@/components/BoardForm";
import { EditorGate } from "@/components/EditorOnly";
import { getBoard } from "@/lib/queries";

export default function EditBoardPage({ params }: PageProps<"/boards/[id]/edit">) {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">Edit board</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
        <EditForm params={params} />
      </Suspense>
    </div>
  );
}

async function EditForm({ params }: { params: PageProps<"/boards/[id]/edit">["params"] }) {
  const { id } = await params;
  return (
    <EditorGate next={`/boards/${id}/edit`}>
      <Loaded id={Number(id)} />
    </EditorGate>
  );
}

async function Loaded({ id }: { id: number }) {
  const board = await getBoard(id);
  if (!board) notFound();
  return <BoardForm board={board} />;
}
