import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileCard } from "@/components/profile/profile-card";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });
  const resumes = await prisma.resumeUpload.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" }
  });

  return (
    <AppShell>
      <div className="grid gap-6">
        {user ? <ProfileCard user={user} /> : null}
        <Card>
          <CardHeader>
            <CardTitle>Resume uploads</CardTitle>
            <CardDescription>Recent resume files used to tailor AI-generated interviews.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {resumes.length ? (
              resumes.map((resume) => (
                <div key={resume.id} className="rounded-2xl border p-4">
                  <p className="font-medium">{resume.fileName}</p>
                  <p className="text-sm text-muted-foreground">{resume.mimeType}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No resumes uploaded yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
