import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from './firebase';
import { Flame } from 'lucide-react';

export default function Login() {
  const [signUp, setSignUp] = useState(false);
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);

  React.useEffect(() => {
    document.documentElement.classList.toggle('dark', localStorage.getItem('craveoptima_theme') !== 'light');
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (signUp) {
        const { user } = await createUserWithEmailAndPassword(auth, values.email, values.password);
        await updateProfile(user, { displayName: values.name });
      } else {
        await signInWithEmailAndPassword(auth, values.email, values.password);
      }
    } catch (err) {
      const messages = {
        'auth/invalid-credential': 'Wrong email or password.',
        'auth/email-already-in-use': 'This email already has an account. Log in instead.',
        'auth/operation-not-allowed': 'Enable Email/Password in Firebase Authentication.',
      };
      setError(messages[err.code] || `Could not continue (${err.code}). Check firebaseConfig.js.`);
      setBusy(false);
    }
  };

  const google = async () => {
    setError('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user') return;
      setError(err.code === 'auth/operation-not-allowed'
        ? 'Enable Google in Firebase Authentication.'
        : `Google sign-in failed (${err.code}).`);
    }
  };

  const fields = signUp ? ['name', 'email', 'password'] : ['email', 'password'];
  const input = 'mt-1.5 w-full border-0 border-b-2 border-stone-300 dark:border-zinc-700 bg-transparent py-2 text-base outline-none focus:border-orange-500 transition';

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-2 bg-white text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
      <aside className="flex flex-col justify-between gap-6 bg-orange-600 text-white p-6 sm:p-10 lg:p-12">
        <p className="flex items-center gap-2 text-lg lg:text-xl font-extrabold">
          <Flame className="w-6 h-6 lg:w-7 lg:h-7" /> CraveOptima
        </p>

        <div className="ticket self-center w-full max-w-xs lg:max-w-sm bg-white text-stone-900 rounded-2xl shadow-lg">
          <div className="p-5 lg:p-7">
            <p className="text-3xl lg:text-5xl font-extrabold text-orange-600">₹75 OFF</p>
            <p className="mt-1 lg:mt-2 text-sm lg:text-base font-semibold">on orders above ₹249</p>
          </div>
          <p className="border-t-2 border-dashed border-stone-300 px-5 py-4 lg:p-7 text-xs lg:text-sm">
            Does this coupon earn money or lose it? Log in and test it.
          </p>
        </div>

        <p className="text-base sm:text-lg lg:text-2xl font-bold max-w-sm">
          Find the discount that brings orders and keeps a profit.
        </p>
      </aside>

      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <form key={signUp ? 'up' : 'in'} onSubmit={submit} className="rise w-full max-w-sm space-y-6">
          <h1 className="text-3xl font-extrabold">{signUp ? 'Create your account' : 'Log in'}</h1>
          {fields.map((f) => (
            <label key={f} className="block text-sm font-semibold capitalize">
              {f}
              <input required type={f === 'name' ? 'text' : f} minLength={f === 'password' ? 6 : undefined} value={values[f]}
                onChange={(e) => setValues({ ...values, [f]: e.target.value })} className={input} />
            </label>
          ))}
          {error && <p role="alert" className="shake text-sm text-rose-500">{error}</p>}
          <button disabled={busy} className="w-full rounded-full bg-orange-600 hover:bg-orange-500 text-white py-3 font-bold active:scale-95 transition disabled:opacity-60">
            {busy ? 'Please wait…' : signUp ? 'Sign up' : 'Log in'}
          </button>
          <button type="button" onClick={google}
            className="w-full rounded-full border-2 border-stone-300 dark:border-zinc-700 hover:border-orange-500 py-3 font-bold active:scale-95 transition">
            Continue with Google
          </button>
          <p className="text-sm text-center">
            {signUp ? 'Already have an account? ' : 'New here? '}
            <button type="button" className="font-bold text-orange-600 hover:underline" onClick={() => { setSignUp(!signUp); setError(''); }}>
              {signUp ? 'Log in' : 'Create an account'}
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}