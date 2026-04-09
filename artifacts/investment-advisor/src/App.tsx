import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import MarketOverview from "@/pages/market";
import Portfolios from "@/pages/portfolios";
import PortfolioDetail from "@/pages/portfolio-detail";
import RiskProfiles from "@/pages/risk-profiles";
import RiskProfileDetail from "@/pages/risk-profile-detail";
import Recommendations from "@/pages/recommendations";
import RecommendationDetail from "@/pages/recommendation-detail";
import Advisor from "@/pages/advisor";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/market" component={MarketOverview} />
        <Route path="/portfolios" component={Portfolios} />
        <Route path="/portfolios/:id" component={PortfolioDetail} />
        <Route path="/risk-profiles" component={RiskProfiles} />
        <Route path="/risk-profiles/:id" component={RiskProfileDetail} />
        <Route path="/recommendations" component={Recommendations} />
        <Route path="/recommendations/:id" component={RecommendationDetail} />
        <Route path="/advisor" component={Advisor} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
