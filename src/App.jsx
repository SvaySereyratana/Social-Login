import React from 'react'; 
import { useLoginWithFacebook } from './Implement/Facebook';
import { useLoginWithGoogle } from './Implement/Google';
import { useLogin } from './Implement/Github';

const App = () => {
  const {
    login: githubLogin,
    logout: githubLogout,
    isPending: githubPending,
    user: githubUser
  } = useLogin();

  const {
    facebookLogin,
    logout: facebookLogout,
    isPending: facebookPending,
    user: facebookUser
  } = useLoginWithFacebook();

  const {
    googleLogin,
    logout: googleLogout,
    isPending: googlePending,
    user: googleUser
  } = useLoginWithGoogle();

  const currentUser = githubUser || facebookUser || googleUser;
  const isPending = githubPending || facebookPending || googlePending;

  const getProvider = () => {
    if (!currentUser || !currentUser.providerData || currentUser.providerData.length === 0) {
      return 'Unknown';
    }
    const providerId = currentUser.providerData[0].providerId;
    if (providerId.includes('google')) return 'Google';
    if (providerId.includes('github')) return 'GitHub';
    if (providerId.includes('facebook')) return 'Facebook';
    if (providerId.includes('password')) return 'Email/Password';
    return 'Unknown';
  };


  const handleLogout = () => {
    if (githubUser) githubLogout();
    else if (facebookUser) facebookLogout();
    else if (googleUser) googleLogout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white shadow-xl rounded-xl p-6 md:p-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">OAuth Login Demo</h1>

        {currentUser ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-700">
              Welcome, {currentUser.displayName || currentUser.email}!
            </h2>
            <p className="text-sm text-gray-500">
              You are logged in with <span className="font-medium">{getProvider()}</span>
            </p>

            <div className="flex items-center justify-center mt-4 relative">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt="Profile"
                  className="w-16 h-16 rounded-full border-2 border-gray-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}

              <div
                className={`w-16 h-16 rounded-full bg-blue-500 text-white font-bold text-xl flex items-center justify-center absolute ${
                  currentUser.photoURL ? 'hidden' : 'flex'
                }`}
              >
                {(currentUser.displayName || currentUser.email || 'U')
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>

            <button
              onClick={handleLogout}
              disabled={isPending}
              className={`mt-6 w-full py-2 rounded-md text-white font-medium transition ${
                isPending
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-red-500 hover:bg-red-600'
              }`}
            >
              {isPending ? 'Signing out...' : 'Sign Out'}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <LoginButton
              label="Login With Google"
              onClick={googleLogin}
              disabled={googlePending}
              color="bg-blue-500 hover:bg-blue-600"
            />
            <LoginButton
              label="Login With GitHub"
              onClick={githubLogin}
              disabled={githubPending}
              color="bg-gray-800 hover:bg-gray-900"
            />
            <LoginButton
              label="Login With Facebook"
              onClick={facebookLogin}
              disabled={facebookPending}
              color="bg-blue-700 hover:bg-blue-800"
            />
          </div>
        )}
      </div>
    </div>
  );
};

// Tailwind login button
const LoginButton = ({ label, onClick, disabled, color }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-2 rounded-md text-white font-medium transition ${
        disabled ? 'bg-gray-400 cursor-not-allowed' : color
      }`}
    >
      {disabled ? 'Loading...' : label}
    </button>
  );
};

export default App;
