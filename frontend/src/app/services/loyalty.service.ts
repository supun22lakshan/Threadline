import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoyaltySummary {
  memberId: string;
  tier: 'Bronze' | 'Silver' | 'Gold';
  pointsBalance: number;
  lifetimePoints: number;
  completedOrders: number;
  discountRate: number;
  nextTier: 'Silver' | 'Gold' | null;
  ordersToNextTier: number;
  progress: number;
  activePerks: string[];
  recentTransactions: Array<{
    type: string;
    points: number;
    description: string;
    createdAt: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class LoyaltyService {
  private readonly http = inject(HttpClient);

  getMyAccount(): Observable<LoyaltySummary> {
    return this.http.get<LoyaltySummary>(`${environment.apiUrl}/loyalty/me`);
  }
}
