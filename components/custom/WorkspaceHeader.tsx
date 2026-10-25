
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";

export default function WorkspaceHeader() {
  return (
    <header className="flex w-full items-center justify-between border-b px-6 py-4">
      {/* Logo */}
      <Image
        src="/logo.svg"
        alt="Logo"
        width={40}
        height={40}
      />

      {/* Menu Options */}
      <ul className="flex items-center gap-8">
        <li className="cursor-pointer text-gray-600 transition-all duration-300 hover:-translate-y-1 hover:text-blue-500">
          Workspace
        </li>
        <li className="cursor-pointer text-gray-600 transition-all duration-300 hover:-translate-y-1 hover:text-blue-500">
          Pricing
        </li>
        <li className="cursor-pointer text-gray-600 transition-all duration-300 hover:-translate-y-1 hover:text-blue-500">
          Support
        </li>
      </ul>

      {/* User Button */}
      <UserButton />
    </header>
  );
}
