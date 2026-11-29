import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { ProjectService } from '../../../core/services/project.service';
import { ApiResponse } from '../../../core/models/api-response.model';
import { ProjectDto } from '../../../core/models/project.model';
import { ServiceService } from '../../../core/services/service.service';
import { ServiceDto } from '../../../core/models/service.model';
import { environment } from '../../../../assests/environment';
import { MediaService } from '../../../core/services/media.service';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './project-form.html',
  styleUrl: './project-form.scss'
})
export class ProjectForm implements OnInit {

  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private serviceService = inject(ServiceService);

    services: ServiceDto[] = [];
    selectedCoverFile: File | null = null;

coverPreview: string | null = null;

uploadingImage = false;
private media = inject(MediaService);


  // --------------------------------
  // State
  // --------------------------------

  saving = false;

  loading = false;

  errorMessage = '';

  isEditMode = false;

  projectId: number | null = null;


  // --------------------------------
  // Form
  // --------------------------------

  projectForm = this.fb.group({

    title: ['', Validators.required],

    slug: ['', Validators.required],

    category: ['', Validators.required],

    shortDescription: ['', Validators.required],

    description: ['', Validators.required],

    location: ['', Validators.required],

    client: [''],

    duration: [''],

    completedOn: [''],

    coverImage: [''],

    isFeatured: [false],

    displayOrder: [1, Validators.required],

    serviceId: [null as number | null, Validators.required]

  });


  // --------------------------------
  // Init
  // --------------------------------

  ngOnInit(): void {

  this.loadServices();

  const id = this.route.snapshot.paramMap.get('id');

  if (id) {

    this.isEditMode = true;
    this.projectId = Number(id);

    this.loadProject(this.projectId);

  }
    

  }
  loadServices(): void {

  this.serviceService.getAll().subscribe({

    next: (response) => {

      this.services = response.data ?? [];

    },

    error: (error) => {

      console.error(
        'LOAD SERVICES ERROR:',
        error
      );

    }

  });

}


  // --------------------------------
  // Load project for editing
  // --------------------------------

  loadProject(id: number): void {

    this.loading = true;

    this.errorMessage = '';

    this.projectService
      .getById(id)
      .subscribe({

        next: (response: ApiResponse<ProjectDto>) => {

          const project = response.data;

          if (!project) {

            this.errorMessage =
              'Project not found.';

            this.loading = false;

            return;

          }

          this.projectForm.patchValue({

            title: project.title,

            slug: project.slug,

            category: project.category,

            shortDescription: project.shortDescription,

            description: project.description,

            location: project.location,

            client: project.client,

            duration: project.duration,

            completedOn: project.completedOn ?? '',

            coverImage: project.coverImage,

            isFeatured: project.isFeatured,

            displayOrder: project.displayOrder,

            serviceId: project.serviceId

          });
           // SHOW EXISTING IMAGE
  this.coverPreview = project.coverImage
    ? this.media.getUrl(project.coverImage)
    : null;

          this.loading = false;

        },

        error: (error) => {

          console.error(
            'LOAD PROJECT ERROR:',
            error
          );

          this.errorMessage =
            'Unable to load project.';

          this.loading = false;

        }

      });

  }


  // --------------------------------
  // Save
  // --------------------------------

  onSubmit(): void {

    if (this.projectForm.invalid) {

      this.projectForm.markAllAsTouched();

      return;

    }

    this.saving = true;

    this.errorMessage = '';

    const formValue =
      this.projectForm.getRawValue();


    const dto = {

  title: formValue.title ?? '',

  slug: formValue.slug ?? '',

  category: formValue.category ?? '',

  shortDescription:
    formValue.shortDescription ?? '',

  description:
    formValue.description ?? '',

  location:
    formValue.location ?? '',

  client:
    formValue.client ?? '',

  duration:
    formValue.duration ?? '',

  completedOn:
    formValue.completedOn || null,

  coverImage:
    formValue.coverImage ?? '',

  isFeatured:
    formValue.isFeatured ?? false,

  displayOrder:
    formValue.displayOrder ?? 1,

  serviceId:
    formValue.serviceId!

};

this.uploadCoverAndSave(dto);

    // --------------------------------
    // EDIT
    // --------------------------------

    if (this.isEditMode && this.projectId) {

      this.projectService
        .update(this.projectId, dto)
        .subscribe({

          next: () => {

            console.log(
              'PROJECT UPDATED SUCCESSFULLY'
            );

            this.saving = false;

            this.router.navigate([
              '/admin/projects'
            ]);

          },

          error: (error) => {

            console.error(
              'UPDATE PROJECT ERROR:',
              error
            );

            this.errorMessage =
              'Unable to update project.';

            this.saving = false;

          }

        });

      return;

    }


    // --------------------------------
    // CREATE
    // --------------------------------

    this.projectService
      .create(dto)
      .subscribe({

        next: (response) => {

          console.log(
            'PROJECT CREATED:',
            response
          );

          this.saving = false;

          this.router.navigate([
            '/admin/projects'
          ]);

        },

        error: (error) => {

          console.error(
            'CREATE PROJECT ERROR:',
            error
          );

          this.errorMessage =
            'Unable to create project.';

          this.saving = false;

        }

      });

  }


  // --------------------------------
  // Cancel
  // --------------------------------

  cancel(): void {

    this.router.navigate([
      '/admin/projects'
    ]);

  }
  onCoverSelected(event: Event): void {

  const input = event.target as HTMLInputElement;

  if (!input.files || input.files.length === 0) {
    return;
  }

  const file = input.files[0];

  // Basic validation
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (!allowedTypes.includes(file.type)) {

    alert('Please select JPG, PNG or WEBP image.');

    input.value = '';

    return;
  }

  this.selectedCoverFile = file;

  // Preview
  const reader = new FileReader();

  reader.onload = () => {

    this.coverPreview =
     reader.result as string;

  };

  reader.readAsDataURL(file);

}
saveProject(dto: any): void {

  // EDIT

  if (this.isEditMode && this.projectId) {

    this.projectService
      .update(this.projectId, dto)
      .subscribe({

        next: () => {

          console.log(
            'PROJECT UPDATED SUCCESSFULLY'
          );

          this.saving = false;

          this.router.navigate([
            '/admin/projects'
          ]);

        },

        error: (error) => {

          console.error(
            'UPDATE PROJECT ERROR:',
            error
          );

          this.errorMessage =
            'Unable to update project.';

          this.saving = false;

        }

      });

    return;

  }


  // CREATE

  this.projectService
    .create(dto)
    .subscribe({

      next: (response) => {

        console.log(
          'PROJECT CREATED:',
          response
        );

        this.saving = false;

        this.router.navigate([
          '/admin/projects'
        ]);

      },

      error: (error) => {

        console.error(
          'CREATE PROJECT ERROR:',
          error
        );

        this.errorMessage =
          'Unable to create project.';

        this.saving = false;

      }

    });

}
uploadCoverAndSave(dto: any): void {

  if (!this.selectedCoverFile) {

    this.saveProject(dto);

    return;

  }

  this.uploadingImage = true;

  this.projectService
    .uploadProjectCover(this.selectedCoverFile)
    .subscribe({

      next: (response) => {

        console.log(
          'IMAGE UPLOADED:',
          response
        );

        dto.coverImage =
          response.data;

        this.uploadingImage = false;

        this.saveProject(dto);

      },

      error: (error) => {

        console.error(
          'IMAGE UPLOAD ERROR:',
          error
        );

        this.uploadingImage = false;

        this.saving = false;

        this.errorMessage =
          'Unable to upload cover image.';

      }

    });

}

}