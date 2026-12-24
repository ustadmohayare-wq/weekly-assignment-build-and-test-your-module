export interface ModuleManifest {
  id: string;
  name: string;
  basePath: string;
  featureFlag: string;
  description: string;
  dependsOn: string[];
  emits: string[];
  listensTo: string[];
}

export const eventsManifest: ModuleManifest = {
  id: "events",
  name: "Events",
  basePath: "/api/events",
  featureFlag: "ENABLE_EVENTS_MODULE",
  description: "Community events creation, listing, and atomic RSVP management.",
  dependsOn: ["core.auth", "core.communities"],
  emits: ["event.created", "event.rsvp.created", "event.rsvp.cancelled"],
  listensTo: ["community.deleted"],
};

export function isEventsModuleEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const val = env[eventsManifest.featureFlag];
  return val === undefined ? true : val.toLowerCase() === "true";
}
