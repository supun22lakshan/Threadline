import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  private readonly fb = inject(FormBuilder);
  private readonly cartService = inject(CartService);
  protected readonly cartItems$ = this.cartService.items$;
  protected readonly cartTotal$ = this.cartService.total$;
  protected readonly shipToDifferent = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    country: ['Sri Lanka', Validators.required],
    shippingAddress: [''],
    shippingCity: [''],
  });

  toggleDifferentAddress(checked: boolean): void {
    this.shipToDifferent.set(checked);
    const shippingAddress = this.form.controls.shippingAddress;
    const shippingCity = this.form.controls.shippingCity;

    if (checked) {
      shippingAddress.setValidators([Validators.required]);
      shippingCity.setValidators([Validators.required]);
    } else {
      shippingAddress.clearValidators();
      shippingCity.clearValidators();
      shippingAddress.setValue('');
      shippingCity.setValue('');
    }
    shippingAddress.updateValueAndValidity();
    shippingCity.updateValueAndValidity();
  }
}
