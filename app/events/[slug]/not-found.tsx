import { EventStatus } from "@/components/shodim/event-screen";

export default function MissingEvent() {
  return <EventStatus state="empty" retry="/" />;
}
