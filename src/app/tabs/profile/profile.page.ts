import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { WorkoutPlanService } from '../../services/workout-plan.service';
import { FavoriteService } from '../../services/favorite.service';
import { CompletedWorkoutService } from '../../services/completed-workout.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  userEmail: string | null = null;

  createdPlansCount = 0;
  favoritesCount = 0;
  currentStreak = 0;
  username: string | null = null;

  isLoading = false;

  constructor(
    private authService: AuthService,
    private workoutPlanService: WorkoutPlanService,
    private favoriteService: FavoriteService,
    private completedWorkoutService: CompletedWorkoutService,
    private router: Router,
    private alertController: AlertController
  ) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.userEmail = this.authService.getUserEmail();
    this.loadProfileStats();
    this.username = this.authService.getUsername();
  }

  loadProfileStats() {
    this.isLoading = true;

    this.workoutPlanService.getMyWorkoutPlans().subscribe({
      next: (plans) => {
        this.createdPlansCount = plans.length;
      },
      error: (error) => {
        console.log(error);
      }
    });

    this.favoriteService.getMyFavorites().subscribe({
      next: (favorites) => {
        this.favoritesCount = favorites.length;
      },
      error: (error) => {
        console.log(error);
      }
    });

    this.completedWorkoutService.getCurrentStreak().subscribe({
      next: (streak) => {
        this.currentStreak = streak;
        this.isLoading = false;
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
      }
    });
  }

  async onLogout() {
  const alert = await this.alertController.create({
    header: 'Odjava',
    message: 'Da li si siguran da želiš da se odjaviš?',
    buttons: [
      {
        text: 'Otkaži',
        role: 'cancel'
      },
      {
        text: 'Odjavi se',
        role: 'destructive',
        handler: () => {
          this.authService.logout();
          this.router.navigateByUrl('/login');
        }
      }
    ]
  });

  await alert.present();
}
}