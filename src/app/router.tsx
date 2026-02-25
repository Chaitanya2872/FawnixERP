import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";

// import DashboardPage from "@/modules/dashboard/page";
import InventoryPage from "@/modules/inventory/page";
import InventoryExecutiveOverview from "@/modules/inventory/components/InventoryExecutiveOverview";
import InventoryHealth from "@/modules/inventory/components/InventoryHealth";
import Transactions from "@/modules/inventory/components/Transactions";
import Orders from "@/modules/inventory/components/Orders";
import Returnable from "@/modules/inventory/components/Returnable";
// import SalesPage from "@/modules/sales/page";
// import PurchasesPage from "@/modules/purchases/page";
// import LeadsPage from "@/modules/crm/lead-management/page";
// import AccountingPage from "@/modules/accounting/page";
// import ReportsPage from "@/modules/reports/page";
// import UsersPage from "@/modules/users/page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
    //   { index: true, element: <DashboardPage /> },
      { path: "inventory", element: <Navigate to="/inventory/item-master" replace /> },
      { path: "inventory/item-master", element: <InventoryPage /> },
      { path: "inventory/executive-overview", element: <InventoryExecutiveOverview /> },
      { path: "inventory/health", element: <InventoryHealth /> },
      { path: "inventory/transactions", element: <Transactions /> },
      { path: "inventory/orders", element: <Orders/> },
      { path: "inventory/returnable", element: <Returnable/> },
    //   { path: "sales", element: <SalesPage /> },
    //   { path: "purchases", element: <PurchasesPage /> },
    //   { path: "crm/leads", element: <LeadsPage /> },
    //   { path: "accounting", element: <AccountingPage /> },
    //   { path: "reports", element: <ReportsPage /> },
    //   { path: "users", element: <UsersPage /> },
    ],
  },
]);

function InventoryComingSoon({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-slate-700">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-slate-500">This module is not wired yet.</p>
    </div>
  );
}
