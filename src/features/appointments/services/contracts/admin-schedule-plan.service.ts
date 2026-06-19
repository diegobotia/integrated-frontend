import type {
  AdminCreateSchedulePlanBlockForm,
  AdminCreateSchedulePlanDraftForm,
  AdminSchedulePlan,
  AdminSchedulePlanPage,
  AdminSchedulePlanSearchFilters,
} from '@/features/appointments/types/admin-schedule-plan.model'

export interface AdminSchedulePlanService {
  searchPlans(filters: AdminSchedulePlanSearchFilters): Promise<AdminSchedulePlanPage>
  listBySpecialist(input: {
    specialistId: string
    startDate?: string
    endDate?: string
  }): Promise<AdminSchedulePlan[]>
  getById(planId: string): Promise<AdminSchedulePlan>
  createDraftPlan(input: AdminCreateSchedulePlanDraftForm): Promise<AdminSchedulePlan>
  updatePlan(planId: string, input: AdminCreateSchedulePlanDraftForm): Promise<AdminSchedulePlan>
  addBlock(planId: string, input: AdminCreateSchedulePlanBlockForm): Promise<AdminSchedulePlan>
  publishPlan(input: { planId: string; sedeId: number }): Promise<AdminSchedulePlan>
  unpublishPlan(planId: string): Promise<AdminSchedulePlan>
  deleteSlot(planId: string, slotId: string): Promise<void>
  deleteBlock(planId: string, blockId: string): Promise<void>
}
