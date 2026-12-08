import { Injectable } from '@angular/core';
import { toast } from 'ngx-sonner';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  success(message: string, description?: string): string | number {
    return toast.success(message, description ? { description } : undefined);
  }

  error(message: string, description?: string): string | number {
    return toast.error(message, description ? { description } : undefined);
  }

  info(message: string, description?: string): string | number {
    return toast.info(message, description ? { description } : undefined);
  }

  warning(message: string, description?: string): string | number {
    return toast.warning(message, description ? { description } : undefined);
  }

  loading(message: string, description?: string): string | number {
    return toast.loading(message, description ? { description } : undefined);
  }

  dismiss(id?: string | number): string | number | undefined {
    return toast.dismiss(id);
  }
}
