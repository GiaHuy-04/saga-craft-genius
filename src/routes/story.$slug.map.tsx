import { createFileRoute } from "@tanstack/react-router";
import { WorldMapView } from "@/components/WorldMapView";

export const Route = createFileRoute("/story/$slug/map")({
  component: () => (
    <div className="h-full">
      <WorldMapView />
    </div>
  ),
});
