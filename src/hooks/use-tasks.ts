'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Task } from '@/types/task'
import type { ApiResponse } from '@/types/api'
import type { CreateTaskInput, UpdateTaskInput } from '@/lib/validators'

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  const json: ApiResponse<T> = await res.json()
  if (!json.success) {
    throw new Error(json.error ?? '不明なエラーが発生しました')
  }
  return json.data as T
}

export function useTasks(status?: string) {
  const params = status ? `?status=${status}` : ''
  return useQuery({
    queryKey: ['tasks', status],
    queryFn: () => fetchJson<Task[]>(`/api/tasks${params}`),
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateTaskInput) =>
      fetchJson<Task>('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateTaskInput & { id: string }) =>
      fetchJson<Task>(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<null>(`/api/tasks/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
