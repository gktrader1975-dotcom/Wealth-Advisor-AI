import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Briefcase, 
  LineChart, 
  MessageSquare, 
  PieChart, 
  ShieldAlert,
  Activity,
  Terminal
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: Activity },
  { name: "Market Overview", href: "/market", icon: LineChart },
  { name: "Portfolios", href: "/portfolios", icon: Briefcase },
  { name: "Risk Profiles", href: "/risk-profiles", icon: ShieldAlert },
  { name: "Recommendations", href: "/recommendations", icon: BarChart3 },
  { name: "AI Advisor", href: "/advisor", icon: MessageSquare },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <aside className="w-64 flex flex-col border-r border-border bg-sidebar shrink-0">
        <div className="h-14 flex items-center px-4 border-b border-border">
          <Terminal className="w-5 h-5 text-primary mr-2" />
          <span className="font-bold text-sm tracking-tight text-sidebar-foreground">ASTRAL TERMINAL</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2 text-sm rounded-sm transition-colors",
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}
              >
                <item.icon className={cn("w-4 h-4 mr-3", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border text-xs text-muted-foreground">
          <p>STATUS: <span className="text-success">ONLINE</span></p>
          <p>NODE: US-EAST-1</p>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
