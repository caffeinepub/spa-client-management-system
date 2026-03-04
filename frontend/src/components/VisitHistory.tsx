import { useEffect } from 'react';
import { History, Calendar, DollarSign, User, MapPin, Package } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { useQuery } from '@tanstack/react-query';
import { useActor } from '../hooks/useActor';
import type { Visit } from '../backend';

interface VisitHistoryProps {
  mobileNumber: string;
  refreshTrigger: number;
}

export default function VisitHistory({ mobileNumber, refreshTrigger }: VisitHistoryProps) {
  const { actor, isFetching: actorFetching } = useActor();

  const { data: visits, isLoading, error, refetch } = useQuery<Visit[]>({
    queryKey: ['visits', mobileNumber],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.getVisits(mobileNumber);
      // Sort by timestamp descending (most recent first)
      return result.sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !actorFetching
  });

  useEffect(() => {
    if (refreshTrigger > 0) {
      refetch();
    }
  }, [refreshTrigger, refetch]);

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount: bigint) => {
    return (Number(amount) / 100).toFixed(2);
  };

  if (isLoading) {
    return (
      <Card className="shadow-soft">
        <CardContent className="pt-12 pb-12 text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
            <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="shadow-soft border-destructive/20">
        <CardContent className="pt-12 pb-12 text-center">
          <p className="text-destructive">Failed to load visit history</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
            <History className="w-5 h-5 text-accent-foreground" />
          </div>
          <div>
            <CardTitle className="text-xl font-display">Visit History</CardTitle>
            <CardDescription>
              {visits && visits.length > 0
                ? `${visits.length} visit${visits.length === 1 ? '' : 's'} recorded`
                : 'No visits yet'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!visits || visits.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
              <History className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No visits recorded yet</h3>
            <p className="text-muted-foreground">
              Visit history will appear here once you record your first spa session.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visits.map((visit, index) => (
              <div key={index}>
                <div className="p-4 rounded-lg bg-gradient-to-br from-card to-muted/20 border border-border/50 hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(visit.timestamp)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                      <DollarSign className="w-5 h-5" />
                      <span>{formatAmount(visit.paymentAmount)}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-start gap-2">
                      <Package className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Package</p>
                        <p className="text-sm font-medium text-foreground">{visit.packageName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <User className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Therapist</p>
                        <p className="text-sm font-medium text-foreground">{visit.therapistName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2 md:col-span-2">
                      <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Spa Center</p>
                        <p className="text-sm font-medium text-foreground">{visit.spaCenterName}</p>
                      </div>
                    </div>
                  </div>
                </div>
                {index < visits.length - 1 && <Separator className="my-4" />}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

