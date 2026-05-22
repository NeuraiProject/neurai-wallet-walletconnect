export const NEURAI_CAIP2_MAINNET = "bip122:00000044d33c0c0ba019be5c02497304" as const;

// Reserved for when the testnet chainId is finalized.
export const NEURAI_CAIP2_TESTNET = "" as const;

export const SUPPORTED_METHODS = [
  "getAccountAddresses",
  "signPsbt",
  "signMessage",
  "sendTransfer",
] as const;

export type SupportedMethod = (typeof SUPPORTED_METHODS)[number];

export const SUPPORTED_EVENTS = ["bip122_addressesChanged"] as const;
