import { Link } from "wouter";
import { useListRecommendations, useDeleteRecommendation } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, BarChart3, Bot } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListRecommendationsQueryKey } from "@workspace/api-client-react";
import { formatPercent, formatDate } from "@/lib/utils";

export default function Recommendations() {
  const { data: recommendations, isLoading } = useListRecommendations();
  const deleteRec = useDeleteRecommendation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this recommendation?")) return;
    
    deleteRec.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Recommendation deleted" });
        queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Error", description: err.error, variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">AI RECOMMENDATIONS_</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI RECOMMENDATIONS_</h1>
          <p className="text-sm text-muted-foreground mt-1">Generated investment strategies based on risk profiles</p>
        </div>
      </div>

      {recommendations?.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <Bot className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No recommendations found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1">
              Generate recommendations from the Risk Profiles page.
            </p>
            <Link href="/risk-profiles">
              <Button className="mt-4">
                VIEW RISK PROFILES
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations?.map((rec) => (
            <Card key={rec.id} className="bg-card border-border hover:border-primary/50 transition-colors group relative">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => handleDelete(rec.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardHeader className="pb-2 pr-12">
                <CardTitle className="text-lg leading-tight line-clamp-2">
                  <Link href={`/recommendations/${rec.id}`} className="hover:underline underline-offset-4 decoration-primary cursor-pointer">
                    {rec.summary}
                  </Link>
                </CardTitle>
                <CardDescription className="text-xs font-mono mt-1">
                  CREATED: {formatDate(rec.createdAt)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mt-2 text-sm">
                  <p className="text-muted-foreground line-clamp-2 text-xs">{rec.rationale}</p>
                  
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50">
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-1">RISK SCORE</div>
                      <div className="font-bold text-primary">{rec.riskScore}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-1">EXP RETURN</div>
                      <div className="font-bold text-success">{formatPercent(rec.expectedAnnualReturn)}</div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-border">
                  <Link href={`/recommendations/${rec.id}`}>
                    <Button variant="outline" className="w-full text-xs font-mono">VIEW FULL STRATEGY &rarr;</Button>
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
