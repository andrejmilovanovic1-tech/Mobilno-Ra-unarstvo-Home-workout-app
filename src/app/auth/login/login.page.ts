import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
  }

  onLogin(form: NgForm) {
  if (!form.valid) {
    return;
  }

  const email = form.value.email;
  const password = form.value.password;

  this.isLoading = true;

  this.authService.login(email, password).subscribe({
    next: (response) => {
      this.authService.saveAuthData(response);

      this.authService.getUserProfile().subscribe({
        next: (profile) => {
          this.isLoading = false;
          this.authService.saveUsername(profile.username);
          this.router.navigateByUrl('/tabs/discover');
        },
        error: (error) => {
          this.isLoading = false;
          console.log(error);
          this.router.navigateByUrl('/tabs/discover');
        }
      });
    },
    error: (error) => {
      this.isLoading = false;
      console.log(error);
      alert('Prijava nije uspela.');
    }
  });
}
}