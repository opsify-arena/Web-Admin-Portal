import {
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const SKIP_HTTP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const httpToastInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.context.get(SKIP_HTTP_ERROR_TOAST)) {
    return next(req);
  }

  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const message =
        error.error?.message ||
        (typeof error.error === 'string' && error.error.trim()) ||
        error.statusText ||
        'Something went wrong. Please try again.';

      toast.error(message);
      return throwError(() => error);
    }),
  );
};
