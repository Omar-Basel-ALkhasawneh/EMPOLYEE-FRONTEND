import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { Employee, Paged } from '../models/employee.model';
import { EmployeeService } from '../services/employee.service';
import { EmployeeFormComponent } from './employee-form.component';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ToastModule,
    ConfirmDialogModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    TableModule,
    TagModule,
    CardModule,
    EmployeeFormComponent
  ],
  providers: [ConfirmationService, MessageService]
})
export class EmployeeListComponent implements OnInit {
  Math = Math;
  employees: Employee[] = [];
  total = 0;

  // table state
  search = '';
  department = '';
  jobTitle = '';
  sortBy: string = 'hireDate';
  sortDir: 'asc'|'desc' = 'desc';
  page = 1;
  pageSize = 10;

  // dialog state
  showDialog = false;
  editing?: Employee;

  departments = [
    { label: 'HR', value: 'HR' },
    { label: 'IT', value: 'IT' },
    { label: 'Finance', value: 'Finance' },
    { label: 'Operations', value: 'Operations' }
  ];

  constructor(
    private api: EmployeeService,
    private confirm: ConfirmationService,
    private toast: MessageService
  ) {}

  ngOnInit(): void { this.load(); }

  load() {
    this.api.list({
      search: this.search,
      department: this.department,
      jobTitle: this.jobTitle,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
      page: this.page,
      pageSize: this.pageSize
    }).subscribe({
      next: (res: Paged<Employee>) => { this.employees = res.items; this.total = res.total; },
      error: () => this.toast.add({severity:'error', summary:'Error', detail:'Failed to load employees'})
    });
  }

  onSort(field: string) {
    if (this.sortBy === field) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else { this.sortBy = field; this.sortDir = 'asc'; }
    this.page = 1; this.load();
  }

  openCreate() { this.editing = undefined; this.showDialog = true; }
  openEdit(e: Employee) { this.editing = { ...e }; this.showDialog = true; }
  onSaved() { this.showDialog = false; this.load(); this.toast.add({severity:'success', summary:'Saved'}); }
  onClosed() { this.showDialog = false; }
  
  clearFilters() {
    this.search = '';
    this.department = '';
    this.jobTitle = '';
    this.page = 1;
    this.load();
  }

  confirmDelete(e: Employee) {
    this.confirm.confirm({
      message: `Delete ${e.fullName}?`,
      header: 'Confirm',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Delete',
      rejectLabel: 'Cancel',
      accept: () => {
        this.api.remove(e.id!).subscribe({
          next: () => { this.load(); this.toast.add({severity:'success', summary:'Deleted'}); },
          error: () => this.toast.add({severity:'error', summary:'Error', detail:'Delete failed'})
        });
      }
    });
  }
}
