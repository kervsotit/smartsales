
import { Outlet } from 'react-router-dom';
import Navigation from '../components/ui/Navigation';
import './index.css'
const ROUTES = [
    { name: "Dashboard", route: "/admin" },
    { name: "Sales", route: "/admin/sales" },
    { name: "Products", route: "/admin/products" },
    { name: "Analytics", route: "/admin/analytics" },
    { name: "Reports", route: "/admin/reports" },
    { name: "Settings", route: "/admin/settings" },
    { name: "Transaction", route: "/admin/transaction" },
]
export default function Authlayout() {
  return (
    <section className='layout'>
        <aside>
            <div>SmartSales</div>
            {
                ROUTES.map((route) => (
                    <Navigation key={route.route} name={route.name} route={route.route}/>
                ))
            }
        </aside>
        <main>
            <Outlet/>
        </main>
    </section>
  );
}
