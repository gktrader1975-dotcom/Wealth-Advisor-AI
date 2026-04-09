import { useGetMarketSummary, useGetMarketAssets } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function MarketOverview() {
  const { data: summary, isLoading: summaryLoading } = useGetMarketSummary();
  const { data: assets, isLoading: assetsLoading } = useGetMarketAssets();

  if (summaryLoading || assetsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">MARKET OVERVIEW_</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 w-full lg:col-span-2" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!summary || !assets) {
    return <div>No market data available.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">MARKET OVERVIEW_</h1>
          <p className="text-sm text-muted-foreground mt-1">Live indices, economic indicators, and tracked assets</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground font-mono">MARKET SENTIMENT</div>
          <div className={`text-lg font-bold uppercase tracking-widest ${summary.sentiment === 'bullish' ? 'text-success' : summary.sentiment === 'bearish' ? 'text-destructive' : 'text-primary'}`}>
            {summary.sentiment}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summary.indices.map((idx) => {
          const isPositive = idx.change >= 0;
          return (
            <Card key={idx.name} className="bg-card/50 border-border">
              <CardContent className="pt-6">
                <div className="text-sm font-medium text-muted-foreground mb-2">{idx.name}</div>
                <div className="text-2xl font-bold font-mono">{idx.value.toLocaleString()}</div>
                <div className={`flex items-center text-sm mt-1 ${isPositive ? 'text-success' : 'text-destructive'}`}>
                  {isPositive ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                  <span>{isPositive ? '+' : ''}{idx.change.toLocaleString()} ({formatPercent(idx.changePercent)})</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">TRACKED ASSETS</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-y border-border">
                  <tr>
                    <th className="px-4 py-3 font-mono">TICKER</th>
                    <th className="px-4 py-3 font-mono">ASSET</th>
                    <th className="px-4 py-3 font-mono text-right">PRICE</th>
                    <th className="px-4 py-3 font-mono text-right">CHANGE</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((asset) => {
                    const isPositive = asset.change >= 0;
                    return (
                      <tr key={asset.ticker} className="border-b border-border/50 hover:bg-muted/20">
                        <td className="px-4 py-3 font-bold">{asset.ticker}</td>
                        <td className="px-4 py-3">
                          <div>{asset.name}</div>
                          <div className="text-xs text-muted-foreground uppercase">{asset.assetType} &middot; {asset.sector || 'N/A'}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-right">{formatCurrency(asset.price)}</td>
                        <td className={`px-4 py-3 font-mono text-right ${isPositive ? 'text-success' : 'text-destructive'}`}>
                          {isPositive ? '+' : ''}{formatCurrency(asset.change)}
                          <br />
                          <span className="text-xs opacity-80">{isPositive ? '+' : ''}{formatPercent(asset.changePercent)}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">ECONOMIC INDICATORS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {summary.economicIndicators.map((ind) => (
                  <div key={ind.name} className="flex items-center justify-between border-b border-border/50 pb-3 last:border-0 last:pb-0">
                    <div>
                      <div className="font-medium text-sm">{ind.name}</div>
                      <div className="text-xs text-muted-foreground">{ind.description}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold font-mono">{ind.value}</div>
                      <div className="text-xs text-muted-foreground flex items-center justify-end mt-1">
                        {ind.trend === 'up' && <TrendingUp className="h-3 w-3 text-success mr-1" />}
                        {ind.trend === 'down' && <TrendingDown className="h-3 w-3 text-destructive mr-1" />}
                        {ind.trend === 'stable' && <Minus className="h-3 w-3 text-primary mr-1" />}
                        <span className="uppercase">{ind.trend}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">MARKET NEWS</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 list-disc list-outside ml-4 text-sm text-muted-foreground">
                {summary.marketNews.map((news, i) => (
                  <li key={i}>{news}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
