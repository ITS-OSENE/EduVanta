import { auth } from "@/auth";
import HolidayGreeting from "./holiday-greeting";

export default async function HolidayGreetingServer() {
  const session = await auth();
  if (!session?.user) return null;
  return <HolidayGreeting displayName={session.user.name || "Student"} />;
}
