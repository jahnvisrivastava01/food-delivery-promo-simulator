import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import Login from './Login';
import App from './App';
import './index.css';

// Attach a fresh Firebase token to every request
axios.interceptors.request.use(async (config) => {
  if (auth.currentUser) config.headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  return config;
});

function Root() {
  const [user, setUser] = React.useState(undefined);
  React.useEffect(() => onAuthStateChanged(auth, setUser), []);
  if (user === undefined) return null;
  return user ? <App onLogout={() => signOut(auth)} /> : <Login />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
