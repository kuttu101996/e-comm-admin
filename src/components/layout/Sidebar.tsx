import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Package, Tag, ShoppingCart, Users,
  Ticket, Truck, Crown, Globe, Mail, Settings, ChevronLeft, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/products", icon: Package, label: "Products" },
  { to: "/categories", icon: Tag, label: "Categories" },
  { to: "/orders", icon: ShoppingCart, label: "Orders" },
  { to: "/users", icon: Users, label: "Users" },
  { to: "/promo-codes", icon: Ticket, label: "Promo Codes" },
  { to: "/delivery", icon: Truck, label: "Delivery Charges" },
  { to: "/membership", icon: Crown, label: "Gold Membership" },
  { to: "/homepage", icon: Globe, label: "Homepage" },
  { to: "/newsletter", icon: Mail, label: "Newsletter" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside className={cn("relative flex flex-col bg-slate-900 text-white transition-all duration-300", collapsed ? "w-16" : "w-60")}>
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-700">
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight text-white">Caza Admin</span>
        )}
        <button
          onClick={onToggle}
          className="ml-auto rounded-md p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-700",
                isActive ? "bg-slate-700 text-white" : "text-slate-400",
              )
            }
            title={collapsed ? label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-700 p-4">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn("flex items-center gap-3 text-sm font-medium transition-colors hover:text-white", isActive ? "text-white" : "text-slate-400")
          }
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}
