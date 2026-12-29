const registerForm = document.getElementById('registerForm');
const registerBtn = document.getElementById('registerBtn');
const registerAlert = document.getElementById('registerAlert');

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  clearFieldErrors(registerForm);
  hideAlert(registerAlert);

  const name = registerForm.name.value.trim();
  const email = registerForm.email.value.trim();
  const password = registerForm.password.value;

  registerBtn.disabled = true;
  registerBtn.textContent = 'Mendaftar...';

  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });

    showAlert(registerAlert, data?.message || 'Registrasi berhasil! Mengalihkan ke halaman login...', 'success');
    registerForm.reset();

    sessionStorage.setItem('authNotice', 'Registrasi berhasil. Silakan login dengan akun baru Anda.');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 900);
  } catch (err) {
    if (err.status === 422 && err.errors) {
      renderFieldErrors(err.errors, registerForm);
      showAlert(registerAlert, err.message || 'Periksa kembali data yang Anda masukkan.', 'error');
    } else {
      showAlert(registerAlert, err.message || 'Gagal melakukan registrasi.', 'error');
    }
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = 'Daftar';
  }
});
