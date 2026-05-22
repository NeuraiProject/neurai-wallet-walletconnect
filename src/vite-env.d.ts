/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_REOWN_PROJECT_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "@neuraiproject/neurai-message/browser" {
  export function sign(message: string, privateKey: Uint8Array | Buffer): string;
  export function verify(message: string, address: string, signature: string): boolean;
}

declare module "@neuraiproject/neurai-jswallet" {
  export interface IAddressObject {
    address: string;
    path: string;
    privateKey: string;
    WIF: string;
    publicKey?: string;
  }

  export interface ISendOptions {
    toAddress: string;
    amount: number;
    assetName?: string;
    fromAddress?: string;
    changeAddress?: string;
    memo?: string;
  }

  export interface ISendResult {
    rawTransaction: string;
    debug?: { fee?: number };
  }

  export class Wallet {
    baseCurrency: string;
    getAddressObjects(): IAddressObject[];
    getReceiveAddress(): Promise<string>;
    getChangeAddress(): Promise<string>;
    getBalance(): Promise<number>;
    getUTXOs(): Promise<unknown[]>;
    createTransaction(options: ISendOptions): Promise<ISendResult>;
    sendRawTransaction(raw: string): Promise<string>;
    send(options: ISendOptions): Promise<{ txid: string } & ISendResult>;
    rpc(method: string, params?: unknown[]): Promise<unknown>;
  }

  const NeuraiWallet: {
    createInstance(opts: { mnemonic: string; network?: string }): Promise<Wallet>;
  };
  export default NeuraiWallet;

  export function generateMnemonic(): string;
  export function isMnemonicValid(mnemonic: string): boolean;
}
