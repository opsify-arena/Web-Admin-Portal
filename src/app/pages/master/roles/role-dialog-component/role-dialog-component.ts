import { ChangeDetectorRef, Component, Inject, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  CreateRoleRequest,
  RoleDialogData,
  RoleDialogResult,
  UpdateRoleRequest,
} from '../../../../models/role.model';
import { RolesService } from '../../../../services/roles.service';
import { ToastService } from '../../../../services/toast.service';

@Component({
  selector: 'app-role-dialog-component',
  standalone: false,
  templateUrl: './role-dialog-component.html',
  styleUrl: './role-dialog-component.scss',
})
export class RoleDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private rolesService = inject(RolesService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  isSubmitting = signal(false);
  apiError = signal('');

  constructor(
    public dialogRef: MatDialogRef<RoleDialogComponent, RoleDialogResult>,
    @Inject(MAT_DIALOG_DATA) public data: RoleDialogData,
  ) {}

  get isEditMode(): boolean {
    return this.data?.mode === 'EDIT';
  }

  get dialogTitle(): string {
    return this.isEditMode ? 'Edit Role' : 'Add New Role';
  }

  get submitLabel(): string {
    if (this.isSubmitting()) {
      return this.isEditMode ? 'Updating...' : 'Adding...';
    }
    return this.isEditMode ? 'Update' : 'Add New Role';
  }

  ngOnInit(): void {
    const role = this.data?.role;

    this.form = this.fb.group({
      roleid: [
        {
          value: this.isEditMode ? (role?.roleid ?? '') : '',
          disabled: true,
        },
      ],
      name: [
        this.isEditMode ? (role?.name ?? '') : '',
        [Validators.required, Validators.maxLength(100)],
      ],
      description: [
        this.isEditMode ? (role?.description ?? '') : '',
        [Validators.maxLength(500)],
      ],
      isActive: [this.isEditMode ? (role?.isActive ?? true) : true],
    });
  }

  onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    const nameControl = this.form.get('name');
    const trimmedName = String(nameControl?.value ?? '').trim();
    if (!trimmedName) {
      nameControl?.setValue('');
      nameControl?.markAsTouched();
      this.form.markAllAsTouched();
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const description = String(this.form.get('description')?.value ?? '').trim();
    const isActive = Boolean(this.form.get('isActive')?.value);

    this.apiError.set('');
    this.isSubmitting.set(true);
    this.dialogRef.disableClose = true;

    if (this.isEditMode && this.data.role) {
      const payload: UpdateRoleRequest = {
        name: trimmedName,
        description,
        isActive,
      };

      this.rolesService.updateRole(this.data.role.roleid, payload).subscribe({
        next: (result) => {
          this.isSubmitting.set(false);
          this.dialogRef.disableClose = false;
          this.toast.success(result.message, 'Success');
          this.dialogRef.close({ success: true });
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.handleSubmissionError(err);
        },
      });
      return;
    }

    const payload: CreateRoleRequest = {
      name: trimmedName,
      description,
      isActive,
    };

    this.rolesService.createRole(payload).subscribe({
      next: (result) => {
        this.isSubmitting.set(false);
        this.dialogRef.disableClose = false;
        this.toast.success(result.message, 'Success');
        this.dialogRef.close({ success: true });
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.handleSubmissionError(err);
      },
    });
  }

  onCancel(): void {
    if (this.isSubmitting()) {
      return;
    }
    this.dialogRef.close({ success: false });
  }

  private handleSubmissionError(err: unknown): void {
    const errorMessage = this.rolesService.extractErrorMessage(err);
    this.apiError.set(errorMessage);
    this.isSubmitting.set(false);
    this.dialogRef.disableClose = false;
    this.toast.error(errorMessage, 'Error');
    this.cdr.markForCheck();
  }
}
