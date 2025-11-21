import { Component, Output, EventEmitter, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { IconComponent } from '../icon/icon.component';

declare var bootstrap: any;

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IconComponent],
  template: `
    <!-- Login Modal -->
    <div class="modal fade" id="loginModal" tabindex="-1" aria-labelledby="loginModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content nova-modal">
          <div class="modal-header border-0">
            <h5 class="modal-title" id="loginModalLabel">Welcome Back</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
              <div class="mb-3">
                <label for="loginEmail" class="form-label">Email Address</label>
                <input 
                  type="email" 
                  class="form-control" 
                  id="loginEmail"
                  formControlName="email"
                  placeholder="Enter your email"
                  [class.is-invalid]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
                />
                <div *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched" class="invalid-feedback">
                  <div *ngIf="loginForm.get('email')?.errors?.['required']">Email is required</div>
                  <div *ngIf="loginForm.get('email')?.errors?.['email']">Please enter a valid email</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="loginPassword" class="form-label">Password</label>
                <input 
                  type="password" 
                  class="form-control" 
                  id="loginPassword"
                  formControlName="password"
                  placeholder="Enter your password"
                  [class.is-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
                />
                <div *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched" class="invalid-feedback">
                  <div *ngIf="loginForm.get('password')?.errors?.['required']">Password is required</div>
                  <div *ngIf="loginForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</div>
                </div>
              </div>

              <div class="mb-3 form-check">
                <input type="checkbox" class="form-check-input" id="rememberMe" formControlName="rememberMe">
                <label class="form-check-label" for="rememberMe">Remember me</label>
              </div>

              <div *ngIf="loginError()" class="alert alert-danger" role="alert">
                {{ loginError() }}
              </div>

              <button 
                type="submit" 
                class="btn btn-primary w-100 mb-3"
                [disabled]="loginForm.invalid || isLoading()"
              >
                <span *ngIf="isLoading()" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ isLoading() ? 'Signing In...' : 'Sign In' }}
              </button>

              <div class="text-center">
                <p class="mb-2">
                  <a href="#" class="text-decoration-none">Forgot your password?</a>
                </p>
                <p class="mb-0">
                  Don't have an account? 
                  <a href="#" class="text-decoration-none" (click)="switchToRegister($event)">Sign up</a>
                </p>
              </div>
            </form>

            <!-- Demo Credentials -->
            <div class="mt-4 p-3 bg-light rounded">
              <small class="text-muted">
                <strong>Demo Credentials:</strong><br>
                Email: admin@nova.app<br>
                Password: password
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Register Modal -->
    <div class="modal fade" id="registerModal" tabindex="-1" aria-labelledby="registerModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content nova-modal">
          <div class="modal-header border-0">
            <h5 class="modal-title" id="registerModalLabel">Create Account</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="registerForm" (ngSubmit)="onRegister()">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="firstName" class="form-label">First Name</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="firstName"
                    formControlName="firstName"
                    placeholder="First name"
                    [class.is-invalid]="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched"
                  />
                  <div *ngIf="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched" class="invalid-feedback">
                    First name is required
                  </div>
                </div>

                <div class="col-md-6 mb-3">
                  <label for="lastName" class="form-label">Last Name</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="lastName"
                    formControlName="lastName"
                    placeholder="Last name"
                    [class.is-invalid]="registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched"
                  />
                  <div *ngIf="registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched" class="invalid-feedback">
                    Last name is required
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label for="registerEmail" class="form-label">Email Address</label>
                <input 
                  type="email" 
                  class="form-control" 
                  id="registerEmail"
                  formControlName="email"
                  placeholder="Enter your email"
                  [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                />
                <div *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched" class="invalid-feedback">
                  <div *ngIf="registerForm.get('email')?.errors?.['required']">Email is required</div>
                  <div *ngIf="registerForm.get('email')?.errors?.['email']">Please enter a valid email</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="phone" class="form-label">Phone Number (Optional)</label>
                <input 
                  type="tel" 
                  class="form-control" 
                  id="phone"
                  formControlName="phone"
                  placeholder="+232 76 123 456"
                />
              </div>

              <div class="mb-3">
                <label for="registerPassword" class="form-label">Password</label>
                <input 
                  type="password" 
                  class="form-control" 
                  id="registerPassword"
                  formControlName="password"
                  placeholder="Create a password"
                  [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                />
                <div *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched" class="invalid-feedback">
                  <div *ngIf="registerForm.get('password')?.errors?.['required']">Password is required</div>
                  <div *ngIf="registerForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="confirmPassword" class="form-label">Confirm Password</label>
                <input 
                  type="password" 
                  class="form-control" 
                  id="confirmPassword"
                  formControlName="confirmPassword"
                  placeholder="Confirm your password"
                  [class.is-invalid]="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched"
                />
                <div *ngIf="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched" class="invalid-feedback">
                  <div *ngIf="registerForm.get('confirmPassword')?.errors?.['required']">Please confirm your password</div>
                  <div *ngIf="registerForm.get('confirmPassword')?.errors?.['passwordMismatch']">Passwords do not match</div>
                </div>
              </div>

              <div class="mb-3 form-check">
                <input type="checkbox" class="form-check-input" id="agreeTerms" formControlName="agreeTerms">
                <label class="form-check-label" for="agreeTerms">
                  I agree to the <a href="#" class="text-decoration-none">Terms of Service</a> and <a href="#" class="text-decoration-none">Privacy Policy</a>
                </label>
                <div *ngIf="registerForm.get('agreeTerms')?.invalid && registerForm.get('agreeTerms')?.touched" class="invalid-feedback d-block">
                  You must agree to the terms and conditions
                </div>
              </div>

              <div *ngIf="registerError()" class="alert alert-danger" role="alert">
                {{ registerError() }}
              </div>

              <button 
                type="submit" 
                class="btn btn-primary w-100 mb-3"
                [disabled]="registerForm.invalid || isLoading()"
              >
                <span *ngIf="isLoading()" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ isLoading() ? 'Creating Account...' : 'Create Account' }}
              </button>

              <div class="text-center">
                <p class="mb-0">
                  Already have an account? 
                  <a href="#" class="text-decoration-none" (click)="switchToLogin($event)">Sign in</a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .nova-modal {
      border: none;
      border-radius: 12px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }

    .modal-header {
      padding: 1.5rem 1.5rem 0;
    }

    .modal-title {
      font-weight: 600;
      color: var(--bs-body-color);
    }

    .modal-body {
      padding: 1.5rem;
    }

    .form-label {
      font-weight: 500;
      margin-bottom: 0.5rem;
    }

    .form-control {
      border-radius: 8px;
      padding: 0.75rem 1rem;
      font-size: 0.875rem;
      transition: all 0.2s ease;
    }

    .form-control:focus {
      box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.1);
    }

    .btn-primary {
      border-radius: 8px;
      padding: 0.75rem 1.5rem;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(13, 110, 253, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .spinner-border-sm {
      width: 1rem;
      height: 1rem;
    }
  `]
})
export class AuthModalComponent implements OnInit, OnDestroy {
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() registerSuccess = new EventEmitter<void>();

