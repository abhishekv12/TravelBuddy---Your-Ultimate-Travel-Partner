// Import necessary functions from Firebase SDK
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Make the googleLogin function available globally
window.googleLogin = function() {
    signInWithPopup(auth, googleProvider)
        .then((result) => {
            // This gives you a Google Access Token. You can use it to access the Google API.
            const credential = GoogleAuthProvider.credentialFromResult(result);
            const token = credential.accessToken;
            // The signed-in user info.
            const user = result.user;

            // **MODIFIED PART**
            // Create a user object to store in localStorage
            const userToStore = {
                uid: user.uid,
                name: user.displayName,
                email: user.email,
                photoURL: user.photoURL
            };

            // Store user data as a single JSON string
            localStorage.setItem('loggedInUser', JSON.stringify(userToStore));

            // Redirect to the home page after successful login
            window.location.href = "travel.html";

        }).catch((error) => {
            // Handle Errors here.
            const errorCode = error.code;
            const errorMessage = error.message;
            console.error("Google Sign-In Error:", errorCode, errorMessage);
            alert(`Login failed: ${errorMessage}`);
        });
}

// Note: The Phone Number/OTP functions would go here if you continue to build them out.