export interface CompletedWorkout {
  id?: string;
  userId: string;
  workoutPlanId: string;
  workoutTitle: string;
  completedDate: string;
  completedAt: string;
}