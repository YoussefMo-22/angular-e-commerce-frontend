import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  user: any = {};
  loading = false;

  constructor(private userService: UserService, private snackBar: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile() {
    this.loading = true;
    this.userService.getMe().subscribe({
      next: res => {
        this.user = res.data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => { console.error(err); this.loading = false; }
    });
  }

  saveProfile() {
    this.userService.updateProfile(this.user).subscribe({
      next: res => this.snackBar.open('Profile updated', 'Close', { duration: 2500 }),
      error: err => this.snackBar.open('Failed to update', 'Close', { duration: 3000 })
    });
  }
}
