import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEvent, rsvpEvent, type EventItem } from "./eventsApi";

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getEvent(id)
      .then((item) => {
        if (active) setEvent(item);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Event not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleRsvp() {
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await rsvpEvent(id);
      setEvent(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete RSVP.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <p>
        <Link to="/events">Back to Events</Link>
      </p>
      {loading && <p role="status">Loading event...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && event && (
        <>
          <h1>{event.title}</h1>
          <p>{event.description}</p>
          <p>
            <strong>Location:</strong> {event.location}
          </p>
          <p>
            <strong>Seats:</strong> {event.rsvpCount} / {event.capacity}
          </p>
          <button
            type="button"
            disabled={busy || event.rsvpCount >= event.capacity}
            onClick={() => void handleRsvp()}
          >
            {event.rsvpCount >= event.capacity
              ? "Event Full"
              : busy
              ? "Reserving..."
              : "RSVP"}
          </button>
        </>
      )}
    </section>
  );
}
