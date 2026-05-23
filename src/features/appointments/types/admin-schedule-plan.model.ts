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
  planYear: number
  planQuarter: number
  versionNumber: number
  published: boolean
  activeVersion: boolean
  publishedAt?: string | null
  slots: AdminSchedulePlanSlot[]
  blocks: AdminSchedulePlanBlock[]
}

export interface AdminSchedulePlanSearchFilters {
  specialistId: string
  year?: number
  quarter?: number
  published?: boolean
  activeVersion?: boolean
  page?: number
  size?: number
}

export interface AdminCreateSchedulePlanDraftForm {
  specialistId: string
  planYear: number
  planQuarter: number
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
