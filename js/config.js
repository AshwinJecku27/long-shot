// Accounts, cloud saves and leaderboards run on Firebase.
// These values are public identifiers, not secrets: access is controlled by
// firestore.rules. Set FIREBASE to null to run without accounts (guest-only).
export const FIREBASE = {
  apiKey: 'AIzaSyCZIV8D6lVHzVQ-33De0iP96WNHe6i48MM',
  authDomain: 'long-shot-89c32.firebaseapp.com',
  projectId: 'long-shot-89c32',
  storageBucket: 'long-shot-89c32.firebasestorage.app',
  messagingSenderId: '745736632563',
  appId: '1:745736632563:web:6be831256f313c14471f86',
};

// Shown on the privacy page so players can reach you.
// Use a dedicated address that doesn't reveal your name.
export const CONTACT_EMAIL = '';

// AI judge for answers the word bank doesn't know (see functions/api/judge.js).
// '/api/judge' works when the site is served by Cloudflare Pages with a
// Workers AI binding named "AI". For the GitHub Pages copy, put the full
// Cloudflare address here, e.g. 'https://your-project.pages.dev/api/judge'.
// Set to '' to turn the AI judge off (the word bank still works).
export const JUDGE_URL = '/api/judge';
