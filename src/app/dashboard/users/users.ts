import { AuthService } from './../../core/services/auth.service';
import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { IUser } from '../../core/interfaces/user.interface';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    MatCardModule,
    MatTableModule,
    MatSortModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatFormFieldModule,
    CommonModule
  ],
  templateUrl: './users.html',
  styleUrls: ['./users.css']
})
export class Users implements OnInit {
  displayedColumns = ['name', 'email', 'phone', 'role', 'status'];
  dataSource = new MatTableDataSource<IUser>([]);
  allUsers: IUser[] = []; 
  loading = true;

  selectedRole: string = '';

  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.fetchUsers();
  }

  fetchUsers(): void {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (res) => {
        this.allUsers = res.data;
        this.dataSource = new MatTableDataSource(res.data);
        this.dataSource.sort = this.sort;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load users', 'Close', { duration: 3000 });
        this.cdr.detectChanges();
      },
    });
  }

  // Search by name or email
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.filter = filterValue;
  }

  // Filter by Role (Admin/User/All)
  filterByRole(): void {
    if (this.selectedRole === '') {
      this.dataSource.data = [...this.allUsers];
    } else {
      this.dataSource.data = this.allUsers.filter(user => user.role === this.selectedRole);
    }
  }

  // Toggle Active/Inactive Status
  toggleStatus(userId: string): void {
    this.userService.toggleUserStatus(userId).subscribe({
      next: (res) => {
        this.snackBar.open(res.message, 'Close', { duration: 2000 });
        this.fetchUsers();
      },
      error: () => {
        this.snackBar.open('Error toggling user status', 'Close', { duration: 2000 });
      },
    });
  }

  // Open Dialog for Creating a New Admin
  openCreateAdminDialog(): void {
    const dialogRef = this.dialog.open(CreateAdminDialog, {
      width: '400px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((formData) => {
      if (formData) {
        this.authService.registerAdmin(formData).subscribe({
          next: () => {
            this.snackBar.open('New admin created successfully!', 'Close', { duration: 3000 });
            this.fetchUsers();
          },
          error: () => {
            this.snackBar.open('Failed to create admin', 'Close', { duration: 3000 });
          },
        });
      }
    });
  }
}

// Create Admin Dialog Component
@Component({
  selector: 'app-create-admin-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    CommonModule
  ],
  template: `
    <h2 mat-dialog-title>Create New Admin</h2>
    <form [formGroup]="adminForm" (ngSubmit)="onSubmit()">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Name</mat-label>
        <input matInput formControlName="name" required />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email</mat-label>
        <input matInput formControlName="email" required />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Password</mat-label>
        <input matInput type="password" formControlName="password" required />
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Phone</mat-label>
        <input matInput formControlName="phone" />
      </mat-form-field>

      <div class="dialog-actions">
        <button mat-stroked-button type="button" (click)="closeDialog()">Cancel</button>
        <button mat-raised-button color="primary" type="submit" [disabled]="adminForm.invalid">Create</button>
      </div>
    </form>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 12px; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }
  `]
})
export class CreateAdminDialog {
  adminForm: FormGroup;

  constructor(private fb: FormBuilder, private dialogRef: MatDialogRef<CreateAdminDialog>) {
    this.adminForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      phone: ['']
    });
  }

  onSubmit(): void {
    if (this.adminForm.valid) {
      this.dialogRef.close(this.adminForm.value);
    }
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
