import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Visit, Client } from '../backend';

export function useGetVisits(mobileNumber: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Visit[]>({
    queryKey: ['visits', mobileNumber],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.getVisits(mobileNumber);
      return result.sort((a, b) => Number(b.timestamp - a.timestamp));
    },
    enabled: !!actor && !isFetching && !!mobileNumber
  });
}

export function useGetClient(mobileNumber: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Client | null>({
    queryKey: ['client', mobileNumber],
    queryFn: async () => {
      if (!actor) return null;
      try {
        return await actor.getClient(mobileNumber);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!mobileNumber
  });
}

