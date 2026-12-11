import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { DbinteceptorService } from '../dbinteceptor.service';
import { Role } from '../models/role.model';
import {
  CreateUserRequest,
  UpdateUserRequest,
  User,
  UserMutationResult,
} from '../models/user.model';
import { RolesService } from './roles.service';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private db = inject(DbinteceptorService);
  private rolesService = inject(RolesService);

  getUsers(): Observable<User[]> {
    return this.db.getUsers().pipe(map((res) => this.extractUserList(res)));
  }

  getUserById(id: number): Observable<User | null> {
    return this.db.getUserById(id).pipe(map((res) => this.extractSingleUser(res)));
  }

  getUserForEdit(
    id: number,
  ): Observable<{ user: User | null; editablePassword: string }> {
    return this.db.getUserById(id).pipe(
      map((res) => {
        const record = this.extractSingleRecord(res);
        if (!record) {
          return { user: null, editablePassword: '' };
        }

        const rawPassword = record['password'] ?? record['Password'];
        const passwordText =
          typeof rawPassword === 'string' &&
          rawPassword.length > 0 &&
          !this.isBcryptHash(rawPassword)
            ? rawPassword
            : '';

        return {
          user: this.normalizeUser(record),
          editablePassword: passwordText,
        };
      }),
    );
  }

  getUsersByName(name: string): Observable<User[]> {
    return this.db
      .getUsersByName(name)
      .pipe(map((res) => this.extractUserList(res)));
  }

  getUsersByMobile(mobile: string): Observable<User[]> {
    return this.db
      .getUsersByMobile(mobile)
      .pipe(map((res) => this.extractUserList(res)));
  }

  getUsersByRole(role: string): Observable<User[]> {
    return this.db
      .getUsersByRole(role)
      .pipe(map((res) => this.extractUserList(res)));
  }

  getUsersByStatus(isActive: boolean): Observable<User[]> {
    return this.db
      .getUsersByStatus(isActive)
      .pipe(map((res) => this.extractUserList(res)));
  }

  getActiveRoles(): Observable<Role[]> {
    return this.rolesService
      .getRoles()
      .pipe(map((roles) => roles.filter((role) => role.isActive)));
  }

  createUser(request: CreateUserRequest): Observable<UserMutationResult> {
    return this.db.createUser(request).pipe(
      map((res) => ({
        message: this.extractSuccessMessage(res, 'User created successfully.'),
        user: this.extractSingleUser(res) ?? undefined,
        raw: res,
      })),
    );
  }

  updateUser(
    id: number,
    request: UpdateUserRequest,
  ): Observable<UserMutationResult> {
    return this.db.updateUser(id, request).pipe(
      map((res) => ({
        message: this.extractSuccessMessage(res, 'User updated successfully.'),
        user: this.extractSingleUser(res) ?? undefined,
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
            .filter(
              (item): item is string =>
                typeof item === 'string' && item.trim().length > 0,
            );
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
          return 'Invalid user details provided.';
        case 401:
          return 'Unauthorized. Please login again.';
        case 403:
          return 'You do not have permission to perform this action.';
        case 404:
          return 'User not found.';
        case 409:
          return 'A user with these details already exists.';
        case 500:
          return 'Internal server error. Please try again later.';
        default:
          return error.message || 'Failed to process user request.';
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return 'An unexpected error occurred.';
  }

  private extractUserList(res: unknown): User[] {
    if (Array.isArray(res)) {
      return res.map((item) => this.normalizeUser(item));
    }

    if (res && typeof res === 'object') {
      const obj = res as Record<string, unknown>;
      const candidates = [
        obj['data'],
        obj['users'],
        obj['result'],
        obj['items'],
      ];
      for (const candidate of candidates) {
        if (Array.isArray(candidate)) {
          return candidate.map((item) => this.normalizeUser(item));
        }
      }
    }

    return [];
  }

  private extractSingleUser(res: unknown): User | null {
    const record = this.extractSingleRecord(res);
    return record ? this.normalizeUser(record) : null;
  }

  private extractSingleRecord(res: unknown): Record<string, unknown> | null {
    if (!res || typeof res !== 'object' || Array.isArray(res)) {
      return null;
    }

    const obj = res as Record<string, unknown>;
    const wrapped = [obj['data'], obj['user'], obj['result']].find(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object' && !Array.isArray(item),
    );
    const record = wrapped ?? obj;

    const rawId =
      record['userid'] ??
      record['userId'] ??
      record['id'] ??
      record['UserId'] ??
      record['UserID'];

    if (rawId === undefined || rawId === null) {
      return null;
    }

    return record;
  }

  private isBcryptHash(value: string): boolean {
    return /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value.trim());
  }

  private normalizeUser(raw: unknown): User {
    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
      string,
      unknown
    >;

    const rawId =
      obj['userid'] ??
      obj['userId'] ??
      obj['id'] ??
      obj['UserId'] ??
      obj['UserID'] ??
      0;

    const rawRoleId =
      obj['roleId'] ??
      obj['roleid'] ??
      obj['RoleId'] ??
      obj['RoleID'] ??
      0;

    const rawActive =
      obj['isActive'] ??
      obj['is_Active'] ??
      obj['is_active'] ??
      obj['IsActive'] ??
      obj['active'] ??
      true;

    return {
      userid: Number(rawId),
      fullName: String(
        obj['fullName'] ??
          obj['fullname'] ??
          obj['FullName'] ??
          obj['name'] ??
          obj['Name'] ??
          '',
      ),
      mobile: String(
        obj['mobile'] ?? obj['Mobile'] ?? obj['phone'] ?? obj['Phone'] ?? '',
      ),
      email: String(obj['email'] ?? obj['Email'] ?? ''),
      roleId: Number(rawRoleId),
      roleName: String(
        obj['roleName'] ??
          obj['rolename'] ??
          obj['RoleName'] ??
          obj['role'] ??
          obj['Role'] ??
          '',
      ),
      isActive:
        typeof rawActive === 'boolean'
          ? rawActive
          : String(rawActive).toLowerCase() === 'true' ||
            String(rawActive) === '1',
      createdBy: String(
        obj['createdBy'] ?? obj['CreatedBy'] ?? obj['created_by'] ?? '',
      ),
      createdOn: String(
        obj['createdOn'] ?? obj['CreatedOn'] ?? obj['created_on'] ?? '',
      ),
      updatedBy: (obj['updatedBy'] ??
        obj['UpdatedBy'] ??
        obj['updated_by'] ??
        null) as string | null,
      updatedOn: (obj['updatedOn'] ??
        obj['UpdatedOn'] ??
        obj['updated_on'] ??
        null) as string | null,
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
