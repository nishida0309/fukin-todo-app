'use client'

import { useMemo } from 'react'
import { useTasks } from '@/hooks/use-tasks'
import { useEnergy } from '@/hooks/use-energy'
import { sortTasksByScore } from '@/lib/scoring'

export function useFocusTask() {
  const { data: tasks, isLoading: tasksLoading } = useTasks('todo')
  const { energyLevel, isLoading: energyLoading } = useEnergy()

  const sortedTasks = useMemo(() => {
    if (!tasks) return []
    return sortTasksByScore(tasks, energyLevel)
  }, [tasks, energyLevel])

  return {
    focusTask: sortedTasks[0] ?? null,
    sortedTasks,
    energyLevel,
    isLoading: tasksLoading || energyLoading,
  }
}
