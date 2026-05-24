export type AdminScheduleDayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface AdminSchedulePlanSlot {
  id?: string
  dayOfWeek: AdminScheduleDayOfWeek
  startTime: string
  endTime: string
  slotDurationMinutes: number
  maxPatientsPerSlot: number
  consultorioId: string
  active?: boolean
}

export interface AdminSchedulePlanBlock {
  id?: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  reason?: string
  createdBy?: string | null
}

export interface AdminSchedulePlan {
  id: string
  specialistId: string
  sedeId: number
  startDate: string
  endDate: string
  versionNumber: number
  published: boolean
  activeVersion: boolean
  publishedAt?: string | null
  slots: AdminSchedulePlanSlot[]
  blocks: AdminSchedulePlanBlock[]
}

export interface AdminSchedulePlanSearchFilters {
  specialistId: string
  startDate?: string
  endDate?: string
  published?: boolean
  activeVersion?: boolean
  page?: number
  size?: number
}

export interface AdminCreateSchedulePlanDraftForm {
  specialistId: string
  sedeId: number
  startDate: string
  endDate: string
  slots: AdminSchedulePlanSlot[]
}

export interface AdminCreateSchedulePlanBlockForm {
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  reason?: string
  createdBy?: string | null
}

export interface AdminSchedulePlanPage {
  content: AdminSchedulePlan[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface AdminConsultorioOption {
  id: string
  code: string
  displayName: string
}
