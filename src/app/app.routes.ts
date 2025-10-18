import { Routes } from '@angular/router';
import { EmployeeListComponent } from './empolyees/employee-list.component';

export const routes: Routes = [
  { path: '', component: EmployeeListComponent },
  { path: '**', redirectTo: '' }
];
