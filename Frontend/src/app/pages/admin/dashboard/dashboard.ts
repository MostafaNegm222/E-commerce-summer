import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from '../../../components/admin/product-card/product-card';
import { StateCard } from '../../../components/admin/state-card/state-card';
import { ProductService } from '../../../services/product-service';
import { PageSection } from '../../../components/global/page-section/page-section';
import { EmptyState } from '../../../components/global/empty-state/empty-state';

@Component({
  imports: [ProductCard, StateCard, PageSection, EmptyState, RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
    productsService = inject(ProductService)

    // The statistics endpoint groups by category, so the category name is in
    // `category`. Older payloads used `_id`, so fall back to it.
    label (state:any) {
      return state?.category || state?._id || 'category'
    }
}
