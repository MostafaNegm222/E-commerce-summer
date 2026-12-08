import { Component, inject } from '@angular/core';
import { PageSection } from '../../../components/global/page-section/page-section';
import { ProductService } from '../../../services/product-service';
import { Placeholder } from '../../../components/products/placeholder/placeholder';
import { Card } from '../../../components/products/card/card';
import { Router } from '@angular/router';
import { Search } from '../../../components/products/search/search';
import { Sort } from '../../../components/products/sort/sort';
import { Filter } from '../../../components/products/filter/filter';
import { Pagination } from '../../../components/products/pagination/pagination';
import { EmptyState } from '../../../components/global/empty-state/empty-state';

@Component({
  imports: [PageSection, Placeholder, Card, Search, Sort, Filter, Pagination, EmptyState],
selector: 'app-products',
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products {

  productService = inject(ProductService)
  router = inject(Router)

  // True while a search word or a category is narrowing the list, so the empty
  // state can say nothing matched instead of leaving the page blank.
  hasFilters () {
    return !!this.productService.search() || !!this.productService.category()
  }

  clearFilters () {
    this.productService.search.set('')
    this.productService.category.set('')
    this.productService.page.set(1)
  }
}
