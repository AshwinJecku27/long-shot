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

// Google AdSense. Leave `client` empty to show no ads at all.
// After AdSense approves the site, paste your publisher ID (ca-pub-…) and
// the ad-unit slot IDs you create under Ads → By ad unit → Display ads.
export const ADS = {
  client: '', // e.g. 'ca-pub-1234567890123456'
  slots: {
    home: '', // home screen, below the menu tiles
    results: '', // Daily / Practice / Blitz / Party results screens
  },
  // Adsterra: paste the whole "Banner" code Adsterra gives you between the
  // backticks (both <script> tags). Leave empty for no Adsterra ads.
  adsterra: {
    home: `<script>
  atOptions = {
    'key' : 'ec902afcdb23ca1c2a36503aad0c5376',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bicea.org/22/ec902afcdb23ca1c2a36503aad0c5376"></script>`,
    results: `<script>
  atOptions = {
    'key' : 'ec902afcdb23ca1c2a36503aad0c5376',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bicea.org/22/ec902afcdb23ca1c2a36503aad0c5376"></script>`,
  },
};

// Shown on the privacy page so players (and Google) can reach you.
// Use a dedicated address that doesn't reveal your name.
export const CONTACT_EMAIL = '';
