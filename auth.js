// auth.js

// ✅ FIX: Import the 'auth' object from your Firebase configuration file.
import { auth } from './firebaseAuth.js';

document.addEventListener('DOMContentLoaded', () => {
    
    // --- UI ELEMENT SELECTORS ---
    const loginButton = document.getElementById('login-btn');
    const loginModalOverlay = document.getElementById('login-modal-overlay');
    const closeLoginModalBtn = document.getElementById('close-login-modal');
    const userProfileSection = document.getElementById('user-profile-section');
    const userNameDisplay = document.getElementById('user-name-display');
    const userAvatar = document.getElementById('user-avatar');
    const logoutButton = document.getElementById('logout-button');
    const userDropdown = document.getElementById('user-dropdown');

    /**
     * Reads from localStorage and updates the navigation bar to show
     * either the "Login" button or the user's profile information.
     */
    function checkLoginStatus() {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

        if (loggedInUser && loggedInUser.name) {
            // --- USER IS LOGGED IN ---
            if (loginButton) loginButton.style.display = 'none';
            if (userProfileSection) userProfileSection.style.display = 'flex';
            
            const firstName = loggedInUser.name.split(' ')[0];
            if (userNameDisplay) userNameDisplay.textContent = `Hi, ${firstName}`;

            if (userAvatar) {
               userAvatar.src = loggedInUser.photoURL || 'svgs/user-avatar.svg';
            }
        } else {
            // --- USER IS LOGGED OUT ---
            if (loginButton) loginButton.style.display = 'block';
            if (userProfileSection) userProfileSection.style.display = 'none';
        }
    }

    /**
     * If the user is not logged in, this function displays the login modal
     * automatically after a short delay when the page loads.
     */
    function showPopupOnLoad() {
        const isUserLoggedIn = !!localStorage.getItem('loggedInUser');
        if (!isUserLoggedIn) {
            if (loginModalOverlay) {
                loginModalOverlay.style.display = 'flex';
            }
        }
    }

    /**
     * Logs the user out from their Firebase session and also clears
     * their data from the browser's local storage.
     */
    function logout() {
        // Now that 'auth' is imported, this check will pass and logout will work.
        if (auth) {
            auth.signOut().then(() => {
                localStorage.removeItem('loggedInUser');
                console.log("User signed out from Firebase and local storage cleared.");
                window.location.reload(); // Reload to apply changes everywhere
            }).catch((error) => {
                console.error('Firebase Sign Out Error:', error);
                // As a fallback, still clear local data and reload
                localStorage.removeItem('loggedInUser');
                window.location.reload();
            });
        }
    }

    // --- SETUP EVENT LISTENERS ---

    // 1. Open login modal when the main "Login" button is clicked.
    if (loginButton) {
        loginButton.addEventListener('click', () => {
            if (loginModalOverlay) loginModalOverlay.style.display = 'flex';
        });
    }

    // 2. Close login modal with the 'X' button.
    if (closeLoginModalBtn) {
        closeLoginModalBtn.addEventListener('click', () => {
            if (loginModalOverlay) loginModalOverlay.style.display = 'none';
        });
    }
    
    // 3. Handle logout when the logout button in the dropdown is clicked.
    if (logoutButton) {
        logoutButton.addEventListener('click', logout);
    }
    
    // 4. Toggle the user profile dropdown menu on click.
    if (userProfileSection) {
        userProfileSection.addEventListener('click', (event) => {
            event.stopPropagation();
            if (userDropdown) {
                userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
            }
        });
    }

    // 5. Close the dropdown if the user clicks anywhere else on the page.
    window.addEventListener('click', () => {
        if (userDropdown && userDropdown.style.display === 'block') {
            userDropdown.style.display = 'none';
        }
    });

    // --- INITIALIZATION ---
    checkLoginStatus();
    // Your login popup was not showing because the login button's event listener wasn't working.
    // This fix restores that functionality. The popup will now show on timeout if not logged in.
    setTimeout(showPopupOnLoad, 1500);
});