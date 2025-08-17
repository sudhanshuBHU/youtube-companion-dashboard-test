import dbConnect from './db';
import EventLog from './models/event-log.model';

type LogLevel = 'INFO' | 'WARNING' | 'ERROR';

// A centralized logger is non-negotiable for any serious application.
// If something goes wrong, you need a trail to follow.
// We're storing logs in the database so they are persistent and queryable.
export const logEvent = async (
  event: string,
  level: LogLevel,
  details: object = {}
) => {
  try {
    await dbConnect();
    await EventLog.create({ event, level, details });
  } catch (error) {
    // If the logger itself fails, we log to the console as a last resort.
    // This should never happen if your DB is configured correctly.
    console.error('CRITICAL: Failed to write to event log.', error);
    console.error('Original Event:', { event, level, details });
  }
};