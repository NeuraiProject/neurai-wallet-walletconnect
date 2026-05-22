import { Core } from "@walletconnect/core";
import { Web3Wallet, type IWeb3Wallet } from "@walletconnect/web3wallet";

let walletKitPromise: Promise<IWeb3Wallet> | null = null;

export function getWalletKit(): Promise<IWeb3Wallet> {
  if (walletKitPromise) return walletKitPromise;

  const projectId = import.meta.env.VITE_REOWN_PROJECT_ID;
  if (!projectId) {
    throw new Error("Missing VITE_REOWN_PROJECT_ID. Copy .env.example to .env and set it.");
  }

  const core = new Core({ projectId });
  walletKitPromise = Web3Wallet.init({
    core,
    metadata: {
      name: "Neurai Reference Wallet",
      description: "Reference wallet implementing the bip122 WalletConnect spec for Neurai (XNA).",
      url: window.location.origin,
      icons: [`${window.location.origin}/neurai-logo.svg`],
    },
  });
  return walletKitPromise;
}

export async function pair(uri: string): Promise<void> {
  const kit = await getWalletKit();
  await kit.pair({ uri });
}
