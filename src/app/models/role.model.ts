export interface Role {
  roleid: number;
  name: string;
  description: string;
  isActive: boolean;
  createdBy: string;
  createdOn: string;
  updatedBy?: string | null;
  updatedOn?: string | null;
}

export interface CreateRoleRequest {
  name: string;
  description: string;
  isActive: boolean;
}

export interface UpdateRoleRequest {
  name: string;
  description: string;
  isActive: boolean;
}

export interface RoleDialogData {
  mode: 'ADD' | 'EDIT';
  role?: Role;
}

export interface RoleDialogResult {
  success: boolean;
}

export interface RoleMutationResult {
  message: string;
  role?: Role;
  raw?: unknown;
}
