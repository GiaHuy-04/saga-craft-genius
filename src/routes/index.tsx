import { createFileRoute } from "@tanstack/react-router";
import { WorldMapView } from "@/components/WorldMapView";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pathfinder AI — Bản đồ thế giới truyện" },
      {
        name: "description",
        content:
          "Đọc truyện cùng AI: bản đồ thế giới, tuyến hành trình nhân vật, đồ thị quan hệ và nhận định AI cho mọi bộ truyện.",
      },
      { property: "og:title", content: "Pathfinder AI — Bản đồ thế giới truyện" },
      {
        property: "og:description",
        content:
          "Khám phá địa điểm, môn phái, hành trình nhân vật và sự kiện trong thế giới truyện với góc nhìn toàn cảnh.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return <WorldMapView />;
}
