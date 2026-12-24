import { Router, type Request, type Response } from "express";
import { eventsService } from "./events.service";

interface AuthedRequest extends Request {
  user?: { id: string; role?: string };
}

export function createEventsRouter(): Router {
  const router = Router();

  router.get("/", async (req: Request, res: Response) => {
    const communityId =
      typeof req.query.communityId === "string" ? req.query.communityId : undefined;
    const events = await eventsService.list(communityId);
    return res.json({ events });
  });

  router.get("/:id", async (req: Request, res: Response) => {
    const event = await eventsService.getById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    return res.json({ event });
  });

  router.post("/", async (req: AuthedRequest, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    try {
      const event = await eventsService.create({
        title: req.body.title,
        description: req.body.description,
        communityId: req.body.communityId,
        startsAt: new Date(req.body.startsAt),
        endsAt: new Date(req.body.endsAt),
        location: req.body.location,
        capacity: Number(req.body.capacity),
        createdBy: userId,
      });
      return res.status(201).json({ event });
    } catch (err) {
      return res.status(400).json({
        message: err instanceof Error ? err.message : "Invalid event payload",
      });
    }
  });

  router.post("/:id/rsvp", async (req: AuthedRequest, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const event = await eventsService.rsvp(req.params.id, userId);
    if (!event) {
      return res.status(409).json({
        message: "Event is full, not found, or already RSVPed.",
      });
    }
    return res.json({ event });
  });

  router.delete("/:id/rsvp", async (req: AuthedRequest, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const event = await eventsService.cancelRsvp(req.params.id, userId);
    if (!event) {
      return res.status(404).json({ message: "RSVP not found" });
    }
    return res.json({ event });
  });

  return router;
}
