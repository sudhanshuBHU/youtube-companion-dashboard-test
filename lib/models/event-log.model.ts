// /lib/models/event-log.model.ts
import mongoose, { Document, Schema, model, models } from 'mongoose';

export interface IEventLog extends Document {
    event: string;
    level: 'INFO' | 'WARNING' | 'ERROR';
    details: object;
}

const EventLogSchema = new Schema<IEventLog>(
    {
        event: { type: String, required: true },
        level: { type: String, required: true, enum: ['INFO', 'WARNING', 'ERROR'] },
        details: { type: Object }
    },
    { timestamps: true }
);

export default models.EventLog || model<IEventLog>('EventLog', EventLogSchema);