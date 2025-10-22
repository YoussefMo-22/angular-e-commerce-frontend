import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../core/services/auth.service';
import { IRegister } from '../core/interfaces/auth.interface';
import { IAddress } from '../core/interfaces/user.interface';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';

// ✅ Angular Material imports
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select'; // ✅ Add this
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSelectModule,
  ],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class Register {
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);
  loading = false;

  registerForm = new FormGroup({
    name: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(3)]),
    phone: new FormControl(''),
    addresses: new FormGroup({
      label: new FormControl(''),
      street: new FormControl(''),
      city: new FormControl(''),
      country: new FormControl(''),
      postalCode: new FormControl(''),
      isDefault: new FormControl(false),
    }),
  });

  register() {
    if (this.registerForm.invalid) return;

    const formValue = this.registerForm.value;
    const payload: IRegister = {
      name: formValue.name!,
      email: formValue.email!,
      password: formValue.password!,
      phone: formValue.phone!,
      addresses: [formValue.addresses! as IAddress], // ✅ wrap in array
    };

    this.loading = true;

    this.authService.register(payload).subscribe({
      next: (data) => {
        this.loading = false;
        this.snackBar.open('Account created successfully 🎉', 'OK', { duration: 3000 });
      },
      error: (err) => {
        this.loading = false;
        this.snackBar.open('Registration failed. Please try again ❌', 'OK', { duration: 3000 });
        console.error(err);
      },
    });
  }
  goToLogin() {
    this.router.navigate(['/login']);
  }

}
