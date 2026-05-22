# Neurai Reference Wallet (WalletConnect v2 adapter)

Thin adapter that bridges **WalletConnect v2 WalletKit** with **`@neuraiproject/neurai-jswallet`**, implementing the 4 standard `bip122` methods defined by the [Neurai WalletConnect spec](https://github.com/NeuraiProject/neurai-walletconnect-spec).

**Purpose**: provide the wallet side needed to validate the dApp demo and the spec end-to-end. Not a production wallet — mnemonic is stored unencrypted in `localStorage`.

## Methods supported

| Method | Status | Implementation |
| --- | --- | --- |
| `getAccountAddresses` | ✅ | `wallet.getAddressObjects()` |
| `signMessage` | ✅ | `@neuraiproject/neurai-message` (Neurai magic string) |
| `sendTransfer` | ✅ | `wallet.createTransaction()` + `sendRawTransaction()` |
| `signPsbt` | ⛔ (MVP scope) | Returns RPC error 4200. Requires bitcoinjs-lib with Neurai params or `@neuraiproject/neurai-sign-transaction` integration |

## Running

```bash
npm install
cp .env.example .env
# edit .env and set VITE_REOWN_PROJECT_ID (https://dashboard.reown.com)
npm run dev
```

Then:

1. Open the dev URL in a browser
2. Generate or paste a mnemonic, choose network (testnet recommended)
3. Open the dApp demo in another tab (or any other WC dApp), copy its pairing URI
4. Paste the `wc:…` URI into the **Connect dApp** field
5. Approve the session proposal in the modal
6. Use the dApp to trigger `getAccountAddresses`, `signMessage`, or `sendTransfer`

## File layout

| Path | Purpose |
| --- | --- |
| [src/wallet/storage.ts](src/wallet/storage.ts) | Mnemonic + network persistence in localStorage |
| [src/wallet/instance.ts](src/wallet/instance.ts) | Singleton wrapper around `NeuraiWallet.createInstance` |
| [src/wallet/signMessage.ts](src/wallet/signMessage.ts) | Wraps `@neuraiproject/neurai-message` with the right private key from the wallet |
| [src/walletconnect/constants.ts](src/walletconnect/constants.ts) | CAIP-2, supported methods/events |
| [src/walletconnect/walletKit.ts](src/walletconnect/walletKit.ts) | WalletKit (Web3Wallet) init + `pair()` helper |
| [src/walletconnect/namespaces.ts](src/walletconnect/namespaces.ts) | Builds `sessionNamespaces` and `sessionProperties.bip122_getAccountAddresses` |
| [src/walletconnect/handlers.ts](src/walletconnect/handlers.ts) | Method router with approval gating |
| [src/ui/Setup.tsx](src/ui/Setup.tsx) | Mnemonic generate / restore screen |
| [src/ui/WalletView.tsx](src/ui/WalletView.tsx) | Address, balance, pair-URI input |
| [src/ui/ApprovalModal.tsx](src/ui/ApprovalModal.tsx) | Generic approve/reject modal |
| [src/App.tsx](src/App.tsx) | Wires WalletKit events to the UI and the handlers |

## Limitations of this skeleton

- **`signPsbt` not implemented**: needs PSBT decoding/signing with Neurai network params. Out of MVP scope.
- **No address rotation**: shows only the first address from the wallet. Real wallets should rotate `receiveAddress` per session.
- **No `bip122_addressesChanged` emission**: would fire when the user creates a new receive address; the skeleton uses a static address list.
- **Plaintext mnemonic in localStorage**: matches the existing `neurai-webwallet` pattern for the reference, but a real wallet must encrypt with a passphrase.
- **No QR scanner**: pairing URI is pasted manually. QR scan can be added later with `@yudiel/react-qr-scanner` (used by `neurai-webwallet`).

## Reference

- Spec: https://github.com/NeuraiProject/neurai-walletconnect-spec
- dApp demo: https://github.com/NeuraiProject/neurai-dapp-demo
- WalletKit docs: https://docs.reown.com/walletkit/overview
- neurai-jswallet: https://github.com/NeuraiProject/neurai-jswallet
