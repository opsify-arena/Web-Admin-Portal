import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { DbinteceptorService } from '../dbinteceptor.service';
import {
  CreateRoleRequest,
  Role,
  RoleMutationResult,
  UpdateRoleRequest,
} from '../models/role.model';

@Injectable({
  providedIn: 'root',
})
export class RolesService {
  private db = inject(DbinteceptorService);

  getRoles(): Observable<Role[]> {
    return this.db.getRoles().pipe(map((res) => this.extractRoleList(res)));
  }

  getRoleById(id: number): Observable<Role | null> {
    return this.db.getRoleById(id).pipe(map((res) => this.extractSingleRole(res)));
  }

  createRole(request: CreateRoleRequest): Observable<RoleMutationResult> {
    return this.db.createRole(request).pipe(
      map((res) => ({
        message: this.extractSuccessMessage(res, 'Role created successfully.'),
        role: this.extractSingleRole(res) ?? undefined,
        raw: res,
      })),
    );
  }

  updateRole(
    id: number,
    request: UpdateRoleRequest,
  ): Observable<RoleMutationResult> {
    return this.db.updateRole(id, request).pipe(
      map((res) => ({
        message: this.extractSuccessMessage(res, 'Role updated successfully.'),
        role: this.extractSingleRole(res) ?? undefined,
        raw: res,
      })),
    );
  }

  extractErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const payload = error.error;

      if (payload && typeof payload === 'object') {
        const directMessage =
          payload.message ?? payload.Message ?? payload.detail;
        if (typeof directMessage === 'string' && directMessage.trim()) {
          return directMessage.trim();
        }

        if (payload.errors && typeof payload.errors === 'object') {
          const validationMessages = Object.values(payload.errors)
            .flat()
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
          if (validationMessages.length > 0) {
            return validationMessages.join(' ');
          }
        }

        if (typeof payload.title === 'string' && payload.title.trim()) {
          return payload.title.trim();
        }
      }

      if (typeof payload === 'string' && payload.trim()) {
        return payload.trim();
      }

      switch (error.status) {
        case 400:
          return 'Invalid role details provided.';
        case 401:
          return 'Unauthorized. Please login again.';
        case 403:
          return 'You do not have permission to perform this action.';
        case 404:
          return 'Role not found.';
        case 409:
          return 'A role with this name already exists.';
        case 500:
          return 'Internal server error. Please try again later.';
        default:
          return error.message || 'Failed to process role request.';
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'An unexpected error occurred.';
  }

  private extractRoleList(res: unknown): Role[] {
    if (Array.isArray(res)) {
      return res.map((item) => this.normalizeRole(item));
    }

    if (res && typeof res === 'object') {
      const obj = res as Record<string, unknown>;
      const candidates = [
        obj['data'],
        obj['roles'],
        obj['result'],
        obj['items'],
      ];
      for (const candidate of candidates) {
        if (Array.isArray(candidate)) {
          return candidate.map((item) => this.normalizeRole(item));
        }
      }
    }

    return [];
  }

  private extractSingleRole(res: unknown): Role | null {
    if (!res || typeof res !== 'object' || Array.isArray(res)) {
      return null;
    }

    const obj = res as Record<string, unknown>;
    const wrapped = [obj['data'], obj['role'], obj['result']].find(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object' && !Array.isArray(item),
    );
    const record = wrapped ?? obj;

    const rawId =
      record['roleid'] ??
      record['roleId'] ??
      record['id'] ??
      record['RoleId'] ??
      record['RoleID'];

    if (rawId === undefined || rawId === null) {
      return null;
    }

    return this.normalizeRole(record);
  }

  private normalizeRole(raw: unknown): Role {
    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
      string,
      unknown
    >;

    const rawId =
      obj['roleid'] ??
      obj['roleId'] ??
      obj['id'] ??
      obj['RoleId'] ??
      obj['RoleID'] ??
      0;

    const rawActive =
      obj['isActive'] ?? obj['IsActive'] ?? obj['active'] ?? true;

    return {
      roleid: Number(rawId),
      name: String(
        obj['name'] ??
          obj['Name'] ??
          obj['role'] ??
          obj['Role'] ??
          obj['roleName'] ??
          obj['RoleName'] ??
          obj['rolename'] ??
          '',
      ),
      description: String(obj['description'] ?? obj['Description'] ?? ''),
      isActive:
        typeof rawActive === 'boolean'
          ? rawActive
          : String(rawActive).toLowerCase() === 'true',
      createdBy: String(obj['createdBy'] ?? obj['CreatedBy'] ?? ''),
      createdOn: String(obj['createdOn'] ?? obj['CreatedOn'] ?? ''),
      updatedBy:
        (obj['updatedBy'] ?? obj['UpdatedBy'] ?? null) as string | null,
      updatedOn:
        (obj['updatedOn'] ?? obj['UpdatedOn'] ?? null) as string | null,
    };
  }

  private extractSuccessMessage(res: unknown, fallback: string): string {
    if (typeof res === 'string' && res.trim()) {
      return res.trim();
    }
    if (res && typeof res === 'object') {
      const obj = res as Record<string, unknown>;
      const msg = obj['message'] ?? obj['Message'] ?? obj['title'];
      if (typeof msg === 'string' && msg.trim()) {
        return msg.trim();
      }
    }
    return fallback;
  }
}
