
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, BarChart3, Bug, Settings } from "lucide-react";

interface DashboardNavigationProps {
  currentDashboard: "main" | "parasite" | "vector" | "settings";
  onNavigate: (dashboard: "main" | "parasite" | "vector" | "settings") => void;
}

const DashboardNavigation = ({ currentDashboard, onNavigate }: DashboardNavigationProps) => {
  const dashboards = [
    { key: "main", label: "Main Dashboard", icon: BarChart3 },
    { key: "parasite", label: "Parasite Dashboard", icon: Bug },
    { key: "vector", label: "Vector Dashboard", icon: Bug },
    { key: "settings", label: "Settings", icon: Settings },
  ] as const;

  const currentLabel = dashboards.find(d => d.key === currentDashboard)?.label || "Dashboard";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center space-x-2">
          <span>{currentLabel}</span>
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {dashboards.map((dashboard) => {
          const Icon = dashboard.icon;
          return (
            <DropdownMenuItem
              key={dashboard.key}
              onClick={() => onNavigate(dashboard.key)}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <Icon className="w-4 h-4" />
              <span>{dashboard.label}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default DashboardNavigation;
