import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="home-container">
      <section class="hero-section">
        <div class="container">
          <div class="hero-content">
            <h1 class="hero-title">Welcome to Nova</h1>
            <p class="hero-subtitle">Sierra Leone's Premier Food Delivery Platform</p>
            <p class="hero-description">
              Discover amazing local restaurants and get your favorite meals delivered fresh to your door.
            </p>
            <div class="hero-actions">
              <a routerLink="/menu" class="btn btn-primary btn-lg">
                Explore Menu
              </a>
              <a routerLink="/restaurants" class="btn btn-secondary btn-lg">
                Find Restaurants
              </a>
            </div>
          </div>
        </div>
      </section>

      <section class="features-section">
        <div class="container">
          <h2 class="section-title">Why Choose Nova?</h2>
          <div class="features-grid">
            <div class="feature-card">
              <div class="feature-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>Get your food delivered in 30 minutes or less</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">🍽️</div>
              <h3>Quality Food</h3>
              <p>Fresh ingredients from trusted local restaurants</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">💳</div>
              <h3>Easy Payment</h3>
              <p>Multiple payment options for your convenience</p>
            </div>
            <div class="feature-card">
              <div class="feature-icon">📱</div>
              <h3>Track Orders</h3>
              <p>Real-time tracking of your order status</p>
            </div>
          </div>
        </div>
      </section>

      <section class="cta-section">
        <div class="container">
          <div class="cta-content">
            <h2>Ready to Order?</h2>
            <p>Join thousands of satisfied customers in Sierra Leone</p>
            <a routerLink="/menu" class="btn btn-primary btn-lg">
              Start Ordering Now
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      min-height: 100vh;
    }

    .hero-section {
      background: linear-gradient(135deg, var(--bs-primary, #0d6efd) 0%, var(--bs-info, #0dcaf0) 100%);
      color: white;
      padding: 4rem 0;
      text-align: center;
    }

    .hero-title {
      font-size: 3rem;
      font-weight: 700;
      margin-bottom: 1rem;
    }

    .hero-subtitle {
      font-size: 1.5rem;
      font-weight: 500;
      margin-bottom: 1rem;
      opacity: 0.9;
    }

    .hero-description {
      font-size: 1.125rem;
      margin-bottom: 2rem;
      opacity: 0.8;
      max-width: 600px;
      margin-left: auto;
      margin-right: auto;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .features-section {
      padding: 4rem 0;
      background-color: var(--bs-light, #f8f9fa);
    }

    .section-title {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 600;
      margin-bottom: 3rem;
      color: var(--bs-dark, #212529);
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    .feature-card {
      background: white;
      padding: 2rem;
      border-radius: 1rem;
      text-align: center;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease;
    }

    .feature-card:hover {
      transform: translateY(-4px);
    }

    .feature-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .feature-card h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--bs-dark, #212529);
    }

    .feature-card p {
      color: var(--bs-secondary, #6c757d);
      line-height: 1.6;
    }

    .cta-section {
      background-color: var(--bs-dark, #212529);
      color: white;
      padding: 4rem 0;
      text-align: center;
    }

    .cta-content h2 {
      font-size: 2.5rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }

    .cta-content p {
      font-size: 1.125rem;
      margin-bottom: 2rem;
      opacity: 0.8;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    .btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s ease;
      border: none;
      cursor: pointer;
    }

    .btn-lg {
      padding: 1rem 2rem;
      font-size: 1.125rem;
    }

    .btn-primary {
      background-color: var(--bs-primary, #0d6efd);
      color: white;
    }

    .btn-primary:hover {
      background-color: var(--bs-primary-dark, #0b5ed7);
      transform: translateY(-2px);
    }

    .btn-secondary {
      background-color: transparent;
      color: white;
      border: 2px solid white;
    }

    .btn-secondary:hover {
      background-color: white;
      color: var(--bs-primary, #0d6efd);
    }

    @media (max-width: 768px) {
      .hero-title {
        font-size: 2rem;
      }

      .hero-subtitle {
        font-size: 1.25rem;
      }

      .hero-actions {
        flex-direction: column;
        align-items: center;
      }

      .section-title {
        font-size: 2rem;
      }

      .features-grid {
        grid-template-columns: 1fr;
      }

      .cta-content h2 {
        font-size: 2rem;
      }
    }
  `]
})
export class HomeComponent {
  constructor() {}
}