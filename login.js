// =========================================================
// LOGIN.JS - Xử lý đăng nhập cho NoteSpace FPT Polytechnic
// =========================================================

const VALID_USER = "minhthuc123@";
const VALID_PASS = "1234";
const AUTH_STORAGE_KEY = "notespace_auth_user";

// Nếu đã đăng nhập trước đó thì chuyển thẳng vào trang chủ
if (localStorage.getItem(AUTH_STORAGE_KEY) === VALID_USER) {
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const loginAlert = document.getElementById("loginAlert");
  const loginAlertText = document.getElementById("loginAlertText");
  const togglePasswordBtn = document.getElementById("togglePassword");
  const quickFillBtn = document.getElementById("quickFillBtn");

  // Nút ẩn/hiện mật khẩu
  togglePasswordBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePasswordBtn.innerHTML = isPassword
      ? '<i class="fa-solid fa-eye-slash"></i>'
      : '<i class="fa-solid fa-eye"></i>';
  });

  // Nút điền nhanh tài khoản mẫu để sinh viên test thuận tiện
  quickFillBtn.addEventListener("click", () => {
    usernameInput.value = VALID_USER;
    passwordInput.value = VALID_PASS;
    loginAlert.classList.add("hidden");
  });

  // Xử lý sự kiện submit form đăng nhập
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const enteredUser = usernameInput.value.trim();
    const enteredPass = passwordInput.value.trim();

    if (!enteredUser || !enteredPass) {
      showError("Vui lòng nhập đầy đủ tài khoản và mật khẩu!");
      return;
    }

    if (enteredUser === VALID_USER && enteredPass === VALID_PASS) {
      // Lưu trạng thái đăng nhập vào LocalStorage
      localStorage.setItem(AUTH_STORAGE_KEY, VALID_USER);
      window.location.href = "index.html";
    } else {
      showError("Sai tài khoản hoặc mật khẩu! Vui lòng kiểm tra lại.");
      passwordInput.value = "";
      passwordInput.focus();
    }
  });

  function showError(message) {
    loginAlertText.textContent = message;
    loginAlert.classList.remove("hidden");
  }
});
