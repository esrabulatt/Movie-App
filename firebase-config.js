const firebaseConfig = {
    apiKey: "AIzaSyCsr3uNgTfmWwItXwXke0ldsjj3J7ogq1s",
    authDomain: "movies-7370e.firebaseapp.com",
    projectId: "movies-7370e",
    storageBucket: "movies-7370e.firebasestorage.app",
    messagingSenderId: "785461658599",
    appId: "1:785461658599:web:2b6a99c04589c215dab342"
  };

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();