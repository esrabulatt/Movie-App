document.addEventListener("DOMContentLoaded", () => {
    const authForm = document.getElementById("auth-form");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const submitBtn = document.getElementById("submit-btn");
    const toggleModeBtn = document.getElementById("toggle-mode");
    const formTitle = document.getElementById("form-title");

    let isSignUp = false; 


    toggleModeBtn.addEventListener("click", () => {
        isSignUp = !isSignUp;
        if (isSignUp) {
            formTitle.textContent = "Kayıt Ol";
            submitBtn.textContent = "Kayıt Ol";
            toggleModeBtn.textContent = "Zaten hesabın var mı? Giriş yap";
        } else {
            formTitle.textContent = "Giriş Yap";
            submitBtn.textContent = "Giriş Yap";
            toggleModeBtn.textContent = "Hesabın yok mu? Kayıt ol";
        }
    });

    authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = emailInput.value;
        const password = passwordInput.value;

        try {
            if (isSignUp) {
       
                await auth.createUserWithEmailAndPassword(email, password);
                alert("Kayıt başarılı! Anasayfaya yönlendiriliyorsunuz...");
            } else {
        
                await auth.signInWithEmailAndPassword(email, password);
                alert("Giriş başarılı! Anasayfaya yönlendiriliyorsunuz...");
            }
            window.location.href = "index.html";
        } catch (error) {
            console.error("Auth hatası:", error.message);
            alert("Hata: " + error.message);
        }
    });
});