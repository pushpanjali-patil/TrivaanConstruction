import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../assests/environment';

import { ApiResponse } from '../models/api-response.model';
import {
  ProjectDto,
  CreateProjectDto,
  UpdateProjectDto
} from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private api = `${environment.apiUrl}/projects`;

  constructor(private http: HttpClient) {}


  // GET ALL
  getAll() {

    return this.http.get<ApiResponse<ProjectDto[]>>(
      this.api
    );

  }


  // GET BY ID
  getById(id: number) {

    return this.http.get<ApiResponse<ProjectDto>>(
      `${this.api}/${id}`
    );

  }


  // GET BY SLUG
  getBySlug(slug: string) {

    return this.http.get<ApiResponse<ProjectDto>>(
      `${this.api}/slug/${slug}`
    );

  }


  // GET FEATURED
  getFeatured() {

    return this.http.get<ApiResponse<ProjectDto[]>>(
      `${this.api}/featured`
    );

  }


  // CREATE
  create(project: CreateProjectDto) {

    return this.http.post<ApiResponse<ProjectDto>>(
      this.api,
      project
    );

  }


  // UPDATE
  update(id: number, project: UpdateProjectDto) {

    return this.http.put<ApiResponse<string>>(
      `${this.api}/${id}`,
      project
    );

  }


  // DELETE
  delete(id: number) {

    return this.http.delete<ApiResponse<string>>(
      `${this.api}/${id}`
    );

  }
  uploadProjectCover(file: File) {

  const formData = new FormData();

  formData.append('file', file);

  return this.http.post<ApiResponse<string>>(
    `${environment.apiUrl}/upload/project-cover`,
    formData
  );

}

}