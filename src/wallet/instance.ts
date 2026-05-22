import NeuraiWallet, { type Wallet } from "@neuraiproject/neurai-jswallet";
import type { Network } from "./storage";

let walletPromise: Promise<Wallet> | null = null;

export async function getWallet(mnemonic: string, network: Network): Promise<Wallet> {
  if (!walletPromise) {
    walletPromise = NeuraiWallet.createInstance({ mnemonic, network });
  }
  return walletPromise;
}

export function resetWallet(): void {
  walletPromise = null;
}
