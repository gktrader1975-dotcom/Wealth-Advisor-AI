import { useRoute } from "wouter";
import { useGetRecommendation } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPercent, formatCurrency, formatDate } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Bot, AlertTriangle, Briefcase, TrendingUp, Target } from "lucide-react";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--primary))",
];

export default function RecommendationDetail() {
  const [, params] = useRoute("/recommendations/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: rec, isLoading } = useGetRecommendation(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!rec) {
    return <div>Recommendation not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight uppercase">AI STRATEGY_{rec.id}</h1>
          </div>
          <p className="text-sm text-muted-foreground font-mono mt-1">GENERATED: {formatDate(rec.createdAt)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">SUMMARY</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium">{rec.summary}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" /> EXP RETURN
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-success">{formatPercent(rec.expectedAnnualReturn)}</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono flex items-center">
              <Target className="w-4 h-4 mr-2" /> RISK SCORE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-primary">{rec.riskScore} / 100</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-mono">RATIONALE</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed">{rec.rationale}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-mono">RECOMMENDED ASSETS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-y border-border">
                    <tr>
                      <th className="px-4 py-3 font-mono w-48">ASSET</th>
                      <th className="px-4 py-3 font-mono text-right w-24">ALLOC</th>
                      <th className="px-4 py-3 font-mono text-right w-24">EXP RET</th>
                      <th className="px-4 py-3 font-mono w-24 text-center">RISK</th>
                      <th className="px-4 py-3 font-mono">RATIONALE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rec.assets.map((asset) => (
                      <tr key={asset.ticker} className="border-b border-border/50 hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="font-bold font-mono">{asset.ticker}</div>
                          <div className="text-xs text-muted-foreground uppercase">{asset.name}</div>
                          <div className="text-[10px] uppercase text-primary mt-1">{asset.assetType}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-right font-bold text-primary">{asset.allocationPercent}%</td>
                        <td className="px-4 py-3 font-mono text-right text-success">{formatPercent(asset.expectedReturn)}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-[10px] px-2 py-1 uppercase rounded-sm border ${asset.riskLevel === 'high' ? 'text-destructive border-destructive/50 bg-destructive/10' : asset.riskLevel === 'medium' ? 'text-primary border-primary/50 bg-primary/10' : 'text-success border-success/50 bg-success/10'}`}>
                            {asset.riskLevel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{asset.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg font-mono">ALLOCATION STRATEGY</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={rec.assets}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="allocationPercent"
                      nameKey="ticker"
                    >
                      {rec.assets.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: number) => [`${value}%`, 'Allocation']}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-destructive/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-destructive font-mono flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2" /> COMPLIANCE NOTE
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground leading-relaxed">{rec.complianceNote}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
