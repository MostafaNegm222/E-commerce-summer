import { Component, computed, input } from '@angular/core';
import { IProduct } from '../../../models/iproduct';
import { CurrencyPipe } from '@angular/common';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-card',
  styleUrl: './card.css',
  templateUrl: './card.html',
})
export class Card {
  product = input<IProduct>()

  // Cloudinary sends the original upload unless a transformation is asked for,
  // so ask for a web-sized, auto-format, auto-quality version of it.
  protected readonly imageSrc = computed(() => {
    const url = this.product()?.image?.url ?? '';
    return url.includes('/image/upload/') ? url.replace('/image/upload/', '/image/upload/f_auto,q_auto,w_600/') : url;
  })
}
