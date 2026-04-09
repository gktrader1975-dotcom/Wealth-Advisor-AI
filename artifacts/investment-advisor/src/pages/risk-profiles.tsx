import { Link } from "wouter";
import { useListRiskProfiles, useCreateRiskProfile, useDeleteRiskProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ShieldAlert, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListRiskProfilesQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  riskTolerance: z.enum(["conservative", "moderate", "aggressive"]),
  investmentHorizon: z.enum(["short", "medium", "long"]),
  investmentGoal: z.string().min(1, "Goal is required"),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  annualIncome: z.coerce.number().optional().nullable(),
  age: z.coerce.number().optional().nullable(),
});

export default function RiskProfiles() {
  const { data: profiles, isLoading } = useListRiskProfiles();
  const deleteProfile = useDeleteRiskProfile();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this risk profile?")) return;
    
    deleteProfile.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Profile deleted successfully" });
        queryClient.invalidateQueries({ queryKey: getListRiskProfilesQueryKey() });
      },
      onError: (err) => {
        toast({ title: "Failed to delete profile", description: err.error, variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">RISK PROFILES_</h1>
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
          <h1 className="text-2xl font-bold tracking-tight">RISK PROFILES_</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage client risk tolerances and investment parameters</p>
        </div>
        <CreateProfileDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      {profiles?.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <ShieldAlert className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No risk profiles found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1">
              Create a risk profile to set boundaries for portfolios and recommendations.
            </p>
            <Button className="mt-4" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              CREATE PROFILE
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {profiles?.map((profile) => (
            <Card key={profile.id} className="bg-card border-border hover:border-primary/50 transition-colors group relative">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => handleDelete(profile.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-center text-lg">
                  <Link href={`/risk-profiles/${profile.id}`} className="hover:underline underline-offset-4 decoration-primary cursor-pointer">
                    {profile.name}
                  </Link>
                </CardTitle>
                <CardDescription className="text-xs font-mono uppercase tracking-wider">
                  TOLERANCE: <span className={profile.riskTolerance === 'aggressive' ? 'text-destructive' : profile.riskTolerance === 'moderate' ? 'text-primary' : 'text-success'}>{profile.riskTolerance}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mt-4 text-sm">
                  <div className="flex justify-between border-b border-border/50 pb-1">
                    <span className="text-muted-foreground font-mono text-xs">HORIZON</span>
                    <span className="font-medium uppercase">{profile.investmentHorizon}</span>
                  </div>
                  <div className="flex justify-between border-b border-border/50 pb-1">
                    <span className="text-muted-foreground font-mono text-xs">EXPERIENCE</span>
                    <span className="font-medium uppercase">{profile.experienceLevel}</span>
                  </div>
                  <div className="flex justify-between pb-1">
                    <span className="text-muted-foreground font-mono text-xs">GOAL</span>
                    <span className="font-medium truncate max-w-[60%] text-right">{profile.investmentGoal}</span>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-border">
                  <Link href={`/risk-profiles/${profile.id}`}>
                    <Button variant="outline" className="w-full text-xs font-mono">VIEW DETAILS &rarr;</Button>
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

function CreateProfileDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const createProfile = useCreateRiskProfile();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      riskTolerance: "moderate",
      investmentHorizon: "medium",
      investmentGoal: "",
      experienceLevel: "intermediate",
      annualIncome: undefined,
      age: undefined,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createProfile.mutate({ data: values as any }, {
      onSuccess: () => {
        toast({ title: "Profile created successfully" });
        queryClient.invalidateQueries({ queryKey: getListRiskProfilesQueryKey() });
        form.reset();
        onOpenChange(false);
      },
      onError: (err) => {
        toast({ title: "Failed to create profile", description: err.error, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          NEW PROFILE
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>CREATE RISK PROFILE</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">PROFILE NAME</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Aggressive Growth Model" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="riskTolerance"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">RISK TOLERANCE</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select tolerance" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="conservative">CONSERVATIVE</SelectItem>
                        <SelectItem value="moderate">MODERATE</SelectItem>
                        <SelectItem value="aggressive">AGGRESSIVE</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="investmentHorizon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">TIME HORIZON</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select horizon" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="short">SHORT TERM (&lt; 3 yrs)</SelectItem>
                        <SelectItem value="medium">MEDIUM TERM (3-10 yrs)</SelectItem>
                        <SelectItem value="long">LONG TERM (&gt; 10 yrs)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="investmentGoal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono">PRIMARY GOAL</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Retirement, Wealth Preservation" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="experienceLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">EXPERIENCE</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select experience" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="beginner">BEGINNER</SelectItem>
                        <SelectItem value="intermediate">INTERMEDIATE</SelectItem>
                        <SelectItem value="advanced">ADVANCED</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-mono">AGE (OPTIONAL)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g. 45" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={createProfile.isPending}>
                {createProfile.isPending ? "CREATING..." : "CREATE PROFILE"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
