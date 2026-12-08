import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { HeaderComponent } from '../header/header.component';
import { MainContentComponent } from '../main-content/main-content.component';
import { DASHBOARD_NAV_ITEM, findPageMetaByUrl } from '../navigation.config';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [SidebarComponent, HeaderComponent, MainContentComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss',
})
export class AdminLayoutComponent implements OnInit {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  sidebarCollapsed = false;
  pageTitle = DASHBOARD_NAV_ITEM.title;
  pageDescription = DASHBOARD_NAV_ITEM.description;

  ngOnInit(): void {
    this.syncPageMeta(this.router.url);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.syncPageMeta(event.urlAfterRedirects);
      });
  }

  private syncPageMeta(url: string): void {
    const meta = findPageMetaByUrl(url);
    this.pageTitle = meta.title;
    this.pageDescription = meta.description;
  }
}
