// Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyDwz3RoLrCEze4Bqy5MwC926QTADzXSaC0",
  authDomain: "travel-app-cc962.firebaseapp.com",
  projectId: "travel-app-cc962",
  storageBucket: "travel-app-cc962.firebasestorage.app",
  messagingSenderId: "728382141134",
  appId: "1:728382141134:web:5571a9ef58565389f2d69f",
  measurementId: "G-NXDQG5N3K7"
};

// Firestore REST API configuration
export const firestoreConfig = {
  projectId: firebaseConfig.projectId,
  apiKey: firebaseConfig.apiKey,
  baseUrl: `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`
};