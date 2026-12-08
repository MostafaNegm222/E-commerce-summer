import { Component, inject, OnInit } from '@angular/core';
import { PageSection } from '../../../components/global/page-section/page-section';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product-service';
import { Placeholder } from '../../../components/products/placeholder/placeholder';
import { EmptyState } from '../../../components/global/empty-state/empty-state';
import { CurrencyPipe, DatePipe } from '@angular/common';

@Component({
  imports: [PageSection, Placeholder, EmptyState, CurrencyPipe, DatePipe, RouterLink],
  selector: 'app-product-details',
  styleUrl: './product-details.css',
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  ngOnInit(): void {
    this.productServices.id.set(this.route.snapshot.params["id"]);
  }
  route = inject(ActivatedRoute)
  router = inject(Router)
  productServices = inject(ProductService)
}
