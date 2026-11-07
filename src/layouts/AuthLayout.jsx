import { Outlet } from 'react-router-dom';
import Navigation from '../components/ui/Navigation';
import './index.css'
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import Button from '../components/ui/Buttons.jsx';
const ROUTES = [
    { name: "Dashboard", route: "/admin" },
    { name: "Sales", route: "/admin/sales" },
    { name: "Products", route: "/admin/products" },
    { name: "Cashier", route: "/admin/cashier" },
    { name: "Analytics", route: "/admin/analytics" },
    { name: "Forecasting", route: "/admin/forecasting" },
    { name: "Reports", route: "/admin/reports" },
    { name: "Settings", route: "/admin/settings" },
    { name: "Transaction", route: "/admin/transaction" },
]
export default function Authlayout() {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  }

  return (
    <section className='layout'>
        <aside>
            <div>SmartSales</div>
            {
                ROUTES.map((route) => (
                    <Navigation key={route.route} name={route.name} route={route.route}/>
                ))
            }
            <div className="account-menu">
              <span>{user.name}</span>
              <Button text={loggingOut ? 'Signing out…' : 'Sign out'}
                className="logout-button" onClick={handleLogout} disabled={loggingOut} />
            </div>
        </aside>
        <main>
            <Outlet/>
        </main>
    </section>
  );
}
