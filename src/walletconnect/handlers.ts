import type { Wallet } from "@neuraiproject/neurai-jswallet";
import { signMessage } from "../wallet/signMessage";
import { listAddresses } from "./namespaces";

export interface SendTransferParams {
  account: string;
  recipientAddress: string;
  amount: string;
  memo?: string;
  changeAddress?: string;
}

export interface SignMessageParams {
  account: string;
  address: string;
  message: string;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: string;
}

export class RpcError extends Error {
  code: number;
  data?: string;
  constructor(code: number, message: string, data?: string) {
    super(message);
    this.code = code;
    this.data = data;
  }
  toJSON(): JsonRpcError {
    return { code: this.code, message: this.message, data: this.data };
  }
}

const SATS_PER_XNA = 100_000_000n;

function satsStringToXna(sats: string): number {
  const big = BigInt(sats);
  const whole = big / SATS_PER_XNA;
  const frac = big % SATS_PER_XNA;
  return Number(whole) + Number(frac) / Number(SATS_PER_XNA);
}

export interface MethodContext {
  wallet: Wallet;
  approve: (description: string) => Promise<boolean>;
}

export async function handleGetAccountAddresses(ctx: MethodContext) {
  return listAddresses(ctx.wallet);
}

export async function handleSignMessage(ctx: MethodContext, params: SignMessageParams) {
  const approved = await ctx.approve(`Sign message:\n\n"${params.message}"\n\nwith ${params.address}`);
  if (!approved) throw new RpcError(4001, "User rejected the request");

  const signature = signMessage(ctx.wallet, params.address, params.message);
  return { signature };
}

export async function handleSendTransfer(ctx: MethodContext, params: SendTransferParams) {
  const amountXna = satsStringToXna(params.amount);
  const approved = await ctx.approve(
    `Send ${amountXna} XNA to ${params.recipientAddress}${params.memo ? `\nMemo: ${params.memo}` : ""}`,
  );
  if (!approved) throw new RpcError(4001, "User rejected the request");

  const tx = await ctx.wallet.createTransaction({
    toAddress: params.recipientAddress,
    amount: amountXna,
    changeAddress: params.changeAddress,
    memo: params.memo,
  });
  const txid = await ctx.wallet.sendRawTransaction(tx.rawTransaction);
  return { txid };
}

export async function handleSignPsbt(_ctx: MethodContext, _params: unknown) {
  // PSBT signing is out of MVP scope. Requires bitcoinjs-lib with Neurai params
  // or @neuraiproject/neurai-sign-transaction integration to decode arbitrary
  // PSBTs built by external dApps.
  throw new RpcError(4200, "signPsbt is not implemented in this reference wallet (MVP scope)");
}

export interface SessionRequestPayload {
  method: string;
  params: unknown;
}

export async function dispatch(ctx: MethodContext, payload: SessionRequestPayload) {
  switch (payload.method) {
    case "getAccountAddresses":
      return handleGetAccountAddresses(ctx);
    case "signMessage":
      return handleSignMessage(ctx, payload.params as SignMessageParams);
    case "sendTransfer":
      return handleSendTransfer(ctx, payload.params as SendTransferParams);
    case "signPsbt":
      return handleSignPsbt(ctx, payload.params);
    default:
      throw new RpcError(4001, `Unsupported method: ${payload.method}`);
  }
}
