import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Role } from '../../../../models/role.model';
import {
  CreateUserRequest,
  UpdateUserRequest,
  UserDialogData,
  UserDialogResult,
} from '../../../../models/user.model';
import { ToastService } from '../../../../services/toast.service';
import { UsersService } from '../../../../services/users.service';

function optionalMinLengthValidator(minLength: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = String(control.value ?? '');
    if (!raw) {
      return null;
    }
    return raw.length < minLength
      ? { minlength: { requiredLength: minLength, actualLength: raw.length } }
      : null;
  };
}

@Component({
  selector: 'app-user-dialog-component',
  standalone: false,
  templateUrl: './user-dialog-component.html',
  styleUrl: './user-dialog-component.scss',
})
export class UserDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private usersService = inject(UsersService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  activeRoles = signal<Role[]>([]);
  isLoadingRoles = signal(false);
  rolesError = signal('');
  isSubmitting = signal(false);
  apiError = signal('');
  showPassword = signal(false);

  constructor(
    public dialogRef: MatDialogRef<UserDialogComponent, UserDialogResult>,
    @Inject(MAT_DIALOG_DATA) public data: UserDialogData,
  ) {}

  get isEditMode(): boolean {
    return this.data?.mode === 'EDIT';
  }

  get dialogTitle(): string {
    return this.isEditMode ? 'Edit User' : 'Add New User';
  }

  get submitLabel(): string {
    if (this.isSubmitting()) {
      return this.isEditMode ? 'Updating...' : 'Adding...';
    }
    return this.isEditMode ? 'Update' : 'Add New User';
  }

  ngOnInit(): void {
    const user = this.data?.user;

    this.form = this.fb.group({
      userid: [
        {
          value: this.isEditMode ? (user?.userid ?? '') : '',
          disabled: true,
        },
      ],
      fullName: [
        this.isEditMode ? (user?.fullName ?? '') : '',
        [Validators.required, Validators.maxLength(120)],
      ],
      mobile: [
        this.isEditMode ? (user?.mobile ?? '') : '',
        [Validators.required, Validators.pattern(/^[0-9]{7,15}$/)],
      ],
      email: [
        this.isEditMode ? (user?.email ?? '') : '',
        [Validators.required, Validators.email, Validators.maxLength(150)],
      ],
      password: [
        '',
        this.isEditMode
          ? [optionalMinLengthValidator(6), Validators.maxLength(100)]
          : [Validators.required, Validators.minLength(6), Validators.maxLength(100)],
      ],
      roleId: [
        this.isEditMode && user?.roleId ? user.roleId : '',
        [Validators.required],
      ],
      isActive: [this.isEditMode ? (user?.isActive ?? true) : true],
    });

    this.showPassword.set(this.isEditMode);
    this.loadActiveRoles();

    if (this.isEditMode && user?.userid) {
      this.loadUserDetailsForEdit(user.userid);
    }
  }

  loadUserDetailsForEdit(userId: number): void {
    this.usersService.getUserForEdit(userId).subscribe({
      next: ({ user, editablePassword }) => {
        if (user) {
          this.form.patchValue({
            fullName: user.fullName,
            mobile: user.mobile,
            email: user.email,
            roleId: user.roleId || this.form.get('roleId')?.value,
            isActive: user.isActive,
          });
        }
        const passwordControl = this.form.get('password');
        if (editablePassword && passwordControl && !passwordControl.dirty) {
          passwordControl.setValue(editablePassword);
        }
        this.cdr.markForCheck();
      },
      error: () => {
        // Keep the row values already passed into the dialog if detail fetch fails.
      },
    });
  }

  loadActiveRoles(): void {
    this.isLoadingRoles.set(true);
    this.rolesError.set('');
    this.cdr.markForCheck();

    this.usersService.getActiveRoles().subscribe({
      next: (roles) => {
        this.activeRoles.set(roles);
        this.isLoadingRoles.set(false);
        if (roles.length === 0) {
          this.rolesError.set(
            'No active roles are available. Please activate or create a role first.',
          );
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.activeRoles.set([]);
        this.isLoadingRoles.set(false);
        const msg = this.usersService.extractErrorMessage(err);
        this.rolesError.set(`Failed to load active roles: ${msg}`);
        this.toast.error(msg, 'Error');
        this.cdr.markForCheck();
      },
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    const fullNameControl = this.form.get('fullName');
    const trimmedName = String(fullNameControl?.value ?? '').trim();
    if (!trimmedName) {
      fullNameControl?.setValue('');
      fullNameControl?.markAsTouched();
    }

    const mobileControl = this.form.get('mobile');
    const trimmedMobile = String(mobileControl?.value ?? '').trim();
    mobileControl?.setValue(trimmedMobile);

    const emailControl = this.form.get('email');
    const trimmedEmail = String(emailControl?.value ?? '').trim();
    emailControl?.setValue(trimmedEmail);

    const rawPassword = String(this.form.get('password')?.value ?? '');
    if (!this.isEditMode && !rawPassword.trim()) {
      this.form.get('password')?.setValue('');
      this.form.get('password')?.markAsTouched();
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const roleId = Number(this.form.get('roleId')?.value);
    const isActive = Boolean(this.form.get('isActive')?.value);

    this.apiError.set('');
    this.isSubmitting.set(true);
    this.dialogRef.disableClose = true;
    this.cdr.markForCheck();

    if (this.isEditMode && this.data.user) {
      const payload: UpdateUserRequest = {
        fullName: trimmedName,
        mobile: trimmedMobile,
        email: trimmedEmail,
        roleId,
        isActive,
      };

      if (rawPassword.trim()) {
        payload.password = rawPassword;
      }

      this.usersService.updateUser(this.data.user.userid, payload).subscribe({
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

    const payload: CreateUserRequest = {
      fullName: trimmedName,
      mobile: trimmedMobile,
      email: trimmedEmail,
      password: rawPassword,
      roleId,
      isActive,
    };

    this.usersService.createUser(payload).subscribe({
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
    const errorMessage = this.usersService.extractErrorMessage(err);
    this.apiError.set(errorMessage);
    this.isSubmitting.set(false);
    this.dialogRef.disableClose = false;
    this.toast.error(errorMessage, 'Error');
    this.cdr.markForCheck();
  }
}
