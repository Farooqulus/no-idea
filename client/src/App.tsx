import { Route, Switch, useLocation } from "wouter";
import { lazy, Suspense, useEffect, useState } from "react";
import PageTransition from "./components/PageTransition";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const ModeSelect = lazy(() => import("./pages/ModeSelect"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Ideas = lazy(() => import("./pages/Ideas"));
const IdeaCreation = lazy(() => import("./pages/IdeaCreation"));
const RequirementChat = lazy(() => import("./pages/RequirementChat"));
const RequirementSummary = lazy(() => import("./pages/RequirementSummary"));
const IdeaMarket = lazy(() => import("./pages/IdeaMarket"));
const Rover = lazy(() => import("./pages/Rover"));
const Developers = lazy(() => import("./pages/Developers"));
const DeveloperProfile = lazy(() => import("./pages/DeveloperProfile"));
const Workspace = lazy(() => import("./pages/Workspace"));
const Agreements = lazy(() => import("./pages/Agreements"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Placeholder = lazy(() => import("./pages/Placeholder"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
  return (
    <PageTransition>
      <Suspense
        fallback={
          <div
            role="status"
            aria-live="polite"
            style={{
              minHeight: "100vh",
              display: "grid",
              placeItems: "center",
              background: "#0c0d0e",
              color: "#c9d2d9",
              fontFamily: "monospace",
              fontSize: "11px",
              letterSpacing: ".12em",
            }}
          >
            OPENING THE FIELD…
          </div>
        }
      >
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/login" component={Login} />
          <Route path="/mode-select" component={ModeSelect} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/ideas" component={Ideas} />
          <Route path="/ideas/new" component={IdeaCreation} />
          <Route path="/requirements/chat" component={RequirementChat} />
          <Route path="/requirements/summary" component={RequirementSummary} />
          <Route path="/idea-market" component={IdeaMarket} />
          <Route path="/discover"><Placeholder title="Discovery" /></Route>
          <Route path="/developers" component={Developers} />
          <Route path="/developers/:id" component={DeveloperProfile} />
          <Route path="/workspaces" component={Workspace} />
          <Route path="/agreements" component={Agreements} />
          <Route path="/notifications" component={Notifications} />
          <Route path="/rover" component={Rover} />
          <Route path="/profile"><Placeholder title="Profile" /></Route>
          <Route path="/settings"><Placeholder title="Settings" /></Route>
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </PageTransition>
  );
}

export function useRequireAuth() {
  const [, navigate] = useLocation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("noidea-session")) navigate("/login");
    else setReady(true);
  }, [navigate]);

  return ready;
}
