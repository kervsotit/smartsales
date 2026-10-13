import { createBrowserRouter } from "react-router";
import Login from "./pages/Login.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Sales from "./pages/Sales.jsx";
import Products from "./pages/Products.jsx";
import Analytics from "./pages/Analytics.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";
import Transaction from "./pages/Transaction.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/admin",
    Component: AuthLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "sales", Component: Sales },
      { path: "products", Component: Products },
      { path: "analytics", Component: Analytics },
      { path: "reports", Component: Reports },
      { path: "settings", Component: Settings },
      { path: "transaction", Component: Transaction },
    ],
  },
]);


export default router;