import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Wallet, ShieldCheck, RefreshCw, LogOut } from 'lucide-react';
import {
  MIDNIGHT_NETWORK_ID,
  connect1AMWallet,
  find1AMWallet,
  getStored1AMConnection,
  clearStored1AMConnection,
} from '../utils/midnightWallet';

const WalletConnect = ({ userWallet, onConnect }) => {
  const stored = getStored1AMConnection();
  const [address, setAddress] = useState(userWallet || stored?.address || '');
  const [walletInfo, setWalletInfo] = useState(stored);
  const [has1AM, setHas1AM] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userWallet) {
      setAddress(userWallet);
    }
  }, [userWallet]);

  useEffect(() => {
    const detect = () => setHas1AM(Boolean(find1AMWallet()));
    detect();
    const timer = setTimeout(detect, 500);
    return () => clearTimeout(timer);
  }, []);

  const connectWallet = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const connection = await connect1AMWallet(MIDNIGHT_NETWORK_ID);
      setAddress(connection.address);
      setWalletInfo(connection);

      if (localStorage.getItem('token')) {
        try {
          await api.put('/profile/wallet', { walletAddress: connection.address });
        } catch {
          setNotice('1AM Wallet connected locally on Midnight Preview (backend sync skipped).');
        }
      }

      if (onConnect) onConnect(connection.address, connection);
    } catch (err) {
      console.error(err);
      setError(err?.message || 'Failed to connect 1AM wallet on Midnight Preview.');
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = async () => {
    clearStored1AMConnection();
    setAddress('');
    setWalletInfo(null);
    setError('');
    setNotice('');
    if (localStorage.getItem('token')) {
      try {
        await api.put('/profile/wallet', { walletAddress: '' });
      } catch {
        // Ignore backend sync errors on disconnect
      }
    }
    if (onConnect) onConnect('');
  };

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-primary-400" />
          1AM Wallet (Midnight)
        </h3>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          Network: Preview
        </span>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-2.5 mb-4">
          {error}{' '}
          {!has1AM && (
            <a
              href="https://1am.xyz"
              target="_blank"
              rel="noreferrer"
              className="underline text-primary-400 hover:text-primary-300 ml-1"
            >
              Get 1AM Wallet
            </a>
          )}
        </div>
      )}

      {notice && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs rounded-lg px-4 py-2 mb-4">
          {notice}
        </div>
      )}

      {address ? (
        <div className="space-y-3 bg-[#0f172a] p-4 rounded-xl border border-slate-700/60">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">
              {walletInfo?.unshieldedAddress ? 'Unshielded Preview Address' : 'Connected Midnight Address'}
            </p>
            <p className="font-mono text-sm text-primary-300 break-all">{address}</p>
          </div>

          {walletInfo?.shieldedAddress && walletInfo.shieldedAddress !== address && (
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">Shielded Preview Address</p>
              <p className="font-mono text-xs text-slate-300 break-all">{walletInfo.shieldedAddress}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={connectWallet}
              disabled={loading}
              className="btn-secondary text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Connecting...' : 'Reconnect 1AM'}
            </button>
            <button
              type="button"
              onClick={disconnectWallet}
              className="text-xs px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-slate-400">
            Connect your 1AM browser wallet on the Midnight <strong className="text-slate-200">Preview</strong> network.
          </p>
          <button
            type="button"
            onClick={connectWallet}
            disabled={loading}
            className="btn-primary flex items-center justify-center gap-2 shrink-0"
          >
            <Wallet className="w-4 h-4" />
            {loading ? 'Connecting 1AM...' : 'Connect 1AM Wallet'}
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
