const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const loginBtnIcon = document.getElementById('loginBtnIcon');
const loginBtnText = document.getElementById('loginBtnText');
const loginAlert = document.getElementById('loginAlert');

const notice = sessionStorage.getItem('authNotice');
if (notice) {
  showAlert(loginAlert, notice, 'info');
  sessionStorage.removeItem('authNotice');
}

function setLoginLoading(isLoading) {
  loginBtn.disabled = isLoading;
  if (isLoading) {
    loginBtnIcon.className = 'fa-solid fa-spinner fa-spin text-xs';
    loginBtnText.textContent = 'Memproses...';
  } else {
    loginBtnIcon.className = 'fa-solid fa-right-to-bracket text-xs';
    loginBtnText.textContent = 'Masuk';
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  clearFieldErrors(loginForm);
  hideAlert(loginAlert);

  const email = loginForm.email.value.trim();
  const password = loginForm.password.value;

  setLoginLoading(true);

  try {
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const token = result.token || result.access_token;
    if (!token) {
      throw new Error('Token autentikasi tidak ditemukan pada respons server.');
    }

    localStorage.setItem('token', token);
    localStorage.setItem('userRole', result.user?.role || 'user');
    localStorage.setItem('userName', result.user?.name || '');
    localStorage.setItem('userId', result.user?.id ? String(result.user.id) : '');

    window.location.href = './index.html';
  } catch (err) {
    if (err.status === 422 && err.errors) {
      renderFieldErrors(err.errors, loginForm);
      showAlert(loginAlert, err.message || 'Periksa kembali email dan password Anda.', 'error');
    } else {
      showAlert(loginAlert, err.message || 'Email atau password salah.', 'error');
    }
  } finally {
    setLoginLoading(false);
  }
});
