export interface User {
  userid: number;
  fullName: string;
  mobile: string;
  email: string;
  roleId: number;
  roleName?: string;
  isActive: boolean;
  createdBy: string;
  createdOn: string;
  updatedBy?: string | null;
  updatedOn?: string | null;
}

export interface CreateUserRequest {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
  roleId: number;
  isActive: boolean;
}

export interface UpdateUserRequest {
  fullName: string;
  mobile: string;
  email: string;
  roleId: number;
  isActive: boolean;
  password?: string;
}

export interface UserDialogData {
  mode: 'ADD' | 'EDIT';
  user?: User;
}

export interface UserDialogResult {
  success: boolean;
}

export interface UserMutationResult {
  message: string;
  user?: User;
  raw?: unknown;
}
