import express from "express";
import request from "supertest";
import { createEventsRouter } from "./events.routes";
import { eventsService } from "./events.service";

describe("Events API e2e tests", () => {
  function buildApp(user?: { id: string; role?: string }) {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      if (user) {
        (req as express.Request & { user?: { id: string; role?: string } }).user = user;
      }
      next();
    });
    app.use("/api/events", createEventsRouter());
    return app;
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("rejects unauthenticated event creation with 401", async () => {
    const app = buildApp();
    const res = await request(app).post("/api/events").send({ title: "Demo" });
    expect(res.status).toBe(401);
  });

  it("returns 409 when RSVP fails capacity or duplicate guard", async () => {
    jest.spyOn(eventsService, "rsvp").mockResolvedValue(null);
    const app = buildApp({ id: "user-1" });
    const res = await request(app).post("/api/events/ev-full/rsvp");
    expect(res.status).toBe(409);
  });

  it("returns 200 when RSVP succeeds", async () => {
    jest.spyOn(eventsService, "rsvp").mockResolvedValue({
      _id: "ev-1",
      title: "Workshop",
      rsvpCount: 1,
      capacity: 20,
    } as never);
    const app = buildApp({ id: "user-1" });
    const res = await request(app).post("/api/events/ev-1/rsvp");
    expect(res.status).toBe(200);
    expect(res.body.event.rsvpCount).toBe(1);
  });
});
