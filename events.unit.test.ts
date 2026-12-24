import { EventModel } from "./event.model";
import { EventsService } from "./events.service";

describe("EventsService unit tests", () => {
  const service = new EventsService();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("rejects events where endsAt is before or equal to startsAt", async () => {
    const start = new Date("2027-01-10T12:00:00.000Z");
    await expect(
      service.create({
        title: "Invalid Window",
        description: "Test",
        startsAt: start,
        endsAt: start,
        location: "Hall A",
        capacity: 10,
        createdBy: "user-1",
      })
    ).rejects.toThrow("End time must be after start time");
  });

  it("rejects events with capacity less than 1", async () => {
    await expect(
      service.create({
        title: "Zero Capacity",
        description: "Test",
        startsAt: new Date("2027-01-10T10:00:00.000Z"),
        endsAt: new Date("2027-01-10T11:00:00.000Z"),
        location: "Hall A",
        capacity: 0,
        createdBy: "user-1",
      })
    ).rejects.toThrow("Capacity must be at least 1");
  });

  it("uses an atomic conditional update for RSVP to prevent overbooking", async () => {
    const execMock = jest.fn().mockResolvedValue({ _id: "ev-1", rsvpCount: 1 });
    const spy = jest.spyOn(EventModel, "findOneAndUpdate").mockReturnValue({
      exec: execMock,
    } as never);

    const result = await service.rsvp("ev-1", "user-1");

    expect(spy).toHaveBeenCalledWith(
      {
        _id: "ev-1",
        attendeeIds: { $ne: "user-1" },
        $expr: { $lt: ["$rsvpCount", "$capacity"] },
      },
      {
        $addToSet: { attendeeIds: "user-1" },
        $inc: { rsvpCount: 1 },
      },
      { new: true }
    );
    expect(result).toEqual({ _id: "ev-1", rsvpCount: 1 });
  });
});
