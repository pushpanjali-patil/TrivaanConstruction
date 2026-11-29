import { Routes } from '@angular/router';

import { PublicLayout } from './layouts/public-layout/public-layout';

import { Home } from './features/home/home';
import { About } from './features/about/about';
import { Projects } from './features/projects/projects';
import { Contact } from './features/contact/contact';
import { ProjectList } from './features/admin/projects/project-list';
import { ProjectForm } from './features/admin/projects/project-form';

export const routes: Routes = [

  // ==========================================
  // ADMIN ROUTES
  // ==========================================

  {
    path: 'admin/projects',
    loadComponent: () =>
      import('./features/admin/projects/project-list')
        .then(m => m.ProjectList)
  },
  {
  path: 'admin/projects',
  component: ProjectList
},

{
  path: 'admin/projects/new',
  component: ProjectForm
},
{
  path: 'admin/projects/edit/:id',
  component: ProjectForm
},


  // ==========================================
  // PUBLIC WEBSITE
  // ==========================================

  {
    path: '',
    component: PublicLayout,

    children: [

      {
        path: '',
        component: Home
      },

      {
        path: 'test',
        component: Home
      },

      {
        path: 'about',
        component: About
      },

      {
        path: 'services',
        loadComponent: () =>
          import('./features/services/services')
            .then(m => m.Services)
      },

      {
        path: 'services/:slug',
        loadComponent: () =>
          import('./features/service-details/service-details')
            .then(m => m.ServiceDetails)
      },

      {
        path: 'projects',
        component: Projects
      },

      {
        path: 'projects/:slug',
        loadComponent: () =>
          import('./features/project-details/project-details')
            .then(m => m.ProjectDetails)
      },

      {
        path: 'contact',
        component: Contact
      },

      // Public 404
      {
        path: '**',
        loadComponent: () =>
          import('./features/not-found/not-found/not-found')
            .then(m => m.NotFound)
      }

    ]
  },


  // Root fallback
  {
    path: '**',
    redirectTo: ''
  }

];