import { z } from "zod";

export type CourseSessionCapacity = Readonly<{
  capacity: number;
  reserved: number;
  sold: number;
  version: number;
}>;

export function availableCourseSeats(session: CourseSessionCapacity): number {
  return session.capacity - session.reserved - session.sold;
}

export function reserveCourseSeats(
  session: CourseSessionCapacity,
  quantity: number,
  expectedVersion: number,
): CourseSessionCapacity {
  const count = z.number().int().positive().max(20).parse(quantity);
  if (session.version !== expectedVersion) throw new Error("COURSE_SESSION_VERSION_CONFLICT");
  if (availableCourseSeats(session) < count) throw new Error("COURSE_SOLD_OUT");
  return { ...session, reserved: session.reserved + count, version: session.version + 1 };
}

export function confirmCourseSeats(
  session: CourseSessionCapacity,
  quantity: number,
  expectedVersion: number,
): CourseSessionCapacity {
  const count = z.number().int().positive().max(20).parse(quantity);
  if (session.version !== expectedVersion) throw new Error("COURSE_SESSION_VERSION_CONFLICT");
  if (session.reserved < count) throw new Error("COURSE_RESERVATION_UNDERFLOW");
  return { ...session, reserved: session.reserved - count, sold: session.sold + count, version: session.version + 1 };
}

