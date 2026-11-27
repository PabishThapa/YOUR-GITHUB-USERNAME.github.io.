import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

const feedback = document.getElementById("auth-feedback");
const setupNotice = document.getElementById("auth-not-configured");
const setupSteps = document.getElementById("setup-steps");
const providerButtons = document.querySelectorAll("[data-provider]");
const signedInPanel = document.getElementById("signed-in-panel");
const authChoices = document.getElementById("auth-choices");
let auth = null;

const showFeedback = (message, state = "info") => {
  feedback.textContent = message;
  feedback.dataset.state = state;
};

const providerErrors = {
  "auth/account-exists-with-different-credential": "An account already exists with this email using another sign-in method.",
  "auth/cancelled-popup-request": "The sign-in window was closed before completing sign-in.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
  "auth/popup-closed-by-user": "The sign-in window was closed before completing sign-in.",
  "auth/operation-not-allowed": "This sign-in provider is not enabled in Firebase Authentication yet.",
  "auth/unauthorized-domain": "This website domain is not authorized in your Firebase project.",
  "auth/too-many-requests": "Too many attempts. Wait a while before trying again.",
  "auth/network-request-failed": "Network error. Check your internet connection and try again."
};

const describeError = (error) => {
  console.error("Firebase sign-in failed.", error);
  return providerErrors[error.code] || "Sign-in could not be completed. Check your Firebase provider settings and try again.";
};

const updateSignedInView = (user) => {
  if (!user) return;
  authChoices.hidden = true;
  setupNotice.hidden = true;
  setupSteps.hidden = true;
  signedInPanel.hidden = false;
  document.getElementById("signed-in-identity").textContent =
    user.displayName || user.email || user.phoneNumber || "Signed-in account";
  showFeedback("Your sign-in was verified by Firebase.", "success");
};

const initializeFirebaseAuth = async () => {
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js");
  const {
    FacebookAuthProvider,
    GithubAuthProvider,
    GoogleAuthProvider,
    getAuth,
    onAuthStateChanged,
    signInWithPopup,
    signOut
  } = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js");

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  onAuthStateChanged(auth, updateSignedInView, (error) => showFeedback(describeError(error), "error"));
  const providers = {
    google: new GoogleAuthProvider(),
    facebook: new FacebookAuthProvider(),
    github: new GithubAuthProvider()
  };

  providerButtons.forEach((button) => {
    button.disabled = false;
    button.addEventListener("click", async () => {
      button.disabled = true;
      showFeedback(`Opening ${button.dataset.provider} sign-in…`);
      try {
        await signInWithPopup(auth, providers[button.dataset.provider]);
      } catch (error) {
        showFeedback(describeError(error), "error");
      } finally {
        button.disabled = false;
      }
    });
  });

  showFeedback("Choose Google, Facebook, or GitHub to continue.");

  document.getElementById("sign-out").addEventListener("click", async () => {
    try {
      await signOut(auth);
      signedInPanel.hidden = true;
      authChoices.hidden = false;
      setupNotice.hidden = false;
      setupSteps.hidden = false;
      showFeedback("You have signed out.");
    } catch (error) {
      showFeedback(describeError(error), "error");
    }
  });
};

if (firebaseConfigured) {
  initializeFirebaseAuth().catch((error) => {
    console.error("Firebase Authentication could not be initialized.", error);
    showFeedback("Firebase could not be initialized. Check the web app settings in firebase-config.js.", "error");
  });
} else {
  providerButtons.forEach((button) => { button.disabled = true; });
  showFeedback("Create a Firebase project and add its web app config to enable social sign-in.");
}
