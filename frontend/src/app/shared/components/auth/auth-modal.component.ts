import { Component, Input, Output, EventEmitter, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService, LoginCredentials, RegisterData } from '../../../core/services/auth.service';

declare var bootstrap: any;

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Login Modal -->
    <div class="modal fade" id="loginModal" tabindex="-1" aria-labelledby="loginModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content nova-modal">
          <div class="modal-header border-0">
            <h5 class="modal-title" id="loginModalLabel">Welcome Back</h5>
            <button type="button" class="btn-close nova-btn-close" data-bs-dismiss="modal" aria-label="Close">
              <lucide-icon [img]="closeIcon" size="20"></lucide-icon>
            </button>
          </div>
          <div class="modal-body">
            <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
              <div class="mb-3">
                <label for="loginEmail" class="form-label">Email Address</label>
                <div class="input-group">
                  <span class="input-group-text nova-input-icon">
                    <lucide-icon [img]="mailIcon" size="18"></lucide-icon>
                  </span>
                  <input 
                    type="email" 
                    class="form-control nova-input" 
                    id="loginEmail"
                    formControlName="email"
                    placeholder="Enter your email"
                    [class.is-invalid]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
                  />
                </div>
                <div *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched" class="invalid-feedback">
                  <div *ngIf="loginForm.get('email')?.errors?.['required']">Email is required</div>
                  <div *ngIf="loginForm.get('email')?.errors?.['email']">Please enter a valid email</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="loginPassword" class="form-label">Password</label>
                <div class="input-group">
                  <span class="input-group-text nova-input-icon">
                    <lucide-icon [img]="lockIcon" size="18"></lucide-icon>
                  </span>
                  <input 
                    [type]="showLoginPassword() ? 'text' : 'password'" 
                    class="form-control nova-input" 
                    id="loginPassword"
                    formControlName="password"
                    placeholder="Enter your password"
                    [class.is-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
                  />
                  <button 
                    type="button" 
                    class="btn btn-outline-secondary nova-password-toggle"
                    (click)="toggleLoginPassword()"
                  >
                    <lucide-icon [img]="showLoginPassword() ? eyeOffIcon : eyeIcon" size="18"></lucide-icon>
                  </button>
                </div>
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
                class="btn nova-btn-primary w-100 mb-3"
                [disabled]="loginForm.invalid || authService.isLoading()"
              >
                <span *ngIf="authService.isLoading()" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ authService.isLoading() ? 'Signing In...' : 'Sign In' }}
              </button>

              <div class="text-center">
                <p class="mb-2">
                  <a href="#" class="nova-link">Forgot your password?</a>
                </p>
                <p class="mb-0">
                  Don't have an account? 
                  <a href="#" class="nova-link" (click)="switchToRegister($event)">Sign up</a>
                </p>
              </div>
            </form>

            <!-- Demo Credentials -->
            <div class="mt-4 p-3 bg-light rounded">
              <small class="text-muted">
                <strong>Demo Credentials:</strong><br>
                Email: demo@nova.sl<br>
                Password: demo123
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
            <button type="button" class="btn-close nova-btn-close" data-bs-dismiss="modal" aria-label="Close">
              <lucide-icon [img]="closeIcon" size="20"></lucide-icon>
            </button>
          </div>
          <div class="modal-body">
            <form [formGroup]="registerForm" (ngSubmit)="onRegister()">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="firstName" class="form-label">First Name</label>
                  <div class="input-group">
                    <span class="input-group-text nova-input-icon">
                      <lucide-icon [img]="userIcon" size="18"></lucide-icon>
                    </span>
                    <input 
                      type="text" 
                      class="form-control nova-input" 
                      id="firstName"
                      formControlName="firstName"
                      placeholder="First name"
                      [class.is-invalid]="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched"
                    />
                  </div>
                  <div *ngIf="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched" class="invalid-feedback">
                    First name is required
                  </div>
                </div>

                <div class="col-md-6 mb-3">
                  <label for="lastName" class="form-label">Last Name</label>
                  <input 
                    type="text" 
                    class="form-control nova-input" 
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
                <div class="input-group">
                  <span class="input-group-text nova-input-icon">
                    <lucide-icon [img]="mailIcon" size="18"></lucide-icon>
                  </span>
                  <input 
                    type="email" 
                    class="form-control nova-input" 
                    id="registerEmail"
                    formControlName="email"
                    placeholder="Enter your email"
                    [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                  />
                </div>
                <div *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched" class="invalid-feedback">
                  <div *ngIf="registerForm.get('email')?.errors?.['required']">Email is required</div>
                  <div *ngIf="registerForm.get('email')?.errors?.['email']">Please enter a valid email</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="phone" class="form-label">Phone Number (Optional)</label>
                <div class="input-group">
                  <span class="input-group-text nova-input-icon">
                    <lucide-icon [img]="phoneIcon" size="18"></lucide-icon>
                  </span>
                  <input 
                    type="tel" 
                    class="form-control nova-input" 
                    id="phone"
                    formControlName="phone"
                    placeholder="+232 76 123 456"
                  />
                </div>
              </div>

              <div class="mb-3">
                <label for="registerPassword" class="form-label">Password</label>
                <div class="input-group">
                  <span class="input-group-text nova-input-icon">
                    <lucide-icon [img]="lockIcon" size="18"></lucide-icon>
                  </span>
                  <input 
                    [type]="showRegisterPassword() ? 'text' : 'password'" 
                    class="form-control nova-input" 
                    id="registerPassword"
                    formControlName="password"
                    placeholder="Create a password"
                    [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                  />
                  <button 
                    type="button" 
                    class="btn btn-outline-secondary nova-password-toggle"
                    (click)="toggleRegisterPassword()"
                  >
                    <lucide-icon [img]="showRegisterPassword() ? eyeOffIcon : eyeIcon" size="18"></lucide-icon>
                  </button>
                </div>
                <div *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched" class="invalid-feedback">
                  <div *ngIf="registerForm.get('password')?.errors?.['required']">Password is required</div>
                  <div *ngIf="registerForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</div>
                </div>
              </div>

              <div class="mb-3">
                <label for="confirmPassword" class="form-label">Confirm Password</label>
                <div class="input-group">
                  <span class="input-group-text nova-input-icon">
                    <lucide-icon [img]="lockIcon" size="18"></lucide-icon>
                  </span>
                  <input 
                    [type]="showConfirmPassword() ? 'text' : 'password'" 
                    class="form-control nova-input" 
                    id="confirmPassword"
                    formControlName="confirmPassword"
                    placeholder="Confirm your password"
                    [class.is-invalid]="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched"
                  />
                  <button 
                    type="button" 
                    class="btn btn-outline-secondary nova-password-toggle"
                    (click)="toggleConfirmPassword()"
                  >
                    <lucide-icon [img]="showConfirmPassword() ? eyeOffIcon : eyeIcon" size="18"></lucide-icon>
                  </button>
                </div>
                <div *ngIf="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched" class="invalid-feedback">
                  <div *ngIf="registerForm.get('confirmPassword')?.errors?.['required']">Please confirm your password</div>
                  <div *ngIf="registerForm.get('confirmPassword')?.errors?.['passwordMismatch']">Passwords do not match</div>
                </div>
              </div>

              <div class="mb-3 form-check">
                <input type="checkbox" class="form-check-input" id="agreeTerms" formControlName="agreeTerms">
                <label class="form-check-label" for="agreeTerms">
                  I agree to the <a href="#" class="nova-link">Terms of Service</a> and <a href="#" class="nova-link">Privacy Policy</a>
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
                class="btn nova-btn-primary w-100 mb-3"
                [disabled]="registerForm.invalid || authService.isLoading()"
              >
                <span *ngIf="authService.isLoading()" class="spinner-border spinner-border-sm me-2" role="status"></span>
                {{ authService.isLoading() ? 'Creating Account...' : 'Create Account' }}
              </button>

              <div class="text-center">
                <p class="mb-0">
                  Already have an account? 
                  <a href="#" class="nova-link" (click)="switchToLogin($event)">Sign in</a>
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
      color: var(--nova-text-primary);
    }

    .nova-btn-close {
      background: none;
      border: none;
      padding: 0.5rem;
      border-radius: 6px;
      color: var(--nova-text-muted);
      transition: all 0.2s ease;
    }

    .nova-btn-close:hover {
      background-color: var(--nova-bg-secondary);
      color: var(--nova-text-primary);
    }

    .modal-body {
      padding: 1.5rem;
    }

    .form-label {
      font-weight: 500;
      color: var(--nova-text-primary);
      margin-bottom: 0.5rem;
    }

    .nova-input {
      border: 1px solid var(--nova-border);
      border-radius: 8px;
      padding: 0.75rem 1rem;
      font-size: 0.875rem;
      transition: all 0.2s ease;
      background-color: var(--nova-bg-primary);
      color: var(--nova-text-primary);
    }

    .nova-input:focus {
      border-color: var(--nova-primary);
      box-shadow: 0 0 0 3px rgba(var(--nova-primary-rgb), 0.1);
      background-color: var(--nova-bg-primary);
      color: var(--nova-text-primary);
    }

    .nova-input-icon {
      background-color: var(--nova-bg-secondary);
      border: 1px solid var(--nova-border);
      border-right: none;
      color: var(--nova-text-muted);
    }

    .input-group .nova-input {
      border-left: none;
    }

    .input-group:focus-within .nova-input-icon {
      border-color: var(--nova-primary);
      color: var(--nova-primary);
    }

    .nova-password-toggle {
      border: 1px solid var(--nova-border);
      border-left: none;
      background-color: var(--nova-bg-secondary);
      color: var(--nova-text-muted);
      padding: 0.75rem;
    }

    .nova-password-toggle:hover {
      background-color: var(--nova-bg-tertiary);
      color: var(--nova-text-primary);
    }

    .nova-btn-primary {
      background: linear-gradient(135deg, var(--nova-primary), var(--nova-primary-light));
      border: none;
      border-radius: 8px;
      padding: 0.75rem 1.5rem;
      font-weight: 500;
      color: white;
      transition: all 0.2s ease;
    }

    .nova-btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(var(--nova-primary-rgb), 0.3);
    }

    .nova-btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .nova-link {
      color: var(--nova-primary);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s ease;
    }

    .nova-link:hover {
      color: var(--nova-primary-dark);
      text-decoration: underline;
    }

    .form-check-input:checked {
      background-color: var(--nova-primary);
      border-color: var(--nova-primary);
    }

    .form-check-input:focus {
      box-shadow: 0 0 0 3px rgba(var(--nova-primary-rgb), 0.1);
    }

    .alert-danger {
      background-color: rgba(var(--nova-error-rgb), 0.1);
      border: 1px solid rgba(var(--nova-error-rgb), 0.2);
      color: var(--nova-error);
      border-radius: 8px;
    }

    .invalid-feedback {
      font-size: 0.875rem;
      color: var(--nova-error);
    }

    .is-invalid {
      border-color: var(--nova-error) !important;
    }

    .spinner-border-sm {
      width: 1rem;
      height: 1rem;
    }

    /* Dark mode adjustments */
    [data-theme="dark"] .modal-content {
      background-color: var(--nova-bg-primary);
      color: var(--nova-text-primary);
    }

    [data-theme="dark"] .bg-light {
      background-color: var(--nova-bg-secondary) !important;
      border: 1px solid var(--nova-border);
    }
  `]
})
export class AuthModalComponent implements OnInit, OnDestroy {
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() registerSuccess = new EventEmitter<void>();

  // Icons
  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;
  readonly mailIcon = Mail;
  readonly lockIcon = Lock;
  readonly userIcon = User;
  readonly phoneIcon = Phone;
  readonly closeIcon = X;

  // Password visibility signals
  private readonly _showLoginPassword = signal(false);
  private readonly _showRegisterPassword = signal(false);
  private readonly _showConfirmPassword = signal(false);

  // Error signals
  private readonly _loginError = signal<string | null>(null);
  private readonly _registerError = signal<string | null>(null);

  // Public readonly signals
  readonly showLoginPassword = this._showLoginPassword.asReadonly();
  readonly showRegisterPassword = this._showRegisterPassword.asReadonly();
  readonly showConfirmPassword = this._showConfirmPassword.asReadonly();
  readonly loginError = this._loginError.asReadonly();
  readonly registerError = this._registerError.asReadonly();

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
    this.loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
    this.registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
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

  // Password visibility toggles
  toggleLoginPassword(): void {
    this._showLoginPassword.update(show => !show);
  }

  toggleRegisterPassword(): void {
    this._showRegisterPassword.update(show => !show);
  }

  toggleConfirmPassword(): void {
    this._showConfirmPassword.update(show => !show);
  }

  // Modal methods
  showLogin(): void {
    this._loginError.set(null);
    this.loginForm.reset();
    this.loginModal.show();
  }

  showRegister(): void {
    this._registerError.set(null);
    this.registerForm.reset();
    this.registerModal.show();
  }

  switchToRegister(event: Event): void {
    event.preventDefault();
    this.loginModal.hide();
    setTimeout(() => this.showRegister(), 300);
  }

  switchToLogin(event: Event): void {
    event.preventDefault();
    this.registerModal.hide();
    setTimeout(() => this.showLogin(), 300);
  }

  // Form submissions
  onLogin(): void {
    if (this.loginForm.valid) {
      this._loginError.set(null);
      const credentials: LoginCredentials = this.loginForm.value;
      
      this.authService.login(credentials).subscribe({
        next: () => {
          this.loginModal.hide();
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
      const data: RegisterData = {
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        firstName: this.registerForm.value.firstName,
        lastName: this.registerForm.value.lastName,
        phone: this.registerForm.value.phone
      };
      
      this.authService.register(data).subscribe({
        next: () => {
          this.registerModal.hide();
          this.registerSuccess.emit();
        },
        error: (error) => {
          this._registerError.set(error.message || 'Registration failed. Please try again.');
        }
      });
    }
  }
}