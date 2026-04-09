import { Card, CardContent } from "@/components/ui/card";
import { Terminal, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center bg-background text-foreground font-mono">
      <Card className="w-full max-w-md bg-card border-border mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <Terminal className="h-6 w-6 text-destructive" />
            <h1 className="text-xl font-bold text-destructive uppercase">SYSTEM_ERROR: 404</h1>
          </div>

          <p className="mt-4 text-sm text-muted-foreground uppercase mb-6">
            <AlertTriangle className="inline h-4 w-4 mr-2" />
            The requested module or data point could not be located in the current index.
            Please verify the endpoint and try again.
          </p>

          <div className="mt-8 border-t border-border pt-4 flex justify-end">
            <Link href="/">
              <Button variant="outline" className="font-mono text-xs uppercase">
                RETURN TO DASHBOARD
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

