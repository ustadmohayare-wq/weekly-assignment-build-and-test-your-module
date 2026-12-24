import type { PlatformModule } from "../../core/modules";

export const eventsWebModule: PlatformModule = {
  id: "events",
  label: "Events",
  path: "/events",
  enabled: true,
};

export { EventsPage } from "./EventsPage";
export { EventDetailPage } from "./EventDetailPage";
