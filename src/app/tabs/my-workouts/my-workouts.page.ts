import { NavController, AlertController } from '@ionic/angular';
import { Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Exercise } from '../../models/exercise.model';
import { FavoriteService } from '../../services/favorite.service';

import { WorkoutPlanService } from '../../services/workout-plan.service';
import { AuthService } from '../../services/auth.service';
import { WorkoutPlan } from '../../models/workout-plan.model';
import { Difficulty } from '../../models/difficulty.enum';
import { Category } from '../../models/category.enum';

@Component({
  selector: 'app-my-workouts',
  templateUrl: './my-workouts.page.html',
  styleUrls: ['./my-workouts.page.scss'],
  standalone: false
})
export class MyWorkoutsPage implements OnInit {
  myWorkoutPlans: WorkoutPlan[] = [];
  isLoading = false;
  editingPlanId: string | null = null;
  isFormVisible = false;
  isPublicDefault = true;
  exercises: Exercise[] = [];

  @ViewChild('planForm') planForm?: NgForm;

  constructor(
    private workoutPlanService: WorkoutPlanService,
    private authService: AuthService,
    private navCtrl: NavController,
    private alertController: AlertController,
    private favoriteService: FavoriteService
  ) { }

  ngOnInit() {}

  ionViewWillEnter() {
    this.loadMyWorkoutPlans();
  }

  loadMyWorkoutPlans() {
    this.isLoading = true;

    this.workoutPlanService.getMyWorkoutPlans().subscribe({
      next: (plans) => {
        this.myWorkoutPlans = plans.filter(plan => !plan.isArchived);
        this.isLoading = false;
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
        window.alert('Greška prilikom učitavanja tvojih trening planova.');
      }
    });
  }

  onCreatePlan(form: NgForm) {
    if (!form.valid) {
      return;
    }

    if (this.editingPlanId) {
      const updatedPlan = {
        title: form.value.title,
        description: form.value.description,
        difficulty: form.value.difficulty as Difficulty,
        category: form.value.category as Category,
        duration: Number(form.value.duration),
        isPublic: this.isPublicDefault,
        exercises: this.exercises
      };

      this.workoutPlanService.updateWorkoutPlan(this.editingPlanId, updatedPlan).subscribe({
        next: () => {
          window.alert('Trening plan je uspešno ažuriran.');

          this.editingPlanId = null;
          this.isFormVisible = false;
          this.exercises = [];
          this.isPublicDefault = true;

          form.resetForm();
          this.loadMyWorkoutPlans();
        },
        error: (error) => {
          console.log(error);
          window.alert('Greška prilikom ažuriranja trening plana.');
        }
      });

      return;
    }

    this.isLoading = true;

    const newPlan = {
      ownerId: this.authService.getUserId() || '',
      ownerName: this.authService.getUsername() || this.authService.getUserEmail() || '',
      title: form.value.title,
      description: form.value.description,
      difficulty: form.value.difficulty as Difficulty,
      category: form.value.category as Category,
      duration: Number(form.value.duration),
      isPublic: this.isPublicDefault,
      isArchived: false,
      favoriteCount: 0,
      createdAt: new Date().toISOString(),
      exercises: this.exercises
    };

    this.workoutPlanService.createWorkoutPlan(newPlan).subscribe({
      next: () => {
        this.isLoading = false;
        this.isFormVisible = false;
        this.exercises = [];
        this.isPublicDefault = true;

        form.resetForm();
        window.alert('Trening plan je uspešno kreiran.');
        this.loadMyWorkoutPlans();
      },
      error: (error) => {
        this.isLoading = false;
        console.log(error);
        window.alert('Greška prilikom kreiranja trening plana.');
      }
    });
  }

async onDeletePlan(planId?: string) {
  if (!planId) {
    return;
  }

  const confirmAlert = await this.alertController.create({
    header: 'Brisanje plana',
    message: 'Da li si siguran da želiš da obrišeš ovaj trening plan?',
    buttons: [
      {
        text: 'Otkaži',
        role: 'cancel'
      },
      {
        text: 'Obriši',
        role: 'destructive',
        handler: () => {

          this.favoriteService.getFavoritesByWorkoutPlanId(planId).subscribe({

            next: (favorites) => {

              if (favorites.length > 0) {

                // Plan postoji u nečijim favoritima -> arhiviraj
                this.workoutPlanService.archiveWorkoutPlan(planId).subscribe({
                  next: () => {
                    this.loadMyWorkoutPlans();
                    window.alert('Plan je arhiviran jer se nalazi u favoritima drugih korisnika.');
                  },
                  error: (error) => {
                    console.log(error);
                    window.alert('Greška prilikom arhiviranja plana.');
                  }
                });

              } else {

                // Niko ga nema u favoritima -> trajno obriši
                this.workoutPlanService.deleteWorkoutPlan(planId).subscribe({
                  next: () => {
                    this.loadMyWorkoutPlans();
                    window.alert('Plan je trajno obrisan.');
                  },
                  error: (error) => {
                    console.log(error);
                    window.alert('Greška prilikom brisanja plana.');
                  }
                });

              }

            },

            error: (error) => {
              console.log(error);
              window.alert('Greška prilikom provere favorita.');
            }

          });

        }
      }
    ]
  });

  await confirmAlert.present();
}

  onEditPlan(plan: WorkoutPlan) {
    this.isFormVisible = true;
    this.editingPlanId = plan.id || null;
    this.isPublicDefault = plan.isPublic === true;

    this.exercises = [];

    setTimeout(() => {
      this.exercises = plan.exercises
        ? plan.exercises.map(exercise => ({ ...exercise }))
        : [];

      this.planForm?.form.patchValue({
        title: plan.title,
        description: plan.description,
        difficulty: plan.difficulty,
        category: plan.category,
        duration: plan.duration
      });
    }, 0);
  }

  toggleForm() {
    this.isFormVisible = !this.isFormVisible;

    if (!this.isFormVisible) {
      this.editingPlanId = null;
      this.exercises = [];
      this.isPublicDefault = true;
      this.planForm?.resetForm();
    }
  }

  cancelEdit(form: NgForm) {
    this.editingPlanId = null;
    this.exercises = [];
    this.isPublicDefault = true;
    form.resetForm();
    this.isFormVisible = false;
  }

  openWorkout(plan: WorkoutPlan) {
    this.navCtrl.navigateForward(['/tabs/workout-details', plan.id]);
  }

  addExercise() {
    this.exercises.push({
      name: '',
      sets: 3,
      reps: '',
      restSeconds: 60
    });
  }

  removeExercise(index: number) {
    this.exercises.splice(index, 1);
  }
}