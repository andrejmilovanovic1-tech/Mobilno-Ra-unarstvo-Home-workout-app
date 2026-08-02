import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';
import { CompletedWorkout } from '../models/completed-workout.model';

@Injectable({
  providedIn: 'root'
})
export class CompletedWorkoutService {

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  markWorkoutAsCompleted(workoutPlanId: string, workoutTitle: string) {
    const token = this.authService.getToken();
    const userId = this.authService.getUserId();

    const today = new Date().toISOString().split('T')[0];

    const completedWorkout: CompletedWorkout = {
      userId: userId || '',
      workoutPlanId,
      workoutTitle,
      completedDate: today,
      completedAt: new Date().toISOString()
    };

    const url = `${environment.firebaseDatabaseUrl}/completedWorkouts.json?auth=${token}`;

    return this.http.post<{ name: string }>(url, completedWorkout);
  }

  getMyCompletedWorkouts() {
    const token = this.authService.getToken();
    const userId = this.authService.getUserId();

    const url = `${environment.firebaseDatabaseUrl}/completedWorkouts.json?auth=${token}&orderBy="userId"&equalTo="${userId}"`;

    return this.http.get<{ [key: string]: CompletedWorkout } | null>(url).pipe(
      map(responseData => {
        const completedWorkouts: CompletedWorkout[] = [];

        if (!responseData) {
          return completedWorkouts;
        }

        for (const key in responseData) {
          if (responseData.hasOwnProperty(key)) {
            completedWorkouts.push({
              ...responseData[key],
              id: key
            });
          }
        }

        return completedWorkouts;
      })
    );
  }

  getCurrentStreak() {
  return this.getMyCompletedWorkouts().pipe(
    map(workouts => {
      const uniqueDates = [
        ...new Set(workouts.map(w => w.completedDate))
      ];

      uniqueDates.sort().reverse();

      let streak = 0;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayString = today.toISOString().split('T')[0];

      const startDate = new Date(today);

      if (!uniqueDates.includes(todayString)) {
        startDate.setDate(startDate.getDate() - 1);
      }

      for (let i = 0; i < 365; i++) {
        const expectedDate = new Date(startDate);
        expectedDate.setDate(startDate.getDate() - i);

        const expectedString = expectedDate.toISOString().split('T')[0];

        if (uniqueDates.includes(expectedString)) {
          streak++;
        } else {
          break;
        }
      }

      return streak;
    })
  );
}

  isCompletedToday(workoutPlanId: string) {
    const today = new Date().toISOString().split('T')[0];

    return this.getMyCompletedWorkouts().pipe(
      map(completedWorkouts => {
        return completedWorkouts.some(item =>
          item.workoutPlanId === workoutPlanId &&
          item.completedDate === today
        );
      })
    );
  }

  getTodayCompletedWorkout(workoutPlanId: string) {
  const today = new Date().toISOString().split('T')[0];

  return this.getMyCompletedWorkouts().pipe(
    map(completedWorkouts => {
      return completedWorkouts.find(item =>
        item.workoutPlanId === workoutPlanId &&
        item.completedDate === today
      );
    })
  );
}

    removeCompletedWorkout(completedWorkoutId: string) {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/completedWorkouts/${completedWorkoutId}.json?auth=${token}`;

  return this.http.delete(url);
}
}