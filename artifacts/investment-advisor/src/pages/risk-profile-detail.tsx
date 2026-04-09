import { useRoute, Link } from "wouter";
import { 
  useGetRiskProfile,
  useListPortfolios,
  useListRecommendations,
  useGenerateRecommendation
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListRecommendationsQueryKey } from "@workspace/api-client-react";
import { ShieldAlert, Briefcase, BarChart3, Bot, Zap } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function RiskProfileDetail() {
  const [, params] = useRoute("/risk-profiles/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  
  const { data: profile, isLoading: profileLoading } = useGetRiskProfile(id, { query: { enabled: !!id } });
  const { data: portfolios, isLoading: portfoliosLoading } = useListPortfolios();
  const { data: recommendations, isLoading: recommendationsLoading } = useListRecommendations();
  
  const generateRecommendation = useGenerateRecommendation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleGenerate = () => {
    generateRecommendation.mutate({ data: { riskProfileId: id } }, {
      onSuccess: (newRec) => {
        toast({ title: "Recommendation generated" });
        queryClient.invalidateQueries({ queryKey: getListRecommendationsQueryKey() });
        // Optionally redirect to the new recommendation
      },
      onError: (err) => {
        toast({ title: "Generation failed", description: err.error, variant: "destructive" });
      }
    });
  };

  if (profileLoading || portfoliosLoading || recommendationsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-64 w-full md:col-span-1" />
          <Skeleton className="h-64 w-full md:col-span-2" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div>Profile not found</div>;
  }

  const linkedPortfolios = portfolios?.filter(p => p.riskProfileId === id) || [];
  const linkedRecommendations = recommendations?.filter(r => r.riskProfileId === id) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight uppercase">{profile.name}</h1>
          </div>
          <p className="text-sm text-muted-foreground font-mono mt-1">ID: {profile.id} &middot; CREATED: {formatDate(profile.createdAt)}</p>
        </div>
        <Button onClick={handleGenerate} disabled={generateRecommendation.isPending} className="font-mono">
          {generateRecommendation.isPending ? (
            <span className="flex items-center"><Bot className="h-4 w-4 mr-2 animate-pulse" /> GENERATING...</span>
          ) : (
            <span className="flex items-center"><Zap className="h-4 w-4 mr-2" /> AI STRATEGY</span>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-mono">PARAMETERS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-xs text-muted-foreground font-mono mb-1">RISK TOLERANCE</div>
              <div className={`font-bold uppercase ${profile.riskTolerance === 'aggressive' ? 'text-destructive' : profile.riskTolerance === 'moderate' ? 'text-primary' : 'text-success'}`}>
                {profile.riskTolerance}
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">INVESTMENT HORIZON</div>
              <div className="font-medium uppercase">{profile.investmentHorizon}</div>
            </div>
            <div className="border-t border-border pt-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">EXPERIENCE LEVEL</div>
              <div className="font-medium uppercase">{profile.experienceLevel}</div>
            </div>
            <div className="border-t border-border pt-4">
              <div className="text-xs text-muted-foreground font-mono mb-1">PRIMARY GOAL</div>
              <div className="font-medium">{profile.investmentGoal}</div>
            </div>
            {(profile.annualIncome || profile.age) && (
              <div className="border-t border-border pt-4 grid grid-cols-2 gap-4">
                {profile.annualIncome && (
                  <div>
                    <div className="text-xs text-muted-foreground font-mono mb-1">INCOME</div>
                    <div className="font-medium font-mono">{formatCurrency(profile.annualIncome)}</div>
                  </div>
                )}
                {profile.age && (
                  <div>
                    <div className="text-xs text-muted-foreground font-mono mb-1">AGE</div>
                    <div className="font-medium font-mono">{profile.age}</div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-mono">LINKED PORTFOLIOS</CardTitle>
                <CardDescription>Portfolios managed under these parameters</CardDescription>
              </div>
              <Briefcase className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {linkedPortfolios.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-4 font-mono">
                  NO PORTFOLIOS LINKED TO THIS PROFILE.
                </div>
              ) : (
                <div className="space-y-2">
                  {linkedPortfolios.map((p) => (
                    <Link key={p.id} href={`/portfolios/${p.id}`}>
                      <div className="flex items-center justify-between p-3 border border-border rounded hover:border-primary/50 transition-colors cursor-pointer group">
                        <div>
                          <div className="font-bold group-hover:text-primary transition-colors">{p.name}</div>
                          <div className="text-xs text-muted-foreground font-mono mt-1">{p.description || 'No description'}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold">{formatCurrency(p.totalValue, p.currency)}</div>
                          <div className="text-xs text-primary mt-1">VIEW &rarr;</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-mono">AI RECOMMENDATIONS</CardTitle>
                <CardDescription>Strategies generated for this profile</CardDescription>
              </div>
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {linkedRecommendations.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-4 font-mono">
                  NO RECOMMENDATIONS GENERATED YET.
                </div>
              ) : (
                <div className="space-y-2">
                  {linkedRecommendations.map((r) => (
                    <Link key={r.id} href={`/recommendations/${r.id}`}>
                      <div className="flex items-center justify-between p-3 border border-border rounded hover:border-primary/50 transition-colors cursor-pointer group">
                        <div className="max-w-[70%]">
                          <div className="font-bold text-sm truncate group-hover:text-primary transition-colors">{r.summary}</div>
                          <div className="text-xs text-muted-foreground font-mono mt-1">{formatDate(r.createdAt)}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-mono text-muted-foreground">SCORE</div>
                          <div className="font-bold text-primary">{r.riskScore}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
