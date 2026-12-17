import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  private readonly router = inject(Router);

  onHomeClick(): void {
    const currentUrl = this.router.url;

    // If already on the list page, reload; otherwise navigate back to it
    if (currentUrl === '/' || currentUrl === '') {
      window.location.reload();
    } else {
      this.router.navigate(['/']);
    }
  }
}