
import WorkspaceHeader from "@/components/custom/WorkspaceHeader";
import { auth } from "@clerk/nextjs/server";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await auth.protect();

  return (
    <>
      <WorkspaceHeader />
      <main>{children}</main>
    </>
  );
}
