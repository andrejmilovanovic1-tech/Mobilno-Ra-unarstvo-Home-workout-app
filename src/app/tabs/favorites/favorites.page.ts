import { Component, OnInit } from '@angular/core';

import { Favorite } from '../../models/favorite.model';
import { WorkoutPlan } from '../../models/workout-plan.model';
import { FavoriteService } from '../../services/favorite.service';
import { WorkoutPlanService } from '../../services/workout-plan.service';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  standalone: false
})
export class FavoritesPage implements OnInit {
  favoritePlans: WorkoutPlan[] = [];
  isLoading = false;

  constructor(
    private favoriteService: FavoriteService,
    private workoutPlanService: WorkoutPlanService
  ) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.loadFavoritePlans();
  }

  loadFavoritePlans() {
    this.isLoading = true;
    this.favoritePlans = [];

    this.favoriteService.getMyFavorites().subscribe({
      next: (favorites: Favorite[]) => {
        if (favorites.length === 0) {
          this.isLoading = false;
          return;
        }

        let loadedCount = 0;

        favorites.forEach(favorite => {
          this.workoutPlanService.getWorkoutPlanById(favorite.workoutPlanId).subscribe({
            next: (plan) => {
              this.favoritePlans.push(plan);
              loadedCount++;

              if (loadedCount === favorites.length) {
                this.isLoading = false;
              }
            },
            error: (error) => {
              console.log(error);
              loadedCount++;

              if (loadedCount === favorites.length) {
                this.isLoading = false;
              }
            }
          });
        });
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
        alert('Greška prilikom učitavanja favorita.');
      }
    });
  }
}