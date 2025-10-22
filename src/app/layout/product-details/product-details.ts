import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule, FormsModule],
  templateUrl: './product-details.html',
  styleUrls: ['./product-details.css']
})
export class ProductDetailsComponent implements OnInit {
  product: any = null;
  loading = false;
  quantity = 1;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.loadProduct(slug);
  }

  loadProduct(slug: string) {
    this.loading = true;
    this.productService.getProduct(slug).subscribe({
      next: res => {
        this.product = res.data;
        this.product.currentImageIndex = 0;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  addToCart() {
    this.cartService.addToCart(this.product._id, this.quantity).subscribe({
      next: res => this.snackBar.open('Added to cart', 'Close', { duration: 2500 }),
      error: err => this.snackBar.open('Failed to add', 'Close', { duration: 3000 })
    });
  }

  nextImage() {
    if (this.product.images?.length > 1) {
      this.product.currentImageIndex = (this.product.currentImageIndex + 1) % this.product.images.length;
      this.cdr.detectChanges();
    }
  }

  prevImage() {
    if (this.product.images?.length > 1) {
      this.product.currentImageIndex = (this.product.currentImageIndex - 1 + this.product.images.length) % this.product.images.length;
      this.cdr.detectChanges();
    }
  }
}
