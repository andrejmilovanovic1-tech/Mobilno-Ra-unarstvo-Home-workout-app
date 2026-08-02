import { Component, OnInit } from '@angular/core';

import { WorkoutPlan } from '../../models/workout-plan.model';
import { WorkoutPlanService } from '../../services/workout-plan.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-discover',
  templateUrl: './discover.page.html',
  styleUrls: ['./discover.page.scss'],
  standalone: false
})
export class DiscoverPage implements OnInit {
  workoutPlans: WorkoutPlan[] = [];
  filteredPlans: WorkoutPlan[] = [];

  searchTerm = '';
  selectedCategory = 'All';
  selectedDifficulty = 'All';
  selectedSort = 'newest';

  isLoading = false;

  constructor(
  private workoutPlanService: WorkoutPlanService,
  private authService: AuthService
  ) { }

  ngOnInit() {
  }

  ionViewWillEnter() {
    this.loadWorkoutPlans();
  }

  loadWorkoutPlans() {
    this.isLoading = true;

    this.workoutPlanService.getWorkoutPlans().subscribe({
      next: (plans) => {
        const currentUserId = this.authService.getUserId();

        this.workoutPlans = plans.filter(plan =>
          plan.isPublic === true &&
          !plan.isArchived &&
          plan.ownerId !== currentUserId
        );

        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
        alert('Greška prilikom učitavanja trening planova.');
      }
    });
  }

  applyFilters() {
    let plans = [...this.workoutPlans];

    if (this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase();

      plans = plans.filter(plan =>
        plan.title.toLowerCase().includes(term) ||
        plan.description.toLowerCase().includes(term)
      );
    }

    if (this.selectedCategory !== 'All') {
      plans = plans.filter(plan => plan.category === this.selectedCategory);
    }

    if (this.selectedDifficulty !== 'All') {
      plans = plans.filter(plan => plan.difficulty === this.selectedDifficulty);
    }

    if (this.selectedSort === 'newest') {
      plans.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    if (this.selectedSort === 'popular') {
      plans.sort((a, b) => b.favoriteCount - a.favoriteCount);
    }

    if (this.selectedSort === 'shortest') {
      plans.sort((a, b) => a.duration - b.duration);
    }

    if (this.selectedSort === 'longest') {
      plans.sort((a, b) => b.duration - a.duration);
    }

    this.filteredPlans = plans;
  }
}