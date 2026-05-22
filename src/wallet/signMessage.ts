import { Buffer } from "buffer";
import { sign as messageSign } from "@neuraiproject/neurai-message/browser";
import type { Wallet } from "@neuraiproject/neurai-jswallet";

export function signMessage(wallet: Wallet, address: string, message: string): string {
  const addressObj = wallet.getAddressObjects().find((a) => a.address === address);
  if (!addressObj) {
    throw new Error(`Address not found in wallet: ${address}`);
  }
  const privateKey = Buffer.from(addressObj.privateKey, "hex");
  return messageSign(message, privateKey);
}
