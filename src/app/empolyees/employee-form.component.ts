import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { Employee } from '../models/employee.model';
import { EmployeeService } from '../services/employee.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-employee-form',
  templateUrl: './employee-form.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    CalendarModule,
    ButtonModule,
    DropdownModule
  ],
  providers: [MessageService]
})
export class EmployeeFormComponent implements OnChanges {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Input() model?: Employee;
  @Output() saved = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  form: FormGroup;

  departments = ['HR','IT','Finance','Operations','Marketing'];

  constructor(private fb: FormBuilder, private api: EmployeeService, private toast: MessageService) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(150)]],
      department: ['', [Validators.required, Validators.maxLength(100)]],
      jobTitle: ['', [Validators.required, Validators.maxLength(100)]],
      salary: [0, [Validators.required, Validators.min(0)]],
      hireDate: ['', [Validators.required]]
    });
  }

  ngOnChanges(): void {
    if (this.model) {
      const dateStr = this.model.hireDate ? new Date(this.model.hireDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      this.form.reset({
        fullName: this.model.fullName,
        department: this.model.department,
        jobTitle: this.model.jobTitle,
        salary: this.model.salary,
        hireDate: dateStr
      });
    } else {
      this.form.reset({
        fullName: '',
        department: '',
        jobTitle: '',
        salary: 0,
        hireDate: new Date().toISOString().split('T')[0]
      });
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.add({severity:'warn', summary:'Validation', detail:'Please fill required fields'});
      return;
    }

    const v = this.form.value;
    const payload: Employee = {
      id: this.model?.id,
      fullName: v.fullName,
      department: v.department,
      jobTitle: v.jobTitle,
      salary: v.salary,
      hireDate: new Date(v.hireDate).toISOString()
    };

    if (payload.id) {
      this.api.update(payload.id, payload).subscribe({
        next: () => { this.saved.emit(); this.close(); },
        error: () => this.toast.add({severity:'error', summary:'Error', detail:'Save failed'})
      });
    } else {
      this.api.create(payload).subscribe({
        next: () => { this.saved.emit(); this.close(); },
        error: () => this.toast.add({severity:'error', summary:'Error', detail:'Save failed'})
      });
    }
  }

  close() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.closed.emit();
  }

  get f() { return this.form.controls; }
}
