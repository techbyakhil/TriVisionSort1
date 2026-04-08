import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { Auth } from "./pages/Auth";
import { DashboardLayout } from "./pages/dashboard/DashboardLayout";
import { DashboardHome } from "./pages/dashboard/DashboardHome";
import { HistoryLog } from "./pages/dashboard/HistoryLog";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/auth",
    Component: Auth,
  },
  {
    path: "/dashboard",
    Component: DashboardLayout,
    children: [
      {
        index: true,
        Component: DashboardHome,
      },
      {
        path: "history",
        Component: HistoryLog,
      },
    ],
  },
]);
