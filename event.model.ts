import { Schema, model, type Document, type Types } from "mongoose";

export interface EventDoc extends Document {
  title: string;
  description: string;
  communityId?: string;
  startsAt: Date;
  endsAt: Date;
  location: string;
  capacity: number;
  rsvpCount: number;
  attendeeIds: Types.ObjectId[];
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<EventDoc>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    communityId: { type: String, index: true },
    startsAt: { type: Date, required: true, index: true },
    endsAt: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    rsvpCount: { type: Number, default: 0, min: 0 },
    attendeeIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const EventModel = model<EventDoc>("Event", eventSchema);
