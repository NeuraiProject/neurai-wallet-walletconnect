import type { Wallet } from "@neuraiproject/neurai-jswallet";
import type { SessionTypes } from "@walletconnect/types";
import { NEURAI_CAIP2_MAINNET, SUPPORTED_EVENTS, SUPPORTED_METHODS } from "./constants";

export interface NeuraiAddressEntry {
  address: string;
  publicKey: string;
  path: string;
  intention?: "payment";
}

export function chainIdFor(network: string): string {
  if (network === "xna") return NEURAI_CAIP2_MAINNET;
  throw new Error(`No CAIP-2 chainId configured for network: ${network}`);
}

export function listAddresses(wallet: Wallet): NeuraiAddressEntry[] {
  return wallet.getAddressObjects().map((obj) => ({
    address: obj.address,
    publicKey: obj.publicKey ?? "",
    path: obj.path,
    intention: "payment" as const,
  }));
}

export function buildSessionNamespaces(
  wallet: Wallet,
  network: string,
): SessionTypes.Namespaces {
  const chainId = chainIdFor(network);
  const addresses = listAddresses(wallet);
  return {
    bip122: {
      chains: [chainId],
      accounts: addresses.map((a) => `${chainId}:${a.address}`),
      methods: [...SUPPORTED_METHODS],
      events: [...SUPPORTED_EVENTS],
    },
  };
}

export function buildSessionProperties(wallet: Wallet): Record<string, string> {
  const addresses = listAddresses(wallet);
  return {
    bip122_getAccountAddresses: JSON.stringify(addresses),
  };
}
