import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import {
  DASHBOARD_NAV_ITEM,
  NavSection,
  SIDEBAR_SECTIONS,
} from '../navigation.config';

interface SidebarSectionState extends NavSection {
  expanded: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  @Input() collapsed = false;
  @Output() collapsedChange = new EventEmitter<boolean>();

  readonly dashboardItem = DASHBOARD_NAV_ITEM;
  searchQuery = '';
  currentUrl = '';

  sections: SidebarSectionState[] = SIDEBAR_SECTIONS.map((section) => ({
    ...section,
    expanded: section.expandedByDefault,
  }));

  ngOnInit(): void {
    this.syncActiveRoute(this.router.url);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.syncActiveRoute(event.urlAfterRedirects);
      });
  }

  get filteredSections(): SidebarSectionState[] {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) {
      return this.sections;
    }

    return this.sections
      .map((section) => {
        const sectionMatches = section.label.toLowerCase().includes(query);
        const matchingChildren = section.children.filter((item) =>
          item.label.toLowerCase().includes(query),
        );

        if (sectionMatches || matchingChildren.length > 0) {
          return {
            ...section,
            expanded: true,
            children: sectionMatches ? section.children : matchingChildren,
          };
        }
        return null;
      })
      .filter((section): section is SidebarSectionState => section !== null);
  }

  get showDashboardItem(): boolean {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) {
      return true;
    }
    return this.dashboardItem.label.toLowerCase().includes(query);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
      const searchInput = document.getElementById('sidebar-search');
      if (searchInput) {
        event.preventDefault();
        if (this.collapsed) {
          this.setCollapsed(false);
        }
        setTimeout(() => searchInput.focus());
      }
    }
  }

  toggleCollapsed(): void {
    this.setCollapsed(!this.collapsed);
  }

  toggleSection(section: SidebarSectionState): void {
    if (this.collapsed) {
      this.setCollapsed(false);
      section.expanded = true;
      return;
    }
    section.expanded = !section.expanded;
  }

  isRouteActive(route: string): boolean {
    const cleanUrl = this.currentUrl.split('?')[0].split('#')[0];
    return cleanUrl === route;
  }

  isSectionActive(section: SidebarSectionState): boolean {
    return section.children.some((child) => this.isRouteActive(child.route));
  }

  private setCollapsed(value: boolean): void {
    this.collapsed = value;
    this.collapsedChange.emit(value);
  }

  private syncActiveRoute(url: string): void {
    this.currentUrl = url;
    const cleanUrl = url.split('?')[0].split('#')[0];

    for (const section of this.sections) {
      if (section.children.some((child) => child.route === cleanUrl)) {
        section.expanded = true;
      }
    }
  }
}
