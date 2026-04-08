import React, { useState } from 'react';
import { useAuth } from './AuthProvider';
import { supabase } from '../../utils/supabaseClient';

export const AuthTriggerDemo: React.FC = () => {
  const { user, loading, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setMessage('');
    
    // Triggering verification against Supabase
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Successfully signed in!');
    }
    setAuthLoading(false);
  };

  const handleSignUp = async () => {
    setAuthLoading(true);
    setMessage('');
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setMessage(error.message);
    } else {
      setMessage('Sign up successful! Please check your email to verify.');
    }
    setAuthLoading(false);
  };

  if (loading) {
    return <div className="p-4 flex justify-center items-center h-40">Loading auth state...</div>;
  }

  if (user) {
    return (
      <div className="p-8 max-w-sm mx-auto bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 flex flex-col items-center space-y-4 my-10 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.16)]">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-2">
          <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
        </div>
        <div className="text-2xl font-semibold text-gray-800">Welcome!</div>
        <p className="text-sm text-gray-500 font-medium pb-2 text-center break-all">{user.email}</p>
        <button 
          onClick={signOut}
          className="w-full px-4 py-2.5 text-sm bg-red-50 text-red-600 font-semibold rounded-xl hover:bg-red-600 hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-sm mx-auto bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 my-10">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Secure Login</h2>
        <p className="text-sm text-gray-500 mt-2">Enter your details to verify</p>
      </div>
      
      <form onSubmit={handleSignIn} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">Email address</label>
          <input 
            type="email" 
            placeholder="you@example.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all bg-gray-50 hover:bg-white"
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1 ml-1">Password</label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border border-gray-200 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all bg-gray-50 hover:bg-white"
          />
        </div>
        
        {message && (
          <div className={`text-sm p-3 rounded-xl ${message.includes('success') ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'} border`}>
            {message}
          </div>
        )}
        
        <div className="flex gap-3 mt-4">
          <button 
            type="submit" 
            disabled={authLoading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {authLoading ? 'Verifying...' : 'Sign In'}
          </button>
          <button 
            type="button" 
            onClick={handleSignUp}
            disabled={authLoading}
            className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-200 text-sm font-semibold py-2.5 px-4 rounded-xl hover:shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sign Up
          </button>
        </div>
      </form>
    </div>
  );
};
