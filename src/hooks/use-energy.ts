'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'

interface EnergyData {
  readonly currentEnergyLevel: number
}

function isDemoMode() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')
}

async function fetchEnergy(): Promise<EnergyData> {
  if (isDemoMode()) {
    return { currentEnergyLevel: 3 }
  }

  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { currentEnergyLevel: 3 }

  const { data, error } = await supabase
    .from('profiles')
    .select('current_energy_level')
    .eq('id', user.id)
    .single()

  if (error || !data) {
    return { currentEnergyLevel: 3 }
  }

  return { currentEnergyLevel: data.current_energy_level }
}

async function updateEnergy(level: number): Promise<EnergyData> {
  if (isDemoMode()) {
    return { currentEnergyLevel: level }
  }

  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('認証が必要です')

  const { error } = await supabase
    .from('profiles')
    .update({ current_energy_level: level })
    .eq('id', user.id)

  if (error) throw new Error(error.message)

  return { currentEnergyLevel: level }
}

export function useEnergy() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['energy'],
    queryFn: fetchEnergy,
  })

  const mutation = useMutation({
    mutationFn: updateEnergy,
    onSuccess: (data) => {
      queryClient.setQueryData(['energy'], data)
    },
  })

  return {
    energyLevel: query.data?.currentEnergyLevel ?? 3,
    isLoading: query.isLoading,
    setEnergyLevel: mutation.mutate,
  }
}
