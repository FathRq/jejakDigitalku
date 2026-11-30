import { useState } from "react";
import { Logo } from "./components/ui/Icon";
import {
  AuthProvider,
  isSupabaseConfigured,
  useAuth,
} from "./context/AuthContext";
import { SessionProvider, useSession } from "./context/SessionContext";
import { POST_TEST, PRE_TEST } from "./data/questions";
import { Finish } from "./screens/Finish";
import { Home } from "./screens/Home";
import { Landing } from "./screens/Landing";
import { Login } from "./screens/Login";
import { ProfileSetup } from "./screens/ProfileSetup";
import { Report } from "./screens/Report";
import { ScenarioScreen } from "./screens/ScenarioScreen";
import { SupabaseNotConfigured } from "./screens/SupabaseNotConfigured";
import { Survey } from "./screens/Survey";
import { TestScreen } from "./screens/TestScreen";

function ScreenRouter() {
  const { step, completePreTest, completePostTest, preTest } = useSession();

  switch (step) {
    case "pretest":
      return <TestScreen mode="pre" questions={PRE_TEST} onComplete={completePreTest} />;
    case "profile":
      return <ProfileSetup />;
    case "home":
      return <Home />;
    case "scenario":
      return <ScenarioScreen />;
    case "report":
      return <Report />;
    case "posttest":
      return (
        <TestScreen
          mode="post"
          questions={POST_TEST}
          onComplete={completePostTest}
          compareScore={preTest.score}
        />
      );
    case "survey":
      return <Survey />;
    case "finish":
      return <Finish />;
    case "landing":
    default:
      return <Landing />;
  }
}

function LoadingScreen() {
  return (
    <div className="grid min-h-svh place-items-center bg-canvas">
      <div className="flex flex-col items-center gap-3">
        <Logo size={44} />
        <p className="text-sm font-semibold text-muted">Memuat…</p>
      </div>
    </div>
  );
}

/**
 * Auth gate (ported from main's RequireAuth pattern): without an active
 * Supabase session the app shows the public landing or the login/registration
 * screen. With a session, the normal session flow runs (landing → pre-test →
 * …). The session flow itself is unchanged.
 */
function AuthGate() {
  const { session, loading } = useAuth();
  const [view, setView] = useState("landing"); // "landing" | "login" | "register"

  if (!isSupabaseConfigured) return <SupabaseNotConfigured />;
  if (loading) return <LoadingScreen />;

  if (!session) {
    if (view === "login" || view === "register") {
      return (
        <Login
          mode={view}
          onSwitchMode={setView}
          onBack={() => setView("landing")}
        />
      );
    }
    return <Landing onRequireAuth={setView} />;
  }

  return <ScreenRouter />;
}

export default function App() {
  return (
    <AuthProvider>
      <SessionProvider>
        <AuthGate />
      </SessionProvider>
    </AuthProvider>
  );
}
