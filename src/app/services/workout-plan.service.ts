import { map } from 'rxjs/operators';

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from 'src/environments/environment';
import { WorkoutPlan } from '../models/workout-plan.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class WorkoutPlanService {

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  createWorkoutPlan(plan: Omit<WorkoutPlan, 'id'>) {
    const token = this.authService.getToken();

    const url = `${environment.firebaseDatabaseUrl}/workoutPlans.json?auth=${token}`;

    return this.http.post<{ name: string }>(url, plan);
  }

getWorkoutPlans() {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/workoutPlans.json?auth=${token}`;

  return this.http.get<{ [key: string]: WorkoutPlan } | null>(url).pipe(
    map(responseData => {
      const plans: WorkoutPlan[] = [];

      if (!responseData) {
        return plans;
      }

      for (const key in responseData) {
        if (responseData.hasOwnProperty(key)) {
          plans.push({
            ...responseData[key],
            id: key
          });
        }
      }

      return plans;
    })
  );
}

getWorkoutPlanById(id: string) {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/workoutPlans/${id}.json?auth=${token}`;

  return this.http.get<WorkoutPlan>(url).pipe(
    map(plan => {
      return {
        ...plan,
        id: id
      };
    })
  );
}

getMyWorkoutPlans() {
  const token = this.authService.getToken();
  const userId = this.authService.getUserId();

  const url = `${environment.firebaseDatabaseUrl}/workoutPlans.json?auth=${token}&orderBy="ownerId"&equalTo="${userId}"`;

  return this.http.get<{ [key: string]: WorkoutPlan } | null>(url).pipe(
    map(responseData => {
      const plans: WorkoutPlan[] = [];

      if (!responseData) {
        return plans;
      }

      for (const key in responseData) {
        if (responseData.hasOwnProperty(key)) {
          plans.push({
            ...responseData[key],
            id: key
          });
        }
      }

      return plans;
    })
  );
}

  deleteWorkoutPlan(id: string) {
    const token = this.authService.getToken();

    const url = `${environment.firebaseDatabaseUrl}/workoutPlans/${id}.json?auth=${token}`;

    return this.http.delete(url);
  }
  archiveWorkoutPlan(planId: string) {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/workoutPlans/${planId}.json?auth=${token}`;

  return this.http.patch(url, {
    isArchived: true,
    isPublic: false
  });
}

  updateFavoriteCount(planId: string, newCount: number) {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/workoutPlans/${planId}/favoriteCount.json?auth=${token}`;

  return this.http.put(url, newCount);
}

  updateWorkoutPlan(id: string, planData: Partial<WorkoutPlan>) {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/workoutPlans/${id}.json?auth=${token}`;

  return this.http.patch(url, planData);
}
}