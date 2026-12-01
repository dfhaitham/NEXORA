import { useApp } from "./context/AppContext.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import SearchPalette from "./components/SearchPalette.jsx";
import ToastHost from "./components/Toast.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Tasks from "./pages/Tasks.jsx";
import Calendar from "./pages/Calendar.jsx";
import Assistant from "./pages/Assistant.jsx";
import Statistics from "./pages/Statistics.jsx";
import Focus from "./pages/Focus.jsx";
import Settings from "./pages/Settings.jsx";
import consoleImg from "./assets/console.jpg";

const PAGES = {
  dashboard: Dashboard,
  tasks: Tasks,
  calendar: Calendar,
  assistant: Assistant,
  stats: Statistics,
  focus: Focus,
  settings: Settings,
};

export default function App() {
  const { route, t } = useApp();
  const Page = PAGES[route] || Dashboard;

  return (
    <div className="nx-viewport nx-overflow-guard relative flex w-full">
      {/* ambient console surface: machined grid + light bleed + anodized plate photo */}
      <div className="nx-photo" style={{ backgroundImage: `url(${consoleImg})` }} aria-hidden="true" />
      <div className="nx-bg" aria-hidden="true" />

      <Sidebar />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main
          id="main"
          className="nx-page-pad scroll-thin flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-5 lg:px-6"
        >
          <div key={route} className="mx-auto w-full max-w-[1500px] anim-rise">
            <Page />
            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 pb-2">
              <span className="legend">NEXORA · {t("tagline")}</span>
              <span className="num text-[10.5px] text-mute2">{t("footer_note")}</span>
            </footer>
          </div>
        </main>
      </div>

      <SearchPalette />
      <ToastHost />
    </div>
  );
}
