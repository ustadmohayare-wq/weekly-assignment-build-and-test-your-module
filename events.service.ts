import { EventModel, type EventDoc } from "./event.model";

export interface CreateEventInput {
  title: string;
  description: string;
  communityId?: string;
  startsAt: Date;
  endsAt: Date;
  location: string;
  capacity: number;
  createdBy: string;
}

export class EventsService {
  async list(communityId?: string): Promise<EventDoc[]> {
    const filter = communityId ? { communityId } : {};
    return EventModel.find(filter).sort({ startsAt: 1 }).exec();
  }

  async getById(id: string): Promise<EventDoc | null> {
    return EventModel.findById(id).exec();
  }

  async create(input: CreateEventInput): Promise<EventDoc> {
    if (input.capacity < 1) {
      throw new Error("Capacity must be at least 1");
    }
    if (input.endsAt <= input.startsAt) {
      throw new Error("End time must be after start time");
    }
    return EventModel.create({
      ...input,
      rsvpCount: 0,
      attendeeIds: [],
    });
  }

  /**
   * Atomic seat reservation to prevent double-booking or overcapacity under concurrency.
   */
  async rsvp(eventId: string, userId: string): Promise<EventDoc | null> {
    return EventModel.findOneAndUpdate(
      {
        _id: eventId,
        attendeeIds: { $ne: userId },
        $expr: { $lt: ["$rsvpCount", "$capacity"] },
      },
      {
        $addToSet: { attendeeIds: userId },
        $inc: { rsvpCount: 1 },
      },
      { new: true }
    ).exec();
  }

  async cancelRsvp(eventId: string, userId: string): Promise<EventDoc | null> {
    return EventModel.findOneAndUpdate(
      {
        _id: eventId,
        attendeeIds: userId,
        rsvpCount: { $gt: 0 },
      },
      {
        $pull: { attendeeIds: userId },
        $inc: { rsvpCount: -1 },
      },
      { new: true }
    ).exec();
  }
}

export const eventsService = new EventsService();
