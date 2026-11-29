import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProjectService } from '../../../core/services/project.service';
import { ProjectDto } from '../../../core/models/project.model';
import { ApiResponse } from '../../../core/models/api-response.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    CommonModule,RouterLink
  ],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss'
})
export class ProjectList implements OnInit {

  private projectService = inject(ProjectService);

  projects: ProjectDto[] = [];
  private cdr = inject(ChangeDetectorRef);
  loading = false;

  errorMessage = '';


  ngOnInit(): void {

    this.loadProjects();

  }


loadProjects(): void {

  console.log('1. loadProjects() START');

  this.loading = true;
  this.errorMessage = '';

  this.projectService.getAll().subscribe({

    next: (response: any) => {

      console.log('2. API SUCCESS');
      console.log('3. FULL RESPONSE:', response);
      console.log('4. RESPONSE DATA:', response?.data);
      console.log('5. IS ARRAY:', Array.isArray(response?.data));

      this.projects = response?.data ?? [];

      console.log('6. PROJECTS:', this.projects);

      this.loading = false;

      console.log('7. LOADING:', this.loading);
      this.cdr.detectChanges();

    },

    error: (error) => {

      console.error('API ERROR:', error);

      this.loading = false;

      this.errorMessage = 'Unable to load projects.';

    },

    complete: () => {

      console.log('8. HTTP REQUEST COMPLETE');

      this.loading = false;

    }

  });

}
deleteProject(id: number): void {

  const confirmed = window.confirm(
    'Are you sure you want to delete this project?'
  );

  if (!confirmed) {
    return;
  }

  this.projectService.delete(id).subscribe({

    next: () => {

      console.log('PROJECT DELETED:', id);

      // Remove it immediately from the UI
      this.projects = this.projects.filter(
        project => project.id !== id
      );

    },

    error: (error) => {

      console.error(
        'DELETE PROJECT ERROR:',
        error
      );

      alert('Unable to delete project.');

    }

  });

}

}