import { GoogleLogin } from '@react-oauth/google';
import type { CredentialResponse } from '@react-oauth/google';
import useAuthStore from '../store/useAuthStore';

const GoogleAuthButton = () => {
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);

  const handleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      useAuthStore.setState({ error: 'No credential received from Google' });
      return;
    }

    try {
      await loginWithGoogle(response.credential);
    } catch (error: any) {
      // Error is already set in the store by loginWithGoogle
      console.error('Google authentication error:', error);
    }
  };

  const handleError = () => {
    useAuthStore.setState({ error: 'Google sign-in was cancelled or failed. Please try again.' });
    console.error('Google login failed - user cancelled or error occurred');
  };

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  
  if (!clientId) {
    return (
      <div style={{ 
        padding: '1rem', 
        background: '#ffebee', 
        border: '2px solid #c8102e', 
        borderRadius: '4px',
        color: '#c62828',
        textAlign: 'center',
        fontWeight: 600
      }}>
        Google OAuth not configured. Please set VITE_GOOGLE_CLIENT_ID in your .env file.
      </div>
    );
  }

  return (
    <GoogleLogin
      onSuccess={handleSuccess}
      onError={handleError}
      theme="filled_black"
      shape="pill"
      text="continue_with"
    />
  );
};

export default GoogleAuthButton;

