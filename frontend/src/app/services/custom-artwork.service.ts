import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface ArtworkUploadResponse {
  artworkId: string;
  filename: string;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class CustomArtworkService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  upload(dataUrl: string, filename: string): Observable<ArtworkUploadResponse> {
    const token = this.auth.getToken();
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
    return this.http.post<ArtworkUploadResponse>(
      `${environment.apiUrl}/custom-artwork`,
      { dataUrl, filename },
      { headers },
    );
  }
}
