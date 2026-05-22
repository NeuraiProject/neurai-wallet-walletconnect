const KEY_MNEMONIC = "neurai-wc-wallet:mnemonic";
const KEY_NETWORK = "neurai-wc-wallet:network";

export type Network = "xna" | "xna-test";

export interface StoredWallet {
  mnemonic: string;
  network: Network;
}

export function loadWallet(): StoredWallet | null {
  const mnemonic = localStorage.getItem(KEY_MNEMONIC);
  const network = localStorage.getItem(KEY_NETWORK) as Network | null;
  if (!mnemonic || !network) return null;
  return { mnemonic, network };
}

export function saveWallet(data: StoredWallet): void {
  localStorage.setItem(KEY_MNEMONIC, data.mnemonic);
  localStorage.setItem(KEY_NETWORK, data.network);
}

export function clearWallet(): void {
  localStorage.removeItem(KEY_MNEMONIC);
  localStorage.removeItem(KEY_NETWORK);
}
