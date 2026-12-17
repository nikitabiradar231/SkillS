const STORAGE_KEY = 'midnight_1am_wallet';
export const MIDNIGHT_NETWORK_ID = 'preview';

/**
 * Locate the injected 1AM Midnight wallet provider under window.midnight.
 */
export function find1AMWallet() {
  if (typeof window === 'undefined' || !window.midnight) {
    return null;
  }

  if (window.midnight['1am']) {
    return window.midnight['1am'];
  }

  const entries = Object.entries(window.midnight);
  for (const [key, provider] of entries) {
    if (!provider || typeof provider !== 'object') continue;
    const keyLower = key.toLowerCase();
    const rdnsLower = (provider.rdns || '').toLowerCase();
    const nameLower = (provider.name || '').toLowerCase();

    if (
      keyLower.includes('1am') ||
      rdnsLower === 'com.midnight.1am' ||
      rdnsLower.includes('1am') ||
      nameLower.includes('1am')
    ) {
      return provider;
    }
  }

  return null;
}

/**
 * Connect to the 1AM wallet on the Midnight Preview network using the
 * Midnight DApp Connector API (v4+ connect(networkId), with legacy enable() fallback).
 */
export async function connect1AMWallet(networkId = MIDNIGHT_NETWORK_ID) {
  const wallet = find1AMWallet();

  if (!wallet) {
    throw new Error(
      '1AM wallet extension was not detected. Please install 1AM Wallet (1am.xyz) and switch it to the Preview network.'
    );
  }

  const connectedApi =
    typeof wallet.connect === 'function'
      ? await wallet.connect(networkId)
      : await wallet.enable();

  let unshieldedAddress = '';
  let shieldedAddress = '';
  let shieldedCoinPublicKey = '';

  const [unshieldedRes, shieldedRes] = await Promise.allSettled([
    typeof connectedApi?.getUnshieldedAddress === 'function'
      ? connectedApi.getUnshieldedAddress()
      : Promise.resolve(null),
    typeof connectedApi?.getShieldedAddresses === 'function'
      ? connectedApi.getShieldedAddresses()
      : Promise.resolve(null),
  ]);

  if (unshieldedRes.status === 'fulfilled' && unshieldedRes.value) {
    unshieldedAddress =
      typeof unshieldedRes.value === 'string'
        ? unshieldedRes.value
        : unshieldedRes.value.unshieldedAddress || '';
  }

  if (shieldedRes.status === 'fulfilled' && shieldedRes.value) {
    shieldedAddress = shieldedRes.value.shieldedAddress || '';
    shieldedCoinPublicKey = shieldedRes.value.shieldedCoinPublicKey || '';
  }

  // Legacy DApp Connector fallback
  if (!unshieldedAddress && !shieldedAddress && typeof connectedApi?.state === 'function') {
    const legacyState = await connectedApi.state();
    unshieldedAddress = legacyState?.address || '';
    shieldedAddress = legacyState?.shieldedAddress || '';
    shieldedCoinPublicKey = legacyState?.coinPublicKey || '';
  }

  const primaryAddress = unshieldedAddress || shieldedAddress;
  if (!primaryAddress) {
    throw new Error('Connected to 1AM wallet, but no Midnight Preview address was returned.');
  }

  const connection = {
    walletName: wallet.name || '1AM Wallet',
    networkId,
    address: primaryAddress,
    unshieldedAddress,
    shieldedAddress,
    shieldedCoinPublicKey,
  };

  saveStored1AMConnection(connection);
  return connection;
}

export function getStored1AMConnection() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStored1AMConnection(connection) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(connection));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearStored1AMConnection() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
