import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router";
import { useCurrentUser } from "@/hooks/useAuth";
import { useTranslation } from "@/hooks/useTranslation";
import { useLogout } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  CheckCircle,
  TrendingUp,
  Menu,
  X,
  Sprout,
  ShoppingCart,
  Languages,
  LogOut,
} from "lucide-react";

interface NavItem {
  labelKey: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const farmerNavItems: NavItem[] = [
  { labelKey: "navigation.dashboard", href: "/farmer", icon: LayoutDashboard },
  {
    labelKey: "navigation.myProducts",
    href: "/farmer/products",
    icon: Package,
  },
  { labelKey: "navigation.orders", href: "/farmer/orders", icon: ShoppingBag },
];

const traderNavItems: NavItem[] = [
  { labelKey: "navigation.dashboard", href: "/trader", icon: LayoutDashboard },
  {
    labelKey: "navigation.browseProducts",
    href: "/products",
    icon: ShoppingCart,
  },
  {
    labelKey: "navigation.myOrders",
    href: "/trader/orders",
    icon: ShoppingBag,
  },
];

const adminNavItems: NavItem[] = [
  { labelKey: "navigation.dashboard", href: "/admin", icon: LayoutDashboard },
  {
    labelKey: "navigation.allOrders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    labelKey: "navigation.pendingApprovals",
    href: "/admin/approvals",
    icon: CheckCircle,
  },
  { labelKey: "navigation.users", href: "/admin/users", icon: Users },
  {
    labelKey: "navigation.analytics",
    href: "/admin/analytics",
    icon: TrendingUp,
  },
];

export function Sidebar() {
  const { data: user } = useCurrentUser();
  const { t, language, setLanguage } = useTranslation();
  const logout = useLogout();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Close sidebar on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  // Prevent body scroll when sidebar is open on mobile
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!user) return null;

  const navItems =
    user.role === "FARMER"
      ? farmerNavItems
      : user.role === "TRADER"
      ? traderNavItems
      : adminNavItems;

  const isActive = (href: string) => {
    if (href === `/${user.role.toLowerCase()}`) {
      return location.pathname === href;
    }
    return location.pathname.startsWith(href);
  };

  const toggleLanguage = () => {
    setLanguage(language === "hi" ? "en" : "hi");
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-background border rounded-md p-2.5 min-h-[44px] min-w-[44px] shadow-sm hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
        aria-label={isOpen ? t("common.cancel") : t("navigation.dashboard")}
        aria-expanded={isOpen}
        aria-controls="sidebar-navigation"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden animate-in fade-in-0 duration-300"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
          role="presentation"
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar-navigation"
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-64 border-r bg-background transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:z-auto",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Main navigation"
        aria-hidden={!isOpen && "true"}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-2 border-b px-6">
            <Sprout className="h-6 w-6" />
            <span className="font-semibold">{t("common.appName")}</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-3 min-h-[44px] text-sm font-medium transition-all duration-200",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1"
                  )}
                >
                  <Icon className="h-5 w-5 transition-transform duration-200" />
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>

          {/* User info and controls */}
          <div className="border-t p-4 space-y-3">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-muted transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label={`Switch to ${
                language === "hi" ? "English" : "Hindi"
              }`}
            >
              <span className="text-sm font-medium">
                {language === "hi" ? "हिन्दी" : "English"}
              </span>
              <Languages className="h-4 w-4" />
            </button>

            {/* User Info */}
            <div className="flex items-center gap-3 px-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t(`auth.${user.role.toLowerCase()}`)}
                </p>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-destructive"
              aria-label={t("common.logout")}
            >
              <LogOut className="h-4 w-4" />
              {t("common.logout")}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
