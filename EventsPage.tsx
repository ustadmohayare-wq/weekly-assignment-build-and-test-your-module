import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listEvents, type EventItem } from "./eventsApi";

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listEvents()
      .then((items) => {
        if (active) setEvents(items);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load events.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <h1>Events</h1>
      {loading && <p role="status">Loading events...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No upcoming events.</p>}
      {!loading && !error && events.length > 0 && (
        <ul>
          {events.map((event) => (
            <li key={event._id}>
              <h2>
                <Link to={`/events/${event._id}`}>{event.title}</Link>
              </h2>
              <p>{event.location}</p>
              <p>
                {event.rsvpCount} / {event.capacity} seats reserved
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
