import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface TryOnResponse {
  mode: 'provider' | 'simulation';
  previewImageUrl: string | null;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class TryOnService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  preview(personImageDataUrl: string, garmentImageUrl: string, garmentName: string): Observable<TryOnResponse> {
    const token = this.auth.getToken();
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
    return this.http.post<TryOnResponse>(`${environment.apiUrl}/try-on`, {
      personImageDataUrl, garmentImageUrl, garmentName, consent: true,
    }, { headers });
  }
}
