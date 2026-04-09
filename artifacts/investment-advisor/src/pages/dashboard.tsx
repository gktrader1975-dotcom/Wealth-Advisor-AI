import { Link } from "wouter";
import { useGetDashboardOverview } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpRight, ArrowDownRight, Activity, TrendingUp, Briefcase } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function Dashboard() {
  const { data: overview, isLoading } = useGetDashboardOverview();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">DASHBOARD_</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!overview) {
    return <div>No data available</div>;
  }

  const isPositive = overview.totalGainLoss >= 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">DASHBOARD_</h1>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">MARKET SENTIMENT:</span>
          <span className={overview.marketSentiment === "bullish" ? "text-success font-bold" : overview.marketSentiment === "bearish" ? "text-destructive font-bold" : "text-primary font-bold"}>
            {overview.marketSentiment.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">TOTAL VALUE</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{formatCurrency(overview.totalPortfoliosValue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Across {overview.totalPortfolios} portfolios</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">TOTAL RETURN</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold font-mono flex items-center gap-1 ${isPositive ? 'text-success' : 'text-destructive'}`}>
              {isPositive ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
              {formatCurrency(Math.abs(overview.totalGainLoss))}
            </div>
            <p className={`text-xs mt-1 ${isPositive ? 'text-success/70' : 'text-destructive/70'}`}>
              {isPositive ? '+' : '-'}{formatPercent(Math.abs(overview.totalGainLossPercent))}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">TOTAL HOLDINGS</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{overview.totalHoldings}</div>
            <p className="text-xs text-muted-foreground mt-1">Tracked assets</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">TOP GAINERS</CardTitle>
            <CardDescription>Best performing assets across portfolios</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {overview.topGainers.length > 0 ? (
                overview.topGainers.map((holding) => {
                  const pl = (holding.currentPrice - holding.purchasePrice) / holding.purchasePrice * 100;
                  return (
                    <div key={holding.id} className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0">
                      <div>
                        <div className="font-bold">{holding.ticker}</div>
                        <div className="text-xs text-muted-foreground">{holding.name}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-sm">{formatCurrency(holding.currentPrice)}</div>
                        <div className="text-xs font-bold text-success">+{formatPercent(pl)}</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-sm text-muted-foreground py-4 text-center">No active holdings to display.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">RECENT AI RECOMMENDATIONS</CardTitle>
            <CardDescription>Latest investment strategies generated</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {overview.recentRecommendations.length > 0 ? (
                overview.recentRecommendations.map((rec) => (
                  <Link key={rec.id} href={`/recommendations/${rec.id}`}>
                    <div className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0 cursor-pointer group hover:bg-muted/50 p-2 -mx-2 rounded-sm transition-colors">
                      <div className="max-w-[70%]">
                        <div className="font-medium text-sm truncate">{rec.summary}</div>
                        <div className="text-xs text-muted-foreground mt-1 line-clamp-1">{rec.rationale}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono text-muted-foreground">SCORE: <span className="text-primary font-bold">{rec.riskScore}</span></div>
                        <div className="text-xs text-primary/70 mt-1">VIEW &rarr;</div>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-sm text-muted-foreground py-4 text-center">No recent recommendations.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
