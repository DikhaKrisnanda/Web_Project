const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const loginAlert = document.getElementById('loginAlert');

const notice = sessionStorage.getItem('authNotice');
if (notice) {
  showAlert(loginAlert, notice, 'info');
  sessionStorage.removeItem('authNotice');
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  clearFieldErrors(loginForm);
  hideAlert(loginAlert);

  const email = loginForm.email.value.trim();
  const password = loginForm.password.value;

  loginBtn.disabled = true;
  loginBtn.textContent = 'Masuk...';

  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem('token', data.access_token);
    localStorage.setItem('userRole', data.user?.role || 'user');
    localStorage.setItem('userName', data.user?.name || '');

    window.location.href = 'index.html';
  } catch (err) {
    if (err.status === 422 && err.errors) {
      renderFieldErrors(err.errors, loginForm);
      showAlert(loginAlert, err.message || 'Periksa kembali email dan password Anda.', 'error');
    } else {
      showAlert(loginAlert, err.message || 'Email atau password salah.', 'error');
    }
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Login';
  }
});
