import { mockApi } from './api.js';
import { initTheme } from './theme.js';
import { toast } from './ui.js';
import { isValidEmail } from './utils.js';

function showFieldError(input, message) {
  input.classList.add('is-invalid-cx');
  const target = document.getElementById(`${input.id}-error`);
  if (target) {
    target.textContent = message;
    target.classList.add('show');
  }
}

function clearField(input) {
  input.classList.remove('is-invalid-cx');
  const target = document.getElementById(`${input.id}-error`);
  if (target) {
    target.textContent = '';
    target.classList.remove('show');
  }
}

function setButtonLoading(button, loading, label) {
  button.disabled = loading;
  button.innerHTML = loading ? '<span class="spinner-border spinner-border-sm me-2"></span>Please wait…' : label;
}

function initPasswordToggles() {
  document.querySelectorAll('[data-password-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      button.innerHTML = `<i class="bi ${showing ? 'bi-eye' : 'bi-eye-slash'}"></i>`;
      button.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });
}

function redirectForRole(user) {
  window.location.href = user.role === 'ADMIN' ? '../admin/dashboard.html' : '../user/dashboard.html';
}

function initLogin() {
  const form = document.getElementById('login-form');
  if (!form) return;
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.innerHTML;

  [email, password].forEach((input) => input.addEventListener('input', () => clearField(input)));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    [email, password].forEach(clearField);
    let valid = true;
    if (!isValidEmail(email.value)) {
      showFieldError(email, 'Enter a valid email address.');
      valid = false;
    }
    if (!password.value) {
      showFieldError(password, 'Enter your password.');
      valid = false;
    }
    if (!valid) return;

    setButtonLoading(button, true, originalLabel);
    try {
      const user = await mockApi.login(email.value, password.value);
      toast(`Welcome back, ${user.name.split(' ')[0]}.`, 'success', 'Signed in');
      redirectForRole(user);
    } catch (error) {
      showFieldError(password, error.message);
      toast(error.message, 'error', 'Sign in failed');
    } finally {
      setButtonLoading(button, false, originalLabel);
    }
  });
}

function initRegister() {
  const form = document.getElementById('register-form');
  if (!form) return;
  const name = document.getElementById('full-name');
  const email = document.getElementById('register-email');
  const password = document.getElementById('register-password');
  const confirm = document.getElementById('confirm-password');
  const terms = document.getElementById('terms');
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.innerHTML;

  [name, email, password, confirm].forEach((input) => input.addEventListener('input', () => clearField(input)));
  terms.addEventListener('change', () => clearField(terms));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    [name, email, password, confirm, terms].forEach(clearField);
    let valid = true;
    if (name.value.trim().length < 2) {
      showFieldError(name, 'Enter your full name.');
      valid = false;
    }
    if (!isValidEmail(email.value)) {
      showFieldError(email, 'Enter a valid email address.');
      valid = false;
    }
    if (password.value.length < 8) {
      showFieldError(password, 'Password must be at least 8 characters.');
      valid = false;
    }
    if (confirm.value !== password.value || !confirm.value) {
      showFieldError(confirm, 'Passwords do not match.');
      valid = false;
    }
    if (!terms.checked) {
      showFieldError(terms, 'Please accept the terms to continue.');
      valid = false;
    }
    if (!valid) return;

    setButtonLoading(button, true, originalLabel);
    try {
      const user = await mockApi.register({
        name: name.value,
        email: email.value,
        password: password.value
      });
      toast(`Welcome to Connectly, ${user.name.split(' ')[0]}!`, 'success', 'Account created');
      redirectForRole(user);
    } catch (error) {
      showFieldError(email, error.message);
      toast(error.message, 'error', 'Registration failed');
    } finally {
      setButtonLoading(button, false, originalLabel);
    }
  });

  document.querySelectorAll('[data-terms]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      toast('Terms and privacy content is not included in this demo.', 'warning', 'Coming soon');
    });
  });
}

function initForgot() {
  const form = document.getElementById('forgot-form');
  if (!form) return;
  const email = document.getElementById('reset-email');
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.innerHTML;
  const success = document.getElementById('reset-success');
  const successText = document.getElementById('reset-success-text');

  email.addEventListener('input', () => clearField(email));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearField(email);
    if (!isValidEmail(email.value)) {
      showFieldError(email, 'Enter a valid email address.');
      return;
    }
    setButtonLoading(button, true, originalLabel);
    try {
      await mockApi.requestPasswordReset(email.value);
      success.classList.remove('d-none');
      successText.textContent = `If ${email.value} is registered, reset instructions would be sent there. This demo does not send email.`;
      toast('Account found. No email was sent in this demo.', 'success', 'Request received');
    } catch (error) {
      showFieldError(email, error.message);
      toast(error.message, 'error', 'Request failed');
    } finally {
      setButtonLoading(button, false, originalLabel);
    }
  });
}

function initDemoButtons() {
  document.querySelectorAll('[data-demo-role]').forEach((button) => {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        const user = await mockApi.loginAsDemo(button.dataset.demoRole);
        toast(`Signed in as ${user.name}.`, 'success', 'Demo access');
        redirectForRole(user);
      } catch (error) {
        toast(error.message, 'error', 'Demo access failed');
        button.disabled = false;
      }
    });
  });
}

function initSocialButtons() {
  document.querySelectorAll('[data-provider]').forEach((button) => {
    button.addEventListener('click', () => {
      toast(`${button.dataset.provider} sign-in is not configured in this demo.`, 'warning', 'External provider');
    });
  });
}

initTheme();
initPasswordToggles();
initLogin();
initRegister();
initForgot();
initDemoButtons();
initSocialButtons();
