
import Image from "next/image";
import { Button } from "../ui/button";
import { Link } from "lucide-react";

function EmptyWorkspace() {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <Image
        src={"/file.png"}
        alt="folder"
        width={70}
        height={70}
        className="mb-2"
      />

      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        No Repository in this workspace
      </h2>

      <p className="max-w-md text-sm leading-6 text-gray-600 dark:text-gray-400">
        Connect your Github account and add a repository to get started.
      </p>

      <Button className="mt-3 gap-2 rounded-lg px-5">
        <Link className="h-4 w-4" />
        Connect GitHub
      </Button>
    </div>
  );
}

export default EmptyWorkspace;
