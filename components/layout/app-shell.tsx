import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Logo } from "@/components/logo";

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/interview/setup", label: "Mock Interview" },
  { href: "/history", label: "History" },
  { href: "/profile", label: "Profile" }
];

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-grid">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 rounded-3xl border bg-card/70 p-4 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div className="flex items-center justify-between gap-4">
            <Logo />
            <nav className="hidden items-center gap-2 md:flex">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-4 py-2 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={session?.user?.image ?? undefined} alt={session?.user?.name ?? "User"} />
              <AvatarFallback>{session?.user?.name?.slice(0, 1) ?? "U"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{session?.user?.name ?? "Interview candidate"}</p>
              <p className="truncate text-xs text-muted-foreground">{session?.user?.email}</p>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <Button variant="outline" size="sm" type="submit">
                Logout
              </Button>
            </form>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
