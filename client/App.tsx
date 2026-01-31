import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Inbound from "./pages/Inbound";
import Storage from "./pages/Storage";
import Inventory from "./pages/Inventory";
import Picking from "./pages/Picking";
import Dispatch from "./pages/Dispatch";
import Products from "./pages/Products";
import Reports from "./pages/Reports";
import Locations from "./pages/Locations";
import Users from "./pages/admin/Users";
import Audit from "./pages/admin/Audit";
import Settings from "./pages/admin/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoot() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard-home" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/inbound" element={<Inbound />} />
            <Route path="/storage" element={<Storage />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/picking" element={<Picking />} />
            <Route path="/dispatch" element={<Dispatch />} />
            <Route path="/products" element={<Products />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/locations" element={<Locations />} />
            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/audit" element={<Audit />} />
            <Route path="/admin/settings" element={<Settings />} />
            {/* Catch-all route for 404s */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<AppRoot />);
}
