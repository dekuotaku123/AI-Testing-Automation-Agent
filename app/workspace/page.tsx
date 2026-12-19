import { Suspense } from "react";
import WorkspaceBody from "@/components/custom/WorkspaceBody";

export default function WorkspacePage() {
  return (
    <div className="mx-auto max-w-4xl p-10">
      <Suspense>
        <WorkspaceBody />
      </Suspense>
    </div>
  );
}
