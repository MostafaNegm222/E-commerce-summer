import { Component, inject } from '@angular/core';
import { PageSection } from '../../../components/global/page-section/page-section';
import { ProductService } from '../../../services/product-service';
import { ProductCard } from '../../../components/admin/product-card/product-card';
import { PlaceholderCard } from '../../../components/admin/placeholder-card/placeholder-card';
import { Router } from '@angular/router';
import { EmptyState } from '../../../components/global/empty-state/empty-state';

@Component({
  imports: [PageSection,  ProductCard, PlaceholderCard, EmptyState],
  selector: 'app-manage-products',
  styleUrl: './manage-products.css',
  templateUrl: './manage-products.html',
})
export class ManageProducts {

  productService = inject(ProductService)
  router = inject(Router)
}
