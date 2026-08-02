import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'discover',
        loadChildren: () =>
          import('./discover/discover.module').then(m => m.DiscoverPageModule)
      },
      {
        path: 'favorites',
        loadChildren: () =>
          import('./favorites/favorites.module').then(m => m.FavoritesPageModule)
      },
      {
        path: 'my-workouts',
        loadChildren: () =>
          import('./my-workouts/my-workouts.module').then(m => m.MyWorkoutsPageModule)
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('./profile/profile.module').then(m => m.ProfilePageModule)
      },
      {
        path: '',
        redirectTo: 'discover',
        pathMatch: 'full'
      },
      {
      path: 'workout-details/:id',
      loadChildren: () =>
        import('../workout-details/workout-details.module').then(m => m.WorkoutDetailsPageModule)
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule {}