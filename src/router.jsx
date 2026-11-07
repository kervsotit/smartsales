import RequireAuth from "./components/RequireAuth.jsx";
import Login from "./pages/Login.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Sales from "./pages/Sales.jsx";
import Products from "./pages/Products.jsx";
import Cashier from "./pages/Cashier.jsx";
import Analytics from "./pages/Analytics.jsx";
import Forecasting from "./pages/Forecasting.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";
import Transaction from "./pages/Transaction.jsx";

const routes = [
  { path: "/", Component: Login },
  {
    path: "/admin",
    Component: RequireAuth,
    children: [{
      Component: AuthLayout,
      children: [
        { index: true, Component: Dashboard },
        { path: "sales", Component: Sales },
        { path: "products", Component: Products },
        { path: "cashier", Component: Cashier },
        { path: "analytics", Component: Analytics },
        { path: "forecasting", Component: Forecasting },
        { path: "reports", Component: Reports },
        { path: "settings", Component: Settings },
        { path: "transaction", Component: Transaction },
        { path: "transaction/:saleId", Component: Transaction },
      ],
    }],
  },
];

export default routes;
