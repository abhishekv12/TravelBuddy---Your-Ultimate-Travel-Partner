// firebaseAuth.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDDGiTNSRiWmPz_9PMOJhw55XGuSE97Ip8",
    authDomain: "travel-login-cfb5d.firebaseapp.com",
    projectId: "travel-login-cfb5d",
    storageBucket: "travel-login-cfb5d.appspot.com",
    messagingSenderId: "217383532018",
    appId: "1:217383532018:web:fe4b99a39ba12a0863a76b"
};

const app = initializeApp(firebaseConfig);
const googleProvider = new GoogleAuthProvider();

// ✅ EXPORT the auth object so other scripts can use it
export const auth = getAuth(app);

const googleLoginBtn = document.getElementById('google-login-btn');
if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', () => {
        signInWithPopup(auth, googleProvider)
            .then((result) => {
                const user = result.user;
                const userToStore = {
                    uid: user.uid,
                    name: user.displayName,
                    email: user.email,
                    photoURL: user.photoURL
                };
                
                localStorage.setItem('loggedInUser', JSON.stringify(userToStore));
                
                document.getElementById('login-modal-overlay').style.display = 'none';
                window.location.reload(); 
            })
            .catch((error) => {
                console.error("Google Sign-In Error:", error.code, error.message);
                alert(`Login failed: ${error.message}`);
            });
    });
}