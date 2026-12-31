
import { useState } from 'react';
import { supabase } from './supabase';

function Auth({ onBack, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      let result;

      if (isLogin) {
        result = await supabase.auth.signInWithPassword({
          email,
          password
        });
      } else {
        result = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              'https://fanievaloyi706-glitch.github.io/electronic-flyer-studio/'
          }
        });
      }

      if (result.error) {
        throw result.error;
      }

      if (result.data.session) {
        onAuthSuccess?.(result.data.session);
      } else if (!isLogin) {
        setMessage(
          'Registration successful! Please check your email to confirm your account before logging in.'
        );
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#050914',
      color: '#f4f7ff',
      fontFamily: 'Arial, sans-serif',
      padding: '30px 16px'
    },
    panel: {
      maxWidth: '430px',
      margin: '40px auto',
      padding: '25px',
      background: '#101b30',
      border: '1px solid #203958',
      borderRadius: '16px'
    },
    heading: {
      color: '#24baff',
      textAlign: 'center'
    },
    input: {
      width: '100%',
      boxSizing: 'border-box',
      padding: '14px',
      margin: '9px 0 20px',
      background: '#071020',
      color: '#ffffff',
      border: '1px solid #29466b',
      borderRadius: '8px',
      fontSize: '15px'
    },
    button: {
      width: '100%',
      padding: '14px',
      marginTop: '12px',
      background: 'linear-gradient(135deg, #087ee8, #19c6ff)',
      color: '#ffffff',
      border: 'none',
      borderRadius: '9px',
      fontWeight: 'bold',
      cursor: 'pointer'
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.panel}>
        <h1 style={styles.heading}>
          ELECTRONIC FLYER STUDIO
        </h1>

        <h2 style={{ textAlign: 'center' }}>
          {isLogin ? 'Customer Login' : 'Create Your Account'}
        </h2>

        <p style={{ textAlign: 'center', color: '#aab8d0' }}>
          {isLogin
            ? 'Welcome back! Sign in to continue.'
            : 'Join Electronic Flyer Studio for your marketing tools.'}
        </p>

        <form onSubmit={handleSubmit}>
          <label>Email address</label>
          <input
            type="email"
            required
            style={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />

          <label>Password</label>
          <input
            type="password"
            required
            minLength={6}
            style={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading
              ? 'PLEASE WAIT...'
              : isLogin
                ? 'SIGN IN'
                : 'CREATE ACCOUNT'}
          </button>
        </form>

        {error && (
          <p style={{ color: '#ff7777' }}>{error}</p>
        )}

        {message && (
          <p style={{ color: '#38d996' }}>{message}</p>
        )}

        <button
          style={{ ...styles.button, background: '#263a56' }}
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
            setMessage('');
          }}
        >
          {isLogin
            ? 'CREATE A NEW ACCOUNT'
            : 'ALREADY HAVE AN ACCOUNT? SIGN IN'}
        </button>

        <button
          style={{ ...styles.button, background: '#263a56' }}
          onClick={onBack}
        >
          BACK TO WEBSITE
        </button>
      </div>
    </div>
  );
}

export default Auth;
