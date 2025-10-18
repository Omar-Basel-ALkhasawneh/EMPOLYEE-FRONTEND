import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee, Paged } from '../models/employee.model';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private base = `${environment.apiBase}/employees`;

  constructor(private http: HttpClient) {}

  list(params: {
    search?: string; department?: string; jobTitle?: string;
    sortBy?: string; sortDir?: 'asc'|'desc';
    page?: number; pageSize?: number;
  } = {}): Observable<Paged<Employee>> {
    let qp = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qp = qp.set(k, String(v));
    });
    return this.http.get<Paged<Employee>>(this.base, { params: qp });
  }

  get(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.base}/${id}`);
  }

  create(emp: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.base, emp);
  }

  update(id: number, emp: Employee): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, emp);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}