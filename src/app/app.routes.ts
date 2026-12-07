import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
    canActivate: [authGuard],
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('../pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('../pages/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'recover-password',
    loadComponent: () =>
      import('../pages/recover-password/recover-password.page').then(
        (m) => m.RecoverPasswordPage
      ),
  },
  {
    path: 'edit-activity',
    loadComponent: () =>
      import('./pages/activities/edit-activity/edit-activity.page').then(
        (m) => m.EditActivityPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'create-activity',
    loadComponent: () =>
      import(
        './pages/activities/create-activity/create-activity/create-activity.page'
      ).then((m) => m.CreateActivityPage),
  },

  {
    path: 'create-wod',
    loadComponent: () =>
      import('./pages/wod/create/create-wod/create-wod.page').then(
        (m) => m.CreateWodPage
      ),
  },
  {
    path: 'edit-wod',
    loadComponent: () =>
      import('./pages/wod/edit/edit-wod/edit-wod.page').then(
        (m) => m.EditWodPage
      ),
  },
  {
    path: 'wods-list',
    loadComponent: () =>
      import('./pages/wod/list/list-wod/list-wod.page').then(
        (m) => m.ListWodPage
      ),
  },
  {
    path: 'wod-library',
    loadComponent: () =>
      import('./pages/wod-library/wod-library-list/wod-library-list.page').then(
        (m) => m.WodLibraryListPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'wod-library/:scope/:wodKey',
    loadComponent: () =>
      import('./pages/wod-library/wod-library-detail/wod-library-detail.page').then(
        (m) => m.WodLibraryDetailPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'pr-list',
    loadComponent: () => import('./pages/pr/pr-list/pr-list.page').then( m => m.PrListPage)
  },
  {
    path: 'trainings',
    loadComponent: () =>
      import('./pages/trainings/trainings-list/trainings-list.page').then(
        (m) => m.TrainingsListPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'trainings/:skillKey',
    loadComponent: () =>
      import('./pages/trainings/training-detail/training-detail.page').then(
        (m) => m.TrainingDetailPage
      ),
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.page').then( m => m.ProfilePage)
  },
  {
    path: 'changelog',
    loadComponent: () => import('./pages/changelog/changelog.page').then( m => m.ChangelogPage)
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings.page').then( m => m.SettingsPage)
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/users-list/users-list.page').then( m => m.UsersListPage),
    canActivate: [authGuard]
  },
  {
    path: 'users/:uid/privilegies',
    loadComponent: () => import('./pages/users/user-privileges/user-privileges.page').then( m => m.UserPrivilegesPage),
    canActivate: [authGuard]
  },
];
