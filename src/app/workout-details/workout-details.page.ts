import { Location } from '@angular/common';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { FavoriteService } from '../services/favorite.service';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CompletedWorkoutService } from '../services/completed-workout.service';
import { AlertController } from '@ionic/angular';

import { WorkoutPlan } from '../models/workout-plan.model';
import { WorkoutPlanService } from '../services/workout-plan.service';

@Component({
  selector: 'app-workout-details',
  templateUrl: './workout-details.page.html',
  styleUrls: ['./workout-details.page.scss'],
  standalone: false
})
export class WorkoutDetailsPage implements OnInit {
  workoutPlan: WorkoutPlan | null = null;
  isLoading = false;
  isFavorite = false;
  favoriteId: string | null = null;
  isCompletedToday = false;
  completedWorkoutId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private workoutPlanService: WorkoutPlanService,
    private favoriteService: FavoriteService,
    private authService: AuthService,
    private toastController: ToastController,
    private location: Location,
    private completedWorkoutService: CompletedWorkoutService,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    const workoutId = this.route.snapshot.paramMap.get('id');

    if (!workoutId) {
      return;
    }

    this.isLoading = true;

    this.workoutPlanService.getWorkoutPlanById(workoutId).subscribe({
      next: (plan) => {
        this.workoutPlan = plan;
        this.isLoading = false;
        this.checkFavoriteStatus();
        this.checkCompletedToday();
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
        alert('Greška prilikom učitavanja detalja treninga.');
      }
    });
  }

onToggleFavorite() {
  if (!this.workoutPlan || !this.workoutPlan.id) {
    return;
  }

  // UKLANJANJE IZ FAVORITA
  if (this.isFavorite && this.favoriteId) {
    this.favoriteService.removeFromFavorites(this.favoriteId).subscribe({
      next: () => {
        this.isFavorite = false;
        this.favoriteId = null;

        const newCount = Math.max((this.workoutPlan!.favoriteCount || 0) - 1, 0);
        this.workoutPlan!.favoriteCount = newCount;

        this.workoutPlanService.updateFavoriteCount(this.workoutPlan!.id!, newCount).subscribe({
          next: () => {
            this.workoutPlanService.getWorkoutPlanById(this.workoutPlan!.id!).subscribe({
              next: (freshPlan) => {
                if (freshPlan.isArchived === true && newCount === 0) {
                  this.workoutPlanService.deleteWorkoutPlan(this.workoutPlan!.id!).subscribe({
                    next: () => {
                      this.showToast('Plan je uklonjen iz favorita i trajno obrisan.', 'warning');
                      this.goBack();
                    },
                    error: (error) => {
                      console.log(error);
                      this.showToast('Favorit je uklonjen, ali plan nije obrisan.', 'danger');
                    }
                  });
                } else {
                  this.showToast('Trening je izbačen iz favorita.', 'warning');
                }
              },
              error: (error) => {
                console.log(error);
                this.showToast('Greška prilikom provere plana.', 'danger');
              }
            });
          },
          error: (error) => {
            console.log(error);
            this.showToast('Greška prilikom ažuriranja broja favorita.', 'danger');
          }
        });
      },
      error: (error) => {
        console.log(error);
        this.showToast('Greška prilikom uklanjanja iz favorita.', 'danger');
      }
    });

    return;
  }

  // DODAVANJE U FAVORITE
  this.favoriteService.addToFavorites(this.workoutPlan.id).subscribe({
    next: (response) => {
      this.isFavorite = true;
      this.favoriteId = response.name;

      const newCount = (this.workoutPlan!.favoriteCount || 0) + 1;
      this.workoutPlan!.favoriteCount = newCount;

      this.workoutPlanService.updateFavoriteCount(this.workoutPlan!.id!, newCount).subscribe();

      this.showToast('Trening je dodat u favorite.');
    },
    error: (error) => {
      console.log(error);
      this.showToast('Greška prilikom dodavanja u favorite.', 'danger');
    }
  });
}


  onCopyPlan() {
  if (!this.workoutPlan) {
    return;
  }

  const copiedPlan = {
    ownerId: this.authService.getUserId() || '',
    ownerName: this.authService.getUserEmail() || '',
    title: this.workoutPlan.title + ' (Copy)',
    description: this.workoutPlan.description,
    difficulty: this.workoutPlan.difficulty,
    category: this.workoutPlan.category,
    duration: this.workoutPlan.duration,
    isPublic: false,
    isArchived: false,
    favoriteCount: 0,
    createdAt: new Date().toISOString(),
    exercises: this.workoutPlan.exercises || []
  };

  this.workoutPlanService.createWorkoutPlan(copiedPlan).subscribe({
    next: () => {
      this.showToast('Trening plan je uspešno preuzet.', 'success');
    },
    error: (error) => {
      console.log(error);
      this.showToast('Greška prilikom preuzimanja trening plana.', 'danger');
    }
  });
}

 async showToast(message: string, color: string = 'success') {
  const toast = await this.toastController.create({
    message,
    duration: 1800,
    position: 'bottom',
    color
  });

  await toast.present();
}

checkFavoriteStatus() {
  if (!this.workoutPlan || !this.workoutPlan.id) {
    return;
  }

  this.favoriteService.getFavoriteByWorkoutPlanId(this.workoutPlan.id).subscribe({
    next: (favorite) => {
      if (favorite && favorite.id) {
        this.isFavorite = true;
        this.favoriteId = favorite.id;
      } else {
        this.isFavorite = false;
        this.favoriteId = null;
      }
    },
    error: (error) => {
      console.log(error);
    }
  });
}

goBack() {
  this.location.back();
}

isMyPlan() {
  return this.workoutPlan?.ownerId === this.authService.getUserId();
}

checkCompletedToday() {
  if (!this.workoutPlan || !this.workoutPlan.id) {
    return;
  }

  this.completedWorkoutService.getTodayCompletedWorkout(this.workoutPlan.id).subscribe({
    next: (completedWorkout) => {
      if (completedWorkout && completedWorkout.id) {
        this.isCompletedToday = true;
        this.completedWorkoutId = completedWorkout.id;
      } else {
        this.isCompletedToday = false;
        this.completedWorkoutId = null;
      }
    },
    error: (error) => {
      console.log(error);
    }
  });
}

async onMarkAsCompleted() {
  if (!this.workoutPlan || !this.workoutPlan.id) {
    return;
  }

  if (this.isCompletedToday && this.completedWorkoutId) {
    const alert = await this.alertController.create({
      header: 'Poništi evidenciju?',
      message: 'Da li želiš da poništiš evidenciju treninga za danas?',
      buttons: [
        {
          text: 'Otkaži',
          role: 'cancel'
        },
        {
          text: 'Poništi',
          role: 'destructive',
          handler: () => {
            this.completedWorkoutService.removeCompletedWorkout(this.completedWorkoutId!).subscribe({
              next: () => {
                this.isCompletedToday = false;
                this.completedWorkoutId = null;
                this.showToast('Evidencija treninga je poništena.', 'warning');
              },
              error: (error) => {
                console.log(error);
                this.showToast('Greška prilikom poništavanja evidencije.', 'danger');
              }
            });
          }
        }
      ]
    });

    await alert.present();
    return;
  }

  this.completedWorkoutService
    .markWorkoutAsCompleted(this.workoutPlan.id, this.workoutPlan.title)
    .subscribe({
      next: (response) => {
        this.isCompletedToday = true;
        this.completedWorkoutId = response.name;
        this.showToast('Trening je označen kao odrađen danas.');
      },
      error: (error) => {
        console.log(error);
        this.showToast('Greška prilikom evidencije treninga.', 'danger');
      }
    });
}

}