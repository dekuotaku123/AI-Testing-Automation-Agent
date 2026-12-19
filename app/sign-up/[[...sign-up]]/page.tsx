import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="blueprint-bg flex min-h-screen items-center justify-center bg-background p-6">
      <SignUp />
    </main>
  );
}
