export interface Profile {
  readonly id: string
  readonly currentEnergyLevel: number
  readonly workStartTime: string | null
  readonly workEndTime: string | null
}

export interface UpdateProfileInput {
  readonly currentEnergyLevel?: number
  readonly workStartTime?: string | null
  readonly workEndTime?: string | null
}
