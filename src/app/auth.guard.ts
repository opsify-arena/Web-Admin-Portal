import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ToastService } from './services/toast.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private router: Router,
    private _cookie: CookieService,
    private toast: ToastService,
  ) { }
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): boolean {
    var data: any = {};
    if (this._cookie.get("data") != "") {
      data = JSON.parse(this._cookie.get("data"));
    }

    if (data.access_token != undefined)
      return true;
    this.toast.warning('Please login to continue');
    this.router.navigate(['/login']);
    return false;
  }
}
