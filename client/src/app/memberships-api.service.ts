import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';
import { Membership, MembershipInput } from './membership';

@Injectable({ providedIn: 'root' })
export class MembershipsApiService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/memberships';

  list(): Observable<Membership[]> {
    return this.http.get<Membership[]>(this.url).pipe(timeout(10000));
  }

  add(input: MembershipInput): Observable<Membership> {
    return this.http.post<Membership>(this.url, input).pipe(timeout(10000));
  }

  remove(id: string): Observable<Membership> {
    const targetUrl = `${this.url}/${encodeURIComponent(id)}`;
    return this.http.delete<Membership>(targetUrl).pipe(timeout(10000));
  }
}
