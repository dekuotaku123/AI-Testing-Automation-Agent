import Image from "next/image";

function EmptyWorkspace({ connected }: { connected: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <Image src={"/file.png"} alt="folder" width={70} height={70} className="mb-2" />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">No repositories in this workspace</h2>
      <p className="max-w-md text-sm leading-6 text-gray-600 dark:text-gray-400">
        {connected
          ? "Use “Add Repository” above to pick a repository for the agent to test."
          : "Connect your GitHub account above, then add a repository to get started."}
      </p>
    </div>
  );
}

export default EmptyWorkspace;
