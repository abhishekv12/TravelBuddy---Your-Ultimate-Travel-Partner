// --- 1. IMPORTS AND FIREBASE SETUP ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const firebaseConfig = {
    // Your Firebase config here
    apiKey: "AIzaSyDDGiTNSRiWmPz_9PMOJhw55XGuSE97Ip8",
    authDomain: "travel-login-cfb5d.firebaseapp.com",
    projectId: "travel-login-cfb5d",
    storageBucket: "travel-login-cfb5d.appspot.com",
    messagingSenderId: "217383532018",
    appId: "1:217383532018:web:fe4b99a39ba12a0863a76b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// --- 2. MAIN EXECUTION BLOCK ---
document.addEventListener('DOMContentLoaded', () => {

    // --- Active Nav Link in Booking Widget Logic ---
    let currentPath = window.location.pathname.toLowerCase();
    document.querySelectorAll(".widget-item").forEach(item => { // Assuming you are using the new .widget-item class
        const service = item.getAttribute('href').toLowerCase();
        if (currentPath.includes(service.split('.')[0])) {
            item.classList.add("active");
        }
    });

    // --- Typewriter Effect Logic ---
    const typewriterEl = document.querySelector(".hero-section #typewriter-text");
    if (typewriterEl) {
        const phrases = ["Flights", "Trains", "Hotels", "Cabs", "Homestay&Villa"];
        let phraseIndex = 0;
        let letterIndex = 0;
        let isDeleting = false;

        function typeEffect() {
            const currentPhrase = phrases[phraseIndex];
            if (isDeleting) {
                typewriterEl.textContent = currentPhrase.substring(0, letterIndex--);
            } else {
                typewriterEl.textContent = currentPhrase.substring(0, letterIndex++);
            }

            if (!isDeleting && letterIndex === currentPhrase.length + 1) {
                isDeleting = true;
                setTimeout(typeEffect, 2000);
            } else if (isDeleting && letterIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                setTimeout(typeEffect, 500);
            } else {
                const typeSpeed = isDeleting ? 75 : 150;
                setTimeout(typeEffect, typeSpeed);
            }
        }
        typeEffect();
    }
    
    // --- Mobile Navigation Logic ---
    const hamburger = document.getElementById('hamburger-menu');
    const mobileNav = document.getElementById('mobile-nav');
    const userAuthSection = document.getElementById('user-auth-section');

    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
            // Lazy-load mobile menu content only when first opened
            if (mobileNav.classList.contains('active') && !mobileNav.innerHTML) {
                const navLinksHTML = document.querySelector('.nav-links').innerHTML;
                const userAuthHTML = userAuthSection.innerHTML;
                mobileNav.innerHTML = `<ul>${navLinksHTML}</ul> <div class="mobile-auth">${userAuthHTML}</div>`;
            }
        });
    }
});