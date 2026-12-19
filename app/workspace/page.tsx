import { Suspense } from "react";
import WorkspaceBody from "@/components/custom/WorkspaceBody";

export default function WorkspacePage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-8 sm:py-16">
      <Suspense>
        <WorkspaceBody />
      </Suspense>
    </div>
  );
}
