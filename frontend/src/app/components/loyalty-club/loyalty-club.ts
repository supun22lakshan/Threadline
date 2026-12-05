import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LoyaltyService, LoyaltySummary } from '../../services/loyalty.service';

@Component({
  selector: 'app-loyalty-club',
  imports: [CommonModule, RouterLink, DatePipe, DecimalPipe, PercentPipe],
  templateUrl: './loyalty-club.html',
  styleUrl: './loyalty-club.css',
})
export class LoyaltyClub implements OnInit {
  private readonly loyaltyService = inject(LoyaltyService);
  protected readonly account = signal<LoyaltySummary | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  ngOnInit(): void {
    this.loyaltyService.getMyAccount().subscribe({
      next: (account) => { this.account.set(account); this.loading.set(false); },
      error: () => { this.error.set(true); this.loading.set(false); },
    });
  }

  protected tierClass(tier: string): string {
    return `loyalty-card--${tier.toLowerCase()}`;
  }
}
