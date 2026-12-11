import { ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Role } from '../../../../models/role.model';
import { User, UserDialogData, UserDialogResult } from '../../../../models/user.model';
import { ToastService } from '../../../../services/toast.service';
import { UsersService } from '../../../../services/users.service';
import { UserDialogComponent } from '../user-dialog-component/user-dialog-component';

interface UserColumnFilters {
  userid: string;
  fullName: string;
  mobile: string;
  email: string;
  roleId: string;
  roleName: string;
  isActive: 'ALL' | 'ACTIVE' | 'INACTIVE';
  createdBy: string;
  createdOn: string;
  updatedBy: string;
  updatedOn: string;
}

type SearchMode = 'ALL' | 'ID' | 'NAME' | 'MOBILE' | 'ROLE' | 'STATUS';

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
  selector: 'app-users-component',
  standalone: false,
  templateUrl: './users-component.html',
  styleUrl: './users-component.scss',
})
export class UsersComponent implements OnInit {
  private usersService = inject(UsersService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  users = signal<User[]>([]);
  activeRoles = signal<Role[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  isFilteredByApi = signal(false);

  searchUserId = '';
  searchName = '';
  searchMobile = '';
  searchRoleId: number | '' = '';
  searchStatus: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';
  activeSearchMode: SearchMode = 'ALL';

  filters: UserColumnFilters = this.createEmptyFilters();

  ngOnInit(): void {
    this.loadActiveRoles();
    this.loadUsers();
  }

  get filteredUsers(): User[] {
    return this.users().filter((user) => {
      const idFilter = this.filters.userid.trim().replace(/^#/, '');
      if (idFilter && String(user.userid) !== idFilter) {
        return false;
      }

      const nameFilter = this.filters.fullName.trim().toLowerCase();
      if (nameFilter && !user.fullName.toLowerCase().includes(nameFilter)) {
        return false;
      }

      const mobileFilter = this.filters.mobile.trim().toLowerCase();
      if (mobileFilter && !user.mobile.toLowerCase().includes(mobileFilter)) {
        return false;
      }

      const emailFilter = this.filters.email.trim().toLowerCase();
      if (emailFilter && !user.email.toLowerCase().includes(emailFilter)) {
        return false;
      }

      const roleIdFilter = this.filters.roleId.trim().replace(/^#/, '');
      if (roleIdFilter && String(user.roleId) !== roleIdFilter) {
        return false;
      }

      const roleNameFilter = this.filters.roleName.trim().toLowerCase();
      if (
        roleNameFilter &&
        !this.resolveRoleName(user).toLowerCase().includes(roleNameFilter)
      ) {
        return false;
      }

      if (this.filters.isActive === 'ACTIVE' && !user.isActive) {
        return false;
      }
      if (this.filters.isActive === 'INACTIVE' && user.isActive) {
        return false;
      }

      const createdByFilter = this.filters.createdBy.trim().toLowerCase();
      if (
        createdByFilter &&
        !(user.createdBy ?? '').toLowerCase().includes(createdByFilter)
      ) {
        return false;
      }

      if (
        this.filters.createdOn &&
        this.toInputDateKey(user.createdOn) !== this.filters.createdOn
      ) {
        return false;
      }

      const updatedByFilter = this.filters.updatedBy.trim().toLowerCase();
      if (
        updatedByFilter &&
        !(user.updatedBy ?? '').toLowerCase().includes(updatedByFilter)
      ) {
        return false;
      }

      if (
        this.filters.updatedOn &&
        this.toInputDateKey(user.updatedOn) !== this.filters.updatedOn
      ) {
        return false;
      }

      return true;
    });
  }

  get hasActiveColumnFilters(): boolean {
    return (
      this.filters.userid.trim() !== '' ||
      this.filters.fullName.trim() !== '' ||
      this.filters.mobile.trim() !== '' ||
      this.filters.email.trim() !== '' ||
      this.filters.roleId.trim() !== '' ||
      this.filters.roleName.trim() !== '' ||
      this.filters.isActive !== 'ALL' ||
      this.filters.createdBy.trim() !== '' ||
      this.filters.createdOn !== '' ||
      this.filters.updatedBy.trim() !== '' ||
      this.filters.updatedOn !== ''
    );
  }

  loadActiveRoles(): void {
    this.usersService.getActiveRoles().subscribe({
      next: (roles) => {
        this.activeRoles.set(roles);
        this.cdr.markForCheck();
      },
      error: () => {
        this.activeRoles.set([]);
      },
    });
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isFilteredByApi.set(false);
    this.cdr.markForCheck();

    this.usersService.getUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.users.set([]);
        this.isLoading.set(false);
        const msg = this.usersService.extractErrorMessage(err);
        this.errorMessage.set(msg);
        this.toast.error(msg, 'Error');
        this.cdr.markForCheck();
      },
    });
  }

  onSearchFieldChange(mode: SearchMode): void {
    this.activeSearchMode = mode;
    if (mode !== 'ID') {
      this.searchUserId = '';
    }
    if (mode !== 'NAME') {
      this.searchName = '';
    }
    if (mode !== 'MOBILE') {
      this.searchMobile = '';
    }
    if (mode !== 'ROLE') {
      this.searchRoleId = '';
    }
    if (mode !== 'STATUS') {
      this.searchStatus = 'ALL';
    }
  }

  executeSearch(): void {
    switch (this.activeSearchMode) {
      case 'ID':
        this.searchByUserId();
        return;
      case 'NAME':
        this.searchByName();
        return;
      case 'MOBILE':
        this.searchByMobile();
        return;
      case 'ROLE':
        this.searchByRole();
        return;
      case 'STATUS':
        this.searchByStatus();
        return;
      default:
        this.loadUsers();
    }
  }

  searchByUserId(): void {
    const raw = String(this.searchUserId ?? '').trim();
    if (!raw) {
      this.toast.warning('Please enter a User ID to search.');
      return;
    }

    const parsedId = Number(raw);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      this.toast.warning('Please enter a valid positive numeric User ID.');
      return;
    }

    this.clearColumnFilters();
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isFilteredByApi.set(true);
    this.cdr.markForCheck();

    this.usersService.getUserById(parsedId).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        if (user) {
          this.users.set([user]);
        } else {
          this.users.set([]);
          this.toast.info(`No user found with ID ${parsedId}.`);
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.users.set([]);
        this.isLoading.set(false);
        const msg = this.usersService.extractErrorMessage(err);
        this.errorMessage.set(msg);
        this.toast.error(msg, 'Error');
        this.cdr.markForCheck();
      },
    });
  }

  searchByName(): void {
    const name = this.searchName.trim();
    if (!name) {
      this.toast.warning('Please enter a name to search.');
      return;
    }

    this.clearColumnFilters();
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isFilteredByApi.set(true);
    this.cdr.markForCheck();

    this.usersService.getUsersByName(name).subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
        if (users.length === 0) {
          this.toast.info(`No users found matching "${name}".`);
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.handleSearchError(err);
      },
    });
  }

  searchByMobile(): void {
    const mobile = String(this.searchMobile ?? '').trim();
    if (!mobile) {
      this.toast.warning('Please enter a mobile number to search.');
      return;
    }

    if (!/^[0-9]{7,15}$/.test(mobile)) {
      this.toast.warning('Please enter a valid numeric mobile number (7–15 digits).');
      return;
    }

    this.clearColumnFilters();
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isFilteredByApi.set(true);
    this.cdr.markForCheck();

    this.usersService.getUsersByMobile(mobile).subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
        if (users.length === 0) {
          this.toast.info(`No users found for mobile "${mobile}".`);
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.handleSearchError(err);
      },
    });
  }

  searchByRole(): void {
    if (this.searchRoleId === '' || this.searchRoleId === null) {
      this.toast.warning('Please select an active role to search.');
      return;
    }

    const selectedRole = this.activeRoles().find(
      (role) => role.roleid === Number(this.searchRoleId),
    );
    if (!selectedRole) {
      this.toast.warning('Please select a valid active role.');
      return;
    }

    this.clearColumnFilters();
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isFilteredByApi.set(true);
    this.cdr.markForCheck();

    this.usersService.getUsersByRole(selectedRole.name).subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
        if (users.length === 0) {
          this.toast.info(`No users found for role "${selectedRole.name}".`);
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.handleSearchError(err);
      },
    });
  }

  searchByStatus(): void {
    this.clearColumnFilters();

    if (this.searchStatus === 'ALL') {
      this.loadUsers();
      return;
    }

    const isActive = this.searchStatus === 'ACTIVE';
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.isFilteredByApi.set(true);
    this.cdr.markForCheck();

    this.usersService.getUsersByStatus(isActive).subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
        if (users.length === 0) {
          this.toast.info(
            `No ${isActive ? 'Active' : 'Inactive'} users found.`,
          );
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.handleSearchError(err);
      },
    });
  }

  resetSearch(): void {
    this.searchUserId = '';
    this.searchName = '';
    this.searchMobile = '';
    this.searchRoleId = '';
    this.searchStatus = 'ALL';
    this.activeSearchMode = 'ALL';
    this.clearColumnFilters();
    this.loadUsers();
  }

  clearColumnFilters(): void {
    this.filters = this.createEmptyFilters();
  }

  openAddDialog(): void {
    const dialogData: UserDialogData = { mode: 'ADD' };
    const dialogRef = this.dialog.open<
      UserDialogComponent,
      UserDialogData,
      UserDialogResult
    >(UserDialogComponent, {
      width: '580px',
      maxWidth: '94vw',
      data: dialogData,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.success) {
        this.resetSearch();
      }
    });
  }

  openEditDialog(user: User): void {
    const dialogData: UserDialogData = {
      mode: 'EDIT',
      user: { ...user },
    };
    const dialogRef = this.dialog.open<
      UserDialogComponent,
      UserDialogData,
      UserDialogResult
    >(UserDialogComponent, {
      width: '580px',
      maxWidth: '94vw',
      data: dialogData,
      autoFocus: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.success) {
        this.resetSearch();
      }
    });
  }

  resolveRoleName(user: User): string {
    if (user.roleName) {
      return user.roleName;
    }
    const match = this.activeRoles().find((r) => r.roleid === user.roleId);
    return match?.name || '—';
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

  private handleSearchError(err: unknown): void {
    this.users.set([]);
    this.isLoading.set(false);
    const msg = this.usersService.extractErrorMessage(err);
    this.errorMessage.set(msg);
    this.toast.error(msg, 'Error');
    this.cdr.markForCheck();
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

  private createEmptyFilters(): UserColumnFilters {
    return {
      userid: '',
      fullName: '',
      mobile: '',
      email: '',
      roleId: '',
      roleName: '',
      isActive: 'ALL',
      createdBy: '',
      createdOn: '',
      updatedBy: '',
      updatedOn: '',
    };
  }
}
