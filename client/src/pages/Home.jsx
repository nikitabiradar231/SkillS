import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Zap } from 'lucide-react';
import WalletConnect from '../components/WalletConnect';

const Home = () => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      {/* Hero Section */}
      <section className="flex-grow flex items-center relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary-900/10 via-transparent to-transparent -z-10" />
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-6 animate-fade-in">
            <Zap className="w-4 h-4" /> The future of peer-to-peer learning
          </div>
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-primary-200 to-primary-500 bg-clip-text text-transparent leading-tight">
            Exchange Skills, <br />Grow Your Knowledge.
          </h1>
          <p className="max-w-2xl mx-auto text-lg lg:text-xl text-gray-400 mb-10 leading-relaxed font-medium">
            Join a community where teaching and learning go hand-in-hand. 
            Share what you know, learn what you've always wanted, and connect with experts for free.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary px-10 py-4 text-lg w-full sm:w-auto shadow-2xl shadow-primary-500/30 active:scale-95 transition-all">
              Sign Up Now
            </Link>
            <Link to="/login" className="btn-secondary px-10 py-4 text-lg w-full sm:w-auto border-slate-700 bg-slate-800/30 hover:bg-slate-800 shadow-xl active:scale-95 transition-all">
              Login to Account
            </Link>
          </div>
          <div className="max-w-2xl mx-auto mt-10 text-left">
            <WalletConnect />
          </div>
        </div>
      </section>

      {/* Simplified Footer */}
      <footer className="py-8 border-t border-slate-800/50 bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center shadow-lg shadow-primary-600/20">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">SkillSwap</span>
          </div>
          <p className="text-xs text-gray-600">© 2026 SkillSwap. High-fidelity peer-to-peer learning community.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
