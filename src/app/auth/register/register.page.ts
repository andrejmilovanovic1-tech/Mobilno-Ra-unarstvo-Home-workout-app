import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage implements OnInit {
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
  }

  onRegister(form: NgForm) {
  if (!form.valid) {
    return;
  }

  const username = form.value.username;
  const email = form.value.email;
  const password = form.value.password;

  this.isLoading = true;

  this.authService.register(email, password).subscribe({
    next: (response) => {
      this.authService.saveAuthData(response);

      this.authService.createUserProfile(
        response.localId,
        response.email,
        username
      ).subscribe({
        next: () => {
          this.isLoading = false;
          this.authService.saveUsername(username);
          this.router.navigateByUrl('/tabs/discover');
        },
        error: (error) => {
          this.isLoading = false;
          console.log(error);
          alert('Korisnik je registrovan, ali profil nije kreiran.');
        }
      });
    },
    error: (error) => {
      this.isLoading = false;
      console.log(error);
      alert('Registracija nije uspela.');
    }
  });
}
}