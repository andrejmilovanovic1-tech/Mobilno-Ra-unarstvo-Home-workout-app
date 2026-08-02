import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';

import { environment } from 'src/environments/environment';
import { Favorite } from '../models/favorite.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {

  private favoritesSubject = new BehaviorSubject<Favorite[]>([]);
  favorites$ = this.favoritesSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  addToFavorites(workoutPlanId: string) {
    const token = this.authService.getToken();
    const userId = this.authService.getUserId();

    const favorite: Favorite = {
      userId: userId || '',
      workoutPlanId: workoutPlanId,
      createdAt: new Date().toISOString()
    };

    const url = `${environment.firebaseDatabaseUrl}/favorites.json?auth=${token}`;

    return this.http.post<{ name: string }>(url, favorite);
  }

  getMyFavorites() {
    const token = this.authService.getToken();
    const userId = this.authService.getUserId();

    const url = `${environment.firebaseDatabaseUrl}/favorites.json?auth=${token}&orderBy="userId"&equalTo="${userId}"`;

    return this.http.get<{ [key: string]: Favorite } | null>(url).pipe(
      map(responseData => {
        if (!responseData) {
          this.favoritesSubject.next([]);
          return [];
        }

        const favorites = Object.keys(responseData).map(key => {
          return {
            ...responseData[key],
            id: key
          };
        });

        this.favoritesSubject.next(favorites);
        return favorites;
      })
    );
  }

  isAlreadyFavorite(workoutPlanId: string) {
  return this.getMyFavorites().pipe(
    map(favorites => {
      return favorites.some(favorite => favorite.workoutPlanId === workoutPlanId);
    })
  );
}

getFavoriteByWorkoutPlanId(workoutPlanId: string) {
  return this.getMyFavorites().pipe(
    map(favorites => {
      return favorites.find(favorite => favorite.workoutPlanId === workoutPlanId);
    })
  );
}

  removeFromFavorites(favoriteId: string) {
    const token = this.authService.getToken();

    const url = `${environment.firebaseDatabaseUrl}/favorites/${favoriteId}.json?auth=${token}`;

    return this.http.delete(url);
  }

  getFavoritesByWorkoutPlanId(workoutPlanId: string) {
  const token = this.authService.getToken();

  const url = `${environment.firebaseDatabaseUrl}/favorites.json?auth=${token}&orderBy="workoutPlanId"&equalTo="${workoutPlanId}"`;

  return this.http.get<{ [key: string]: Favorite } | null>(url).pipe(
    map(responseData => {
      if (!responseData) {
        return [];
      }

      return Object.keys(responseData).map(key => {
        return {
          ...responseData[key],
          id: key
        };
      });
    })
  );
}
}