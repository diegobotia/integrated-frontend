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
}

export interface CreateSchedulePlanRequestContract {
  specialistId: string
  planYear: number
  planQuarter: number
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
  facilityId: string
}

export interface SchedulePlanSlotResponseContract {
  id: string
  dayOfWeek: BackendScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  active: boolean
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
  specialistId: string
  planYear: number
  planQuarter: number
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
