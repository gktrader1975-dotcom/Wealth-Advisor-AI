import { useListPortfolios, useCreatePortfolio, useDeletePortfolio } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Briefcase, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListPortfoliosQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link } from "wouter";
import { formatCurrency } from "@/lib/utils";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional().nullable(),
  currency: z.string().default("USD"),
});

export default function Portfolios() {
  const { data: portfolios, isLoading } = useListPortfolios();
  const deletePortfolio = useDeletePortfolio();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this portfolio?")) return;
    
    deletePortfolio.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Portfolio deleted successfully" });
        queryClient.invalidateQueries({ queryKey: getListPortfoliosQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed to delete portfolio", description: err.error, variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">PORTFOLIOS_</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">PORTFOLIOS_</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage investment portfolios and holdings</p>
        </div>
        <CreatePortfolioDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      {portfolios?.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <Briefcase className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No portfolios found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1">
              Create a portfolio to start tracking assets and performance.
            </p>
            <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              CREATE PORTFOLIO
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolios?.map((portfolio) => (
            <Card key={portfolio.id} className="bg-card border-border hover:border-primary/50 transition-colors group relative">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => handleDelete(portfolio.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center text-lg">
                  <Link href={`/portfolios/${portfolio.id}`} className="hover:underline underline-offset-4 decoration-primary cursor-pointer">
                    {portfolio.name}
                  </Link>
                </CardTitle>
                <CardDescription className="text-xs font-mono">
                  {portfolio.description || "No description"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mt-4 pb-4 border-b border-border/50">
                  <div className="text-xs text-muted-foreground font-mono mb-1">TOTAL VALUE</div>
                  <div className="text-2xl font-bold font-mono">{formatCurrency(portfolio.totalValue, portfolio.currency)}</div>
                </div>
                <div className="mt-4">
                  <Link href={`/portfolios/${portfolio.id}`}>
                    <Button variant="outline" className="w-full text-xs font-mono">MANAGE HOLDINGS &rarr;</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CreatePortfolioDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const createPortfolio = useCreatePortfolio();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      currency: "USD",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createPortfolio.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Portfolio created successfully" });
        queryClient.invalidateQueries({ queryKey: getListPortfoliosQueryKey() });
        form.reset();
        onOpenChange(false);
      },
      onError: (err) => {
        toast({ title: "Failed to create portfolio", description: err.error, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          NEW PORTFOLIO
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>CREATE PORTFOLIO</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">PORTFOLIO NAME</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Retirement Core" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">DESCRIPTION</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Long term equity holdings" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">BASE CURRENCY</FormLabel>
                  <FormControl>
                    <Input placeholder="USD" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={createPortfolio.isPending}>
                {createPortfolio.isPending ? "CREATING..." : "CREATE PORTFOLIO"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
