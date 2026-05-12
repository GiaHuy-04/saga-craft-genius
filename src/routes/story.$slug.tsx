import { createFileRoute, Outlet, notFound } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { getStory } from "@/data/stories";

export const Route = createFileRoute("/story/$slug")({
  loader: ({ params }) => {
    const story = getStory(params.slug);
    if (!story) throw notFound();
    return { story };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.story.title ?? "Truyện"} — Moonlight Archive` },
      { name: "description", content: loaderData?.story.description ?? "" },
    ],
  }),
  component: () => (
    <AppShell>
      <div className="h-full overflow-y-auto">
        <Outlet />
      </div>
    </AppShell>
  ),
  notFoundComponent: () => (
    <AppShell>
      <div className="grid h-full place-items-center text-muted-foreground">Không tìm thấy truyện.</div>
    </AppShell>
  ),
  errorComponent: ({ error }) => (
    <AppShell>
      <div className="grid h-full place-items-center text-destructive">{error.message}</div>
    </AppShell>
  ),
});
