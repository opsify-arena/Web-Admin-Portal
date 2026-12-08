import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  HostListener,
  Input,
  OnInit,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { filter } from 'rxjs';
import { ToastService } from '../../services/toast.service';
import { DASHBOARD_NAV_ITEM, findPageMetaByUrl } from '../navigation.config';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  private router = inject(Router);
  private cookie = inject(CookieService);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  @Input() title?: string;
  @Input() description?: string;

  resolvedTitle = DASHBOARD_NAV_ITEM.title;
  resolvedDescription = DASHBOARD_NAV_ITEM.description;
  userMenuOpen = false;

  userName = this.cookie.get('userName') || 'Admin User';
  userRole = this.cookie.get('role') || 'Administrator';

  ngOnInit(): void {
    this.updateFromUrl(this.router.url);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.updateFromUrl(event.urlAfterRedirects);
        this.userMenuOpen = false;
      });
  }

  get displayTitle(): string {
    return this.title ?? this.resolvedTitle;
  }

  get displayDescription(): string {
    return this.description ?? this.resolvedDescription;
  }

  get userInitials(): string {
    return (
      this.userName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'A'
    );
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (this.userMenuOpen && target && !target.closest('.profile-area')) {
      this.userMenuOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  logout(): void {
    this.cookie.deleteAll('/');
    this.userMenuOpen = false;
    this.toast.success('Logged out successfully');
    this.router.navigate(['/login']);
  }

  private updateFromUrl(url: string): void {
    const meta = findPageMetaByUrl(url);
    this.resolvedTitle = meta.title;
    this.resolvedDescription = meta.description;
  }
}
