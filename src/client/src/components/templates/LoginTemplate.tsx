import { Logo, ThemeToggle } from "#/components/molecules";
import { LoginForm } from "#/components/organisms";
import { Card } from "@heroui/react";
import { useNavigate } from "@tanstack/react-router";

/** Full-screen login page: brand + credentials form. */
export function LoginTemplate() {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-default-50 px-4">
      {/* Soft brand glow for depth behind the card. */}
      <div className="pointer-events-none absolute -top-40 left-1/2 size-144 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="relative w-full max-w-md shadow-xl">
        <Card.Header className="flex flex-col items-center gap-4 pt-8">
          <Logo />
          <div className="flex flex-col items-center gap-1 text-center">
            <Card.Title>Admin sign in</Card.Title>
            <Card.Description>
              Enter your credentials to access the dashboard
            </Card.Description>
          </div>
        </Card.Header>
        <Card.Content className="px-8 pb-8 pt-4">
          <LoginForm onSuccess={() => navigate({ to: "/notices" })} />
        </Card.Content>
      </Card>
    </main>
  );
}
