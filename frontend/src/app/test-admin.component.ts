import { Component } from '@angular/core';

@Component({
  selector: 'app-test-admin',
  standalone: true,
  template: `
    <div style="padding: 2rem; text-align: center;">
      <h1>🎉 Admin Route Test - SUCCESS!</h1>
      <p>If you can see this, the admin routing is working!</p>
      <p>Current URL: {{ getCurrentUrl() }}</p>
    </div>
  `
})
export class TestAdminComponent {
  getCurrentUrl(): string {
    return window.location.href;
  }
}