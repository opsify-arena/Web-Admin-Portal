import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpContext,
  HttpHeaders,
  HttpParams,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { AppGlobals } from './app.global';
import { SKIP_HTTP_ERROR_TOAST } from './interceptors/http-toast.interceptor';
import { CreateRoleRequest, UpdateRoleRequest } from './models/role.model';
import { CreateUserRequest, UpdateUserRequest } from './models/user.model';

@Injectable({
  providedIn: 'root',
})
export class DbinteceptorService {
  private url: string = 'https://localhost:62330';
  private cookie = inject(CookieService);

  constructor(
    private http: HttpClient,
    private _global: AppGlobals,
  ) {}

  private _login = this.url + '/api/auth/login';
  private _roles = this.url + '/api/roles';
  private _users = this.url + '/api/users';

  private getAuthToken(): string {
    const directToken = this.cookie.get('token');
    if (directToken) {
      return directToken;
    }

    const rawData = this.cookie.get('data');
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        return parsed?.token || parsed?.access_token || '';
      } catch {
        return '';
      }
    }

    return '';
  }

  private getHeaders(includeAuth = true): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: '*/*',
    });

    if (includeAuth) {
      const token = this.getAuthToken();
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  private getSkipToastContext(): HttpContext {
    return new HttpContext().set(SKIP_HTTP_ERROR_TOAST, true);
  }

  login(body: any): Observable<any> {
    console.log('Base URL:', this._global.localAppUrl);
    console.log('Login URL:', this.url);
    console.log('Login this._login:', this._login);
    console.log('Request body:', body);
    return this.http.post<any>(this._login, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(false),
    });
  }

  getRoles(): Observable<any> {
    return this.http.get<any>(this._roles, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  getRoleById(id: number): Observable<any> {
    return this.http.get<any>(`${this._roles}/${id}`, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  createRole(body: CreateRoleRequest): Observable<any> {
    return this.http.post<any>(this._roles, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  updateRole(id: number, body: UpdateRoleRequest): Observable<any> {
    return this.http.put<any>(`${this._roles}/${id}`, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  getUsers(): Observable<any> {
    return this.http.get<any>(this._users, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this._users}/${id}`, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  getUsersByName(name: string): Observable<any> {
    const params = new HttpParams().set('name', name);
    return this.http.get<any>(this._users, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      params,
      context: this.getSkipToastContext(),
    });
  }

  getUsersByMobile(mobile: string): Observable<any> {
    const params = new HttpParams().set('mobile', mobile);
    return this.http.get<any>(this._users, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      params,
      context: this.getSkipToastContext(),
    });
  }

  getUsersByRole(role: string): Observable<any> {
    const params = new HttpParams().set('role', role);
    return this.http.get<any>(this._users, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      params,
      context: this.getSkipToastContext(),
    });
  }

  getUsersByStatus(isActive: boolean): Observable<any> {
    const params = new HttpParams().set('isActive', String(isActive));
    return this.http.get<any>(this._users, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      params,
      context: this.getSkipToastContext(),
    });
  }

  createUser(body: CreateUserRequest): Observable<any> {
    return this.http.post<any>(this._users, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }

  updateUser(id: number, body: UpdateUserRequest): Observable<any> {
    return this.http.put<any>(`${this._users}/${id}`, body, {
      observe: 'body',
      withCredentials: false,
      headers: this.getHeaders(),
      context: this.getSkipToastContext(),
    });
  }
}
