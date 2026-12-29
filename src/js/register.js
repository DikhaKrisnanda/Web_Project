const registerForm = document.getElementById('registerForm');
const registerBtn = document.getElementById('registerBtn');
const registerBtnIcon = document.getElementById('registerBtnIcon');
const registerBtnText = document.getElementById('registerBtnText');
const registerAlert = document.getElementById('registerAlert');

function setRegisterLoading(isLoading) {
  registerBtn.disabled = isLoading;
  if (isLoading) {
    registerBtnIcon.className = 'fa-solid fa-spinner fa-spin text-xs';
    registerBtnText.textContent = 'Mendaftar...';
  } else {
    registerBtnIcon.className = 'fa-solid fa-user-plus text-xs';
    registerBtnText.textContent = 'Daftar Sekarang';
  }
}

registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  clearFieldErrors(registerForm);
  hideAlert(registerAlert);

  const name = registerForm.name.value.trim();
  const email = registerForm.email.value.trim();
  const password = registerForm.password.value;
  const passwordConfirmation = registerForm.password_confirmation.value;

  if (password !== passwordConfirmation) {
    renderFieldErrors(
      { password_confirmation: ['Konfirmasi password tidak cocok dengan password.'] },
      registerForm
    );
    showAlert(registerAlert, 'Konfirmasi password tidak cocok.', 'error');
    return;
  }

  setRegisterLoading(true);

  try {
    const result = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      }),
    });

    showAlert(registerAlert, result?.message || 'Registrasi berhasil! Mengalihkan ke halaman login...', 'success');
    registerForm.reset();

    sessionStorage.setItem('authNotice', 'Registrasi berhasil. Silakan masuk menggunakan akun baru Anda.');
    setTimeout(() => {
      window.location.href = './login.html';
    }, 900);
  } catch (err) {
    if (err.status === 422 && err.errors) {
      renderFieldErrors(err.errors, registerForm);
      showAlert(registerAlert, err.message || 'Periksa kembali data yang Anda masukkan.', 'error');
    } else {
      showAlert(registerAlert, err.message || 'Gagal melakukan registrasi.', 'error');
    }
  } finally {
    setRegisterLoading(false);
  }
});
