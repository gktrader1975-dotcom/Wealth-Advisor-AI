import { useRoute } from "wouter";
import { 
  useGetPortfolio, 
  useAnalyzePortfolio, 
  useDeletePortfolio,
  useAddHolding,
  useUpdateHolding,
  useDeleteHolding
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Plus, Trash2, TrendingUp, TrendingDown, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetPortfolioQueryKey, getAnalyzePortfolioQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const holdingSchema = z.object({
  ticker: z.string().min(1, "Ticker is required"),
  name: z.string().min(1, "Name is required"),
  assetType: z.enum(["stock", "etf", "bond", "crypto", "commodity", "real_estate", "cash"]),
  quantity: z.coerce.number().min(0.0001, "Quantity must be positive"),
  purchasePrice: z.coerce.number().min(0, "Purchase price cannot be negative"),
  currentPrice: z.coerce.number().min(0, "Current price cannot be negative"),
  sector: z.string().optional().nullable(),
});

export default function PortfolioDetail() {
  const [, params] = useRoute("/portfolios/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: portfolio, isLoading: portfolioLoading } = useGetPortfolio(id, { query: { enabled: !!id } });
  const { data: analysis, isLoading: analysisLoading } = useAnalyzePortfolio(id, { query: { enabled: !!id } });
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const deleteHolding = useDeleteHolding();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDeleteHolding = async (holdingId: number) => {
    if (!confirm("Remove this holding?")) return;
    deleteHolding.mutate({ id: holdingId }, {
      onSuccess: () => {
        toast({ title: "Holding removed" });
        queryClient.invalidateQueries({ queryKey: getGetPortfolioQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getAnalyzePortfolioQueryKey(id) });
      },
      onError: (err) => toast({ title: "Error", description: err.error, variant: "destructive" })
    });
  };

  if (portfolioLoading || analysisLoading) {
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

  if (!portfolio || !analysis) {
    return <div>Portfolio not found</div>;
  }

  const isPositive = analysis.totalGainLoss >= 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight uppercase">{portfolio.name}</h1>
          <p className="text-sm text-muted-foreground font-mono mt-1">{portfolio.description || "NO DESCRIPTION"}</p>
        </div>
        <AddHoldingDialog portfolioId={id} open={isAddOpen} onOpenChange={setIsAddOpen} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">TOTAL VALUE</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{formatCurrency(analysis.totalValue, portfolio.currency)}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">TOTAL GAIN/LOSS</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold font-mono flex items-center ${isPositive ? 'text-success' : 'text-destructive'}`}>
              {isPositive ? '+' : ''}{formatCurrency(analysis.totalGainLoss, portfolio.currency)}
            </div>
            <div className={`text-sm mt-1 font-mono ${isPositive ? 'text-success/80' : 'text-destructive/80'}`}>
              {isPositive ? '+' : ''}{formatPercent(analysis.totalGainLossPercent)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">RISK SCORE</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{analysis.riskScore} / 100</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">DIVERSIFICATION</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{analysis.diversificationScore} / 100</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-mono">ASSET ALLOCATION</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {analysis.assetTypeAllocation.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analysis.assetTypeAllocation}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="category"
                    >
                      {analysis.assetTypeAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: number) => formatCurrency(value, portfolio.currency)}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-mono">NO DATA</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-mono">SECTOR ALLOCATION</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {analysis.sectorAllocation.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analysis.sectorAllocation}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="category"
                    >
                      {analysis.sectorAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value: number) => formatCurrency(value, portfolio.currency)}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm font-mono">NO DATA</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-mono">HOLDINGS</CardTitle>
        </CardHeader>
        <CardContent>
          {portfolio.holdings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground font-mono text-sm">
              NO HOLDINGS. ADD ASSETS TO BEGIN TRACKING.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-y border-border">
                  <tr>
                    <th className="px-4 py-3 font-mono">ASSET</th>
                    <th className="px-4 py-3 font-mono text-right">QTY</th>
                    <th className="px-4 py-3 font-mono text-right">PRICE</th>
                    <th className="px-4 py-3 font-mono text-right">VALUE</th>
                    <th className="px-4 py-3 font-mono text-right">GAIN/LOSS</th>
                    <th className="px-4 py-3 font-mono text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.holdings.map((holding) => {
                    const value = holding.quantity * holding.currentPrice;
                    const costBasis = holding.quantity * holding.purchasePrice;
                    const pl = value - costBasis;
                    const plPercent = (pl / costBasis) * 100;
                    const isPlPositive = pl >= 0;

                    return (
                      <tr key={holding.id} className="border-b border-border/50 hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="font-bold font-mono">{holding.ticker}</div>
                          <div className="text-xs text-muted-foreground">{holding.name} &middot; {holding.assetType}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-right">{holding.quantity}</td>
                        <td className="px-4 py-3 font-mono text-right">{formatCurrency(holding.currentPrice, portfolio.currency)}</td>
                        <td className="px-4 py-3 font-mono text-right font-medium">{formatCurrency(value, portfolio.currency)}</td>
                        <td className={`px-4 py-3 font-mono text-right ${isPlPositive ? 'text-success' : 'text-destructive'}`}>
                          {isPlPositive ? '+' : ''}{formatCurrency(pl, portfolio.currency)}
                          <br/>
                          <span className="text-xs opacity-80">{isPlPositive ? '+' : ''}{formatPercent(plPercent)}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => handleDeleteHolding(holding.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AddHoldingDialog({ portfolioId, open, onOpenChange }: { portfolioId: number, open: boolean, onOpenChange: (open: boolean) => void }) {
  const addHolding = useAddHolding(portfolioId);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof holdingSchema>>({
    resolver: zodResolver(holdingSchema),
    defaultValues: {
      ticker: "",
      name: "",
      assetType: "stock",
      quantity: 1,
      purchasePrice: 0,
      currentPrice: 0,
      sector: "",
    },
  });

  const onSubmit = (values: z.infer<typeof holdingSchema>) => {
    addHolding.mutate({ id: portfolioId, data: values as any }, {
      onSuccess: () => {
        toast({ title: "Holding added successfully" });
        queryClient.invalidateQueries({ queryKey: getGetPortfolioQueryKey(portfolioId) });
        queryClient.invalidateQueries({ queryKey: getAnalyzePortfolioQueryKey(portfolioId) });
        form.reset();
        onOpenChange(false);
      },
      onError: (err) => {
        toast({ title: "Failed to add holding", description: err.error, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          ADD ASSET
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-mono">ADD ASSET TO PORTFOLIO</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="ticker"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">TICKER</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. AAPL" className="uppercase font-mono" {...field} onChange={e => field.onChange(e.target.value.toUpperCase())} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="assetType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">TYPE</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="stock">STOCK</SelectItem>
                        <SelectItem value="etf">ETF</SelectItem>
                        <SelectItem value="bond">BOND</SelectItem>
                        <SelectItem value="crypto">CRYPTO</SelectItem>
                        <SelectItem value="commodity">COMMODITY</SelectItem>
                        <SelectItem value="cash">CASH</SelectItem>
                        <SelectItem value="real_estate">REAL ESTATE</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">COMPANY / ASSET NAME</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Apple Inc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">QTY</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">COST BASIS</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currentPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">CURRENT</FormLabel>
                    <FormControl>
                      <Input type="number" step="any" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="sector"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">SECTOR (OPTIONAL)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Technology" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={addHolding.isPending}>
                {addHolding.isPending ? "ADDING..." : "ADD ASSET"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
