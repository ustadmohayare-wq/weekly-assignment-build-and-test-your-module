import { apiFetch } from "../../core/api";

export interface EventItem {
  _id: string;
  title: string;
  description: string;
  communityId?: string;
  startsAt: string;
  endsAt: string;
  location: string;
  capacity: number;
  rsvpCount: number;
}

export async function listEvents(communityId?: string): Promise<EventItem[]> {
  const qs = communityId ? `?communityId=${encodeURIComponent(communityId)}` : "";
  const data = await apiFetch<{ events: EventItem[] }>(`/api/events${qs}`);
  return data.events ?? [];
}

export async function getEvent(id: string): Promise<EventItem> {
  const data = await apiFetch<{ event: EventItem }>(`/api/events/${encodeURIComponent(id)}`);
  return data.event;
}

export async function rsvpEvent(id: string): Promise<EventItem> {
  const data = await apiFetch<{ event: EventItem }>(
    `/api/events/${encodeURIComponent(id)}/rsvp`,
    { method: "POST" }
  );
  return data.event;
}

export async function cancelRsvpEvent(id: string): Promise<EventItem> {
  const data = await apiFetch<{ event: EventItem }>(
    `/api/events/${encodeURIComponent(id)}/rsvp`,
    { method: "DELETE" }
  );
  return data.event;
}
