import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/story/$slug/ai")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/admin/ai/$slug", params: { slug: params.slug } });
  },
});
