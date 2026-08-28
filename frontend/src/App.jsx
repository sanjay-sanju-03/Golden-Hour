import { AppProvider, useApp } from "./context/AppContext";
import IncidentInput from "./screens/IncidentInput";
import ActNow from "./screens/ActNow";
import ReportReady from "./screens/ReportReady";
import Submission from "./screens/Submission";
import Timeline from "./screens/Timeline";

function Router() {
  const { state } = useApp();

  switch (state.screen) {
    case "input":      return <IncidentInput />;
    case "actnow":     return <ActNow />;
    case "report":     return <ReportReady />;
    case "submission": return <Submission />;
    case "timeline":   return <Timeline />;
    default:           return <IncidentInput />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  );
}
