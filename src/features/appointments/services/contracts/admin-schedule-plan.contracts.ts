export type BackendScheduleDayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface SchedulePlanSlotRequestContract {
  dayOfWeek: BackendScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  consultorioId: string
}

export interface CreateSchedulePlanRequestContract {
  specialistId: string
  sedeId: number
  startDate: string
  endDate: string
  slots: SchedulePlanSlotRequestContract[]
}

export interface CreateSchedulePlanBlockRequestContract {
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  reason?: string
  createdBy?: string | null
}

export interface PublishSchedulePlanRequestContract {
  sedeId: number
}

export interface SchedulePlanSlotResponseContract {
  id: string
  dayOfWeek: BackendScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  active: boolean
  consultorioId: string
}

export interface SchedulePlanBlockResponseContract {
  id: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  reason?: string
  createdBy?: string | null
}

export interface SchedulePlanResponseContract {
  id: string
  specialistId?: string
  medicoId?: string
  sedeId: number
  startDate: string
  endDate: string
  versionNumber: number
  published: boolean
  activeVersion: boolean
  publishedAt?: string | null
  slots: SchedulePlanSlotResponseContract[]
  blocks: SchedulePlanBlockResponseContract[]
}

export interface SchedulePlanPageResponseContract {
  content: SchedulePlanResponseContract[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
