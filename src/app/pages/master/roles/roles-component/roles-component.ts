import { ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Role, RoleDialogData, RoleDialogResult } from '../../../../models/role.model';
import { RolesService } from '../../../../services/roles.service';
import { ToastService } from '../../../../services/toast.service';
import { RoleDialogComponent } from '../role-dialog-component/role-dialog-component';

interface RoleColumnFilters {
  roleid: string;
  name: string;
  description: string;
  isActive: 'ALL' | 'ACTIVE' | 'INACTIVE';
  createdBy: string;
  createdOn: string;
  updatedBy: string;
  updatedOn: string;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

@Component({
  selector: 'app-roles-component',
  standalone: false,
  templateUrl: './roles-component.html',
  styleUrl: './roles-component.scss',
})
export class RolesComponent implements OnInit {
  private rolesService = inject(RolesService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  roles = signal<Role[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  isSingleRoleView = signal(false);
  roleIdSearch = '';

  filters: RoleColumnFilters = this.createEmptyFilters();

  ngOnInit(): void {
    this.loadRoles();
  }

  get filteredRoles(): Role[] {
    return this.roles().filter((role) => {
      const idFilter = this.filters.roleid.trim().replace(/^#/, '');
      if (idFilter && String(role.roleid) !== idFilter) {
        return false;
      }

      const nameFilter = this.filters.name.trim().toLowerCase();
      if (nameFilter && !role.name.toLowerCase().includes(nameFilter)) {
        return false;
      }

      const descFilter = this.filters.description.trim().toLowerCase();
      if (
        descFilter &&
        !(role.description ?? '').toLowerCase().includes(descFilter)
      ) {
        return false;
      }

      if (this.filters.isActive === 'ACTIVE' && !role.isActive) {
        return false;
      }
      if (this.filters.isActive === 'INACTIVE' && role.isActive) {
        return false;
      }

      const createdByFilter = this.filters.createdBy.trim().toLowerCase();
      if (
        createdByFilter &&
        !(role.createdBy ?? '').toLowerCase().includes(createdByFilter)
      ) {
        return false;
      }

      if (
        this.filters.createdOn &&
        this.toInputDateKey(role.createdOn) !== this.filters.createdOn
      ) {
        return false;
      }

      const updatedByFilter = this.filters.updatedBy.trim().toLowerCase();
      if (
        updatedByFilter &&
        !(role.updatedBy ?? '').toLowerCase().includes(updatedByFilter)
      ) {
        return false;
      }

      if (
        this.filters.updatedOn &&
        this.toInputDateKey(role.updatedOn) !== this.filters.updatedOn
      ) {
        return false;
      }

      return true;
    });
  }

  get hasActiveColumnFilters(): boolean {
    return (
      this.filters.roleid.trim() !== '' ||
      this.filters.name.trim() !== '' ||
      this.filters.description.trim() !== '' ||
      this.filters.isActive !== 'ALL' ||
      this.filters.createdBy.trim() !== '' ||
      this.filters.createdOn !== '' ||
      this.filters.updatedBy.trim() !== '' ||
      this.filters.updatedOn !== ''
    );
  }

  loadRoles(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isSingleRoleView.set(false);
    this.cdr.markForCheck();

    this.rolesService.getRoles().subscribe({
      next: (roles) => {
        this.roles.set(roles);
        this.isLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.roles.set([]);
        this.isLoading.set(false);
        const msg = this.rolesService.extractErrorMessage(err);
        this.errorMessage.set(msg);
        this.toast.error(msg, 'Error');
        this.cdr.markForCheck();
      },
    });
  }

  searchByRoleId(): void {
    const raw = String(this.roleIdSearch ?? '').trim();
    if (!raw) {
      this.toast.warning('Please enter a Role ID to search.');
      return;
    }

    const parsedId = Number(raw);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      this.toast.warning('Please enter a valid positive numeric Role ID.');
      return;
    }

    this.clearColumnFilters();
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isSingleRoleView.set(true);
    this.cdr.markForCheck();

    this.rolesService.getRoleById(parsedId).subscribe({
      next: (role) => {
        this.isLoading.set(false);
        if (role) {
          this.roles.set([role]);
        } else {
          this.roles.set([]);
          this.toast.info(`No role found with ID ${parsedId}.`);
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.roles.set([]);
        this.isLoading.set(false);
        const msg = this.rolesService.extractErrorMessage(err);
        this.errorMessage.set(msg);
        this.toast.error(msg, 'Error');
        this.cdr.markForCheck();
      },
    });
  }

  resetSearch(): void {
    this.roleIdSearch = '';
    this.clearColumnFilters();
    this.loadRoles();
  }

  clearColumnFilters(): void {
    this.filters = this.createEmptyFilters();
  }

  openAddDialog(): void {
    const dialogData: RoleDialogData = { mode: 'ADD' };
    const dialogRef = this.dialog.open<
      RoleDialogComponent,
      RoleDialogData,
      RoleDialogResult
    >(RoleDialogComponent, {
      width: '480px',
      maxWidth: '94vw',
      data: dialogData,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.success) {
        this.roleIdSearch = '';
        this.clearColumnFilters();
        this.loadRoles();
      }
    });
  }

  openEditDialog(role: Role): void {
    const dialogData: RoleDialogData = {
      mode: 'EDIT',
      role: { ...role },
    };
    const dialogRef = this.dialog.open<
      RoleDialogComponent,
      RoleDialogData,
      RoleDialogResult
    >(RoleDialogComponent, {
      width: '480px',
      maxWidth: '94vw',
      data: dialogData,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.success) {
        this.roleIdSearch = '';
        this.clearColumnFilters();
        this.loadRoles();
      }
    });
  }

  formatDate(value?: string | null): string {
    if (!value) {
      return '—';
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return value;
    }
    const day = String(parsed.getDate()).padStart(2, '0');
    const month = MONTHS[parsed.getMonth()] ?? '';
    const year = parsed.getFullYear();
    return `${day}-${month}-${year}`;
  }

  private toInputDateKey(value?: string | null): string {
    if (!value) {
      return '';
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return '';
    }
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private createEmptyFilters(): RoleColumnFilters {
    return {
      roleid: '',
      name: '',
      description: '',
      isActive: 'ALL',
      createdBy: '',
      createdOn: '',
      updatedBy: '',
      updatedOn: '',
    };
  }
}
