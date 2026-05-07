import { useQuery } from '@tanstack/react-query'
import { demoUser } from '@/lib/mockData'

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      return {
        fullName: demoUser.fullName,
        email: demoUser.email,
        initials: demoUser.initials,
      }
    },
    staleTime: Infinity,
  })
}
