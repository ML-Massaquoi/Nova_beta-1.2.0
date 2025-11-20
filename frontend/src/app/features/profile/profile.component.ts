import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService, User as UserModel } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  addressForm!: FormGroup;
  preferencesForm!: FormGroup;
  
  isEditing = signal(false);
  isLoading = signal(false);
  activeTab = signal<'profile' | 'addresses' | 'preferences'>('profile');
  showAddressForm = signal(false);
  editingAddressId = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadUserData();
  }

  private initializeForms(): void {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.pattern(/^\+?[1-9]\d{1,14}$/)]]
    });

    this.addressForm = this.fb.group({
      type: ['home', Validators.required],
      street: ['', Validators.required],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zipCode: ['', Validators.required],
      isDefault: [false]
    });

    this.preferencesForm = this.fb.group({
      emailNotifications: [true],
      smsNotifications: [false],
      pushNotifications: [true],
      dietary: [[]],
      language: ['en']
    });
  }

  private loadUserData(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.profileForm.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || ''
      });

      if (user.preferences) {
        this.preferencesForm.patchValue({
          emailNotifications: user.preferences.notifications.email,
          smsNotifications: user.preferences.notifications.sms,
          pushNotifications: user.preferences.notifications.push,
          dietary: user.preferences.dietary,
          language: user.preferences.language
        });
      }
    }
  }

  toggleEdit(): void {
    this.isEditing.set(!this.isEditing());
    if (!this.isEditing()) {
      this.loadUserData(); // Reset form if canceling
    }
  }

  setActiveTab(tab: 'profile' | 'addresses' | 'preferences'): void {
    this.activeTab.set(tab);
  }

  async saveProfile(): Promise<void> {
    if (this.profileForm.invalid) return;

    this.isLoading.set(true);
    try {
      const formValue = this.profileForm.value;
      await this.authService.updateProfile(formValue).toPromise();
      this.isEditing.set(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  async savePreferences(): Promise<void> {
    if (this.preferencesForm.invalid) return;

    this.isLoading.set(true);
    try {
      const formValue = this.preferencesForm.value;
      const preferences = {
        notifications: {
          email: formValue.emailNotifications,
          sms: formValue.smsNotifications,
          push: formValue.pushNotifications
        },
        dietary: formValue.dietary,
        language: formValue.language
      };
      
      await this.authService.updateProfile({ preferences }).toPromise();
    } catch (error) {
      console.error('Failed to update preferences:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  showAddAddress(): void {
    this.showAddressForm.set(true);
    this.editingAddressId.set(null);
    this.addressForm.reset({ type: 'home', isDefault: false });
  }

  editAddress(addressId: string): void {
    const user = this.authService.currentUser();
    const address = user?.addresses?.find(a => a.id === addressId);
    
    if (address) {
      this.showAddressForm.set(true);
      this.editingAddressId.set(addressId);
      this.addressForm.patchValue(address);
    }
  }

  async saveAddress(): Promise<void> {
    if (this.addressForm.invalid) return;

    this.isLoading.set(true);
    try {
      const user = this.authService.currentUser();
      if (!user) return;

      const formValue = this.addressForm.value;
      const addresses = [...(user.addresses || [])];
      
      if (this.editingAddressId()) {
        // Update existing address
        const index = addresses.findIndex(a => a.id === this.editingAddressId());
        if (index >= 0) {
          addresses[index] = { ...addresses[index], ...formValue };
        }
      } else {
        // Add new address
        const newAddress = {
          id: Math.random().toString(36).substr(2, 9),
          ...formValue
        };
        addresses.push(newAddress);
      }

      // If this is set as default, unset others
      if (formValue.isDefault) {
        addresses.forEach(addr => {
          if (addr.id !== this.editingAddressId()) {
            addr.isDefault = false;
          }
        });
      }

      await this.authService.updateProfile({ addresses }).toPromise();
      this.showAddressForm.set(false);
    } catch (error) {
      console.error('Failed to save address:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteAddress(addressId: string): Promise<void> {
    if (!confirm('Are you sure you want to delete this address?')) return;

    this.isLoading.set(true);
    try {
      const user = this.authService.currentUser();
      if (!user) return;

      const addresses = (user.addresses || []).filter(a => a.id !== addressId);
      await this.authService.updateProfile({ addresses }).toPromise();
    } catch (error) {
      console.error('Failed to delete address:', error);
    } finally {
      this.isLoading.set(false);
    }
  }

  cancelAddressForm(): void {
    this.showAddressForm.set(false);
    this.editingAddressId.set(null);
    this.addressForm.reset();
  }

  getFieldError(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['email']) return 'Please enter a valid email';
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
      if (field.errors['pattern']) return `Please enter a valid ${fieldName}`;
    }
    return '';
  }
}