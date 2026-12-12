import { Experience } from "@/experience/Experience";
import { JourneyProvider } from "@/experience/JourneyContext";

export default function Page() {
  return (
    <JourneyProvider>
      <Experience />
    </JourneyProvider>
  );
}
