import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ToastService } from './services/toast.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(
    private router: Router,
    private _cookie: CookieService,
    private toast: ToastService,
  ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): boolean {
    let data: Record<string, unknown> = {};
    const rawData = this._cookie.get('data');
    if (rawData) {
      try {
        data = JSON.parse(rawData);
      } catch {
        data = {};
      }
    }

    const token =
      data['access_token'] ?? data['token'] ?? (this._cookie.get('token') || undefined);

    if (token !== undefined && token !== '') {
      return true;
    }

    this.toast.warning('Please login to continue');
    this.router.navigate(['/login']);
    return false;
  }
}
