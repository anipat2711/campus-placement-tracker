import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';

export default function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setAuth(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#171717] flex items-center justify-center p-4">
      <div className="bg-[#252525] w-full max-w-md rounded-2xl p-8 border border-white/10 shadow-2xl">
        <div className="w-10 h-10 rounded-full bg-accent-green flex items-center justify-center mx-auto mb-3">
          <span className="text-white font-bold text-sm">PT</span>
        </div>
        <p className="text-xs uppercase tracking-[0.25em] text-gray-500 text-center mb-8">
          Campus Placement Tracker
        </p>

        <h1 className="text-3xl font-bold text-white mb-2">Create your account</h1>
        <p className="text-gray-400 text-sm mb-8">Start using Campus Placement Tracker today</p>

        {error && (
          <div className="text-accent-red bg-accent-red/10 border border-accent-red/30 rounded-lg p-3 text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              className="block text-gray-300 text-sm font-semibold uppercase tracking-wide mb-1.5"
              htmlFor="name"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-[#171717] border border-white/20 text-white placeholder:text-gray-500 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all"
              placeholder="Jane Doe"
            />
          </div>

          <div>
            <label
              className="block text-gray-300 text-sm font-semibold uppercase tracking-wide mb-1.5"
              htmlFor="email"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-[#171717] border border-white/20 text-white placeholder:text-gray-500 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              className="block text-gray-300 text-sm font-semibold uppercase tracking-wide mb-1.5"
              htmlFor="password"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-[#171717] border border-white/20 text-white placeholder:text-gray-500 focus:border-[#2ECC71] focus:ring-2 focus:ring-[#2ECC71]/20 focus:outline-none transition-all"
              placeholder="At least 8 characters"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 mt-6 rounded-lg font-bold text-white text-base uppercase tracking-wide bg-[#2ECC71] hover:bg-[#27AE60] shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-gray-500 text-sm text-center mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-[#E67E22] hover:text-[#D35400] font-semibold"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
