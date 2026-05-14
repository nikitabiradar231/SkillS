import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import api from '../utils/api';
import { Wallet } from 'lucide-react';

const WalletConnect = ({ userWallet, onConnect }) => {
  const [address, setAddress] = useState(userWallet || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAddress(userWallet);
  }, [userWallet]);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('MetaMask is not installed. Please install it to connect your wallet.');
      return;
    }

    setLoading(true);
    try {
      // Request account access if needed
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      
      const newAddress = accounts[0];
      setAddress(newAddress);
      
      // Save to backend
      await api.put('/profile/wallet', { walletAddress: newAddress });
      if (onConnect) onConnect(newAddress);
      
    } catch (err) {
      console.error(err);
      setError('Failed to connect wallet');
    }
    setLoading(false);
  };

  return (
    <div className="card mt-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Wallet className="text-primary-500" /> Web3 Wallet
      </h3>
      {error && <div className="text-red-400 text-sm mb-4">{error}</div>}
      {address ? (
        <div className="flex items-center justify-between bg-slate-800 p-4 rounded-lg border border-slate-700">
          <div>
            <p className="text-sm text-gray-400">Connected Address</p>
            <p className="font-mono text-primary-300 break-all">{address}</p>
          </div>
          <button onClick={connectWallet} className="btn-secondary text-sm">Change</button>
        </div>
      ) : (
        <button onClick={connectWallet} disabled={loading} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
          {loading ? 'Connecting...' : 'Connect MetaMask'}
        </button>
      )}
    </div>
  );
};

export default WalletConnect;
