export interface Employee {
  id?: number;
  fullName: string;
  department: string;
  jobTitle: string;
  salary: number;
  hireDate: string; // ISO string
}

export interface Paged<T> {
  total: number;
  items: T[];
}
