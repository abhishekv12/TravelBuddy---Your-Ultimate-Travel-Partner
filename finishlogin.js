import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getAuth, isSignInWithEmailLink, signInWithEmailLink } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

// Your Firebase config (same as in Tblogin.js)
const firebaseConfig = {
    apiKey: "AIzaSyDDGiTNSRiWmPz_9PMOJhw55XGuSE97Ip8",
    authDomain: "travel-login-cfb5d.firebaseapp.com",
    //... rest of your config
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// This code runs as soon as the page loads
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check if the current URL is a sign-in link
    if (isSignInWithEmailLink(auth, window.location.href)) {
        // 2. Get the email that we stored in localStorage earlier
        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
            // If the email is missing, ask the user to provide it again
            email = window.prompt('Please provide your email for confirmation');
        }

        try {
            // 3. Complete the sign-in process
            const result = await signInWithEmailLink(auth, email, window.location.href);
            
            // 4. Clean up the stored email
            window.localStorage.removeItem('emailForSignIn');
            
            // 5. User is now signed in! Save their details and redirect.
            const user = result.user;
            localStorage.setItem('loggedInUserId', user.uid);
            localStorage.setItem('loggedInUserName', user.displayName || user.email.split('@')[0]);
            
            alert(`Welcome, ${localStorage.getItem('loggedInUserName')}!`);
            window.location.href = 'travel.html'; // Redirect to homepage

        } catch (error) {
            console.error("Error signing in with email link:", error);
            alert("Login failed. The link may have expired or is invalid.");
            window.location.href = 'Tblogin.html'; // Redirect to login page on failure
        }
    }
});