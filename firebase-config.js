// Add your Firebase web app settings here after creating a Firebase project.
// These are client configuration values, not OAuth client secrets.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.trim() !== ""
);
