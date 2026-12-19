import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="blueprint-bg flex min-h-screen items-center justify-center bg-background p-6">
      <SignIn />
    </main>
  );
}
