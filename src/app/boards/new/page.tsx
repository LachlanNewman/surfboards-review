import { Suspense } from "react";
import { BoardForm } from "@/components/BoardForm";
import { EditorGate } from "@/components/EditorOnly";

export default function NewBoardPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-slate-900">Log a board</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
        <EditorGate next="/boards/new">
          <BoardForm />
        </EditorGate>
      </Suspense>
    </div>
  );
}