  // Error signals
  private readonly _loginError = signal<string | null>(null);
  private readonly _registerError = signal<string | null>(null);
  private readonly _isLoading = signal(false);

  // Public readonly signals
  readonly loginError = this._loginError.asReadonly();
  readonly registerError = this._registerError.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  // Forms
  loginForm: FormGroup;
  registerForm: FormGroup;

  // Modal instances
  private loginModal: any;
  private registerModal: any;

  constructor(
    private fb: FormBuilder,
    public authService: AuthService
  ) {
    this.loginForm = this.createLoginForm();
    this.registerForm = this.createRegisterForm();
  }

  ngOnInit(): void {
    // Initialize Bootstrap modals
    if (typeof bootstrap !== 'undefined') {
      this.loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
      this.registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
    }
  }

  ngOnDestroy(): void {
    if (this.loginModal) {
      this.loginModal.dispose();
    }
    if (this.registerModal) {
      this.registerModal.dispose();
    }
  }

  private createLoginForm(): FormGroup {
    return this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  private createRegisterForm(): FormGroup {
    return this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      agreeTerms: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
    } else if (confirmPassword?.errors?.['passwordMismatch']) {
      delete confirmPassword.errors['passwordMismatch'];
      if (Object.keys(confirmPassword.errors).length === 0) {
        confirmPassword.setErrors(null);
      }
    }
    
    return null;
  }

  // Modal methods
  showLogin(): void {
    this._loginError.set(null);
    this.loginForm.reset();
    if (this.loginModal) {
      this.loginModal.show();
    }
  }

  showRegister(): void {
    this._registerError.set(null);
    this.registerForm.reset();
    if (this.registerModal) {
      this.registerModal.show();
    }
  }

  switchToRegister(event: Event): void {
    event.preventDefault();
    if (this.loginModal) {
      this.loginModal.hide();
    }
    setTimeout(() => this.showRegister(), 300);
  }

  switchToLogin(event: Event): void {
    event.preventDefault();
    if (this.registerModal) {
      this.registerModal.hide();
    }
    setTimeout(() => this.showLogin(), 300);
  }

  // Form submissions
  onLogin(): void {
    if (this.loginForm.valid) {
      this._loginError.set(null);
      
      const credentials = this.loginForm.value;
      
      this.authService.login(credentials).subscribe({
        next: () => {
          if (this.loginModal) {
            this.loginModal.hide();
          }
          this.loginSuccess.emit();
        },
        error: (error) => {
          this._loginError.set(error.message || 'Login failed. Please try again.');
        }
      });
    }
  }

  onRegister(): void {
    if (this.registerForm.valid) {
      this._registerError.set(null);
      
      const data = {
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        firstName: this.registerForm.value.firstName,
        lastName: this.registerForm.value.lastName,
        phone: this.registerForm.value.phone
      };
      
      this.authService.register(data).subscribe({
        next: () => {
          if (this.registerModal) {
            this.registerModal.hide();
          }
          this.registerSuccess.emit();
        },
        error: (error) => {
          this._registerError.set(error.message || 'Registration failed. Please try again.');
        }
      });
    }
  }
}