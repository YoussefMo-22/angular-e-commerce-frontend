import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { MatIcon } from "@angular/material/icon";

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatIcon
],
  templateUrl: './shop.html',
  styleUrls: ['./shop.css'],
})
export class ShopComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  loading = false;
  error = '';

  filters = {
    category: '',
    search: '',
    minPrice: null as number | null,
    maxPrice: null as number | null,
  };

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.categoryService.getAllCategories().subscribe({
      next: res => {
        this.categories = res.data;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = 'Failed to load categories';
        console.error(err);
      },
    });
  }

  loadProducts() {
    this.loading = true;
    this.productService.getFeaturedProducts(this.filters as any).subscribe({
      next: res => {
        this.products = res.data.map(p => ({ ...p, currentImageIndex: 0 }));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = 'Failed to load products';
        this.loading = false;
        console.error(err);
      },
    });
  }

  applyFilters() {
    this.loadProducts();
  }

  resetFilters() {
    this.filters = { category: '', search: '', minPrice: null, maxPrice: null };
    this.loadProducts();
  }

  nextImage(product: any) {
    if (product.images?.length > 1) {
      product.currentImageIndex = (product.currentImageIndex + 1) % product.images.length;
      this.cdr.detectChanges();
    }
  }

  prevImage(product: any) {
    if (product.images?.length > 1) {
      product.currentImageIndex = (product.currentImageIndex - 1 + product.images.length) % product.images.length;
      this.cdr.detectChanges();
    }
  }
}
