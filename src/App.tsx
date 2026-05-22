import { useCallback, useEffect, useRef, useState } from "react";
import type { Wallet } from "@neuraiproject/neurai-jswallet";
import { buildApprovedNamespaces, getSdkError } from "@walletconnect/utils";
import type { IWeb3Wallet } from "@walletconnect/web3wallet";
import type { SignClientTypes } from "@walletconnect/types";
import Setup from "./ui/Setup";
import WalletView from "./ui/WalletView";
import ApprovalModal from "./ui/ApprovalModal";
import { clearWallet, loadWallet, saveWallet, type Network } from "./wallet/storage";
import { getWallet, resetWallet } from "./wallet/instance";
import { getWalletKit, pair } from "./walletconnect/walletKit";
import {
  buildSessionNamespaces,
  buildSessionProperties,
  chainIdFor,
} from "./walletconnect/namespaces";
import { dispatch, RpcError } from "./walletconnect/handlers";
import { SUPPORTED_EVENTS, SUPPORTED_METHODS } from "./walletconnect/constants";

interface PendingApproval {
  title: string;
  body: string;
  resolve: (approved: boolean) => void;
}

export default function App() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [network, setNetwork] = useState<Network | null>(null);
  const [sessionCount, setSessionCount] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [pending, setPending] = useState<PendingApproval | null>(null);
  const kitRef = useRef<IWeb3Wallet | null>(null);

  const appendLog = useCallback((line: string) => {
    setLog((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${line}`]);
  }, []);

  const askApproval = useCallback((title: string, body: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setPending({ title, body, resolve });
    });
  }, []);

  const handleSetup = useCallback(async (mnemonic: string, net: Network) => {
    saveWallet({ mnemonic, network: net });
    const w = await getWallet(mnemonic, net);
    setWallet(w);
    setNetwork(net);
    appendLog(`Wallet opened on ${net}`);
  }, [appendLog]);

  const handleLogout = useCallback(() => {
    clearWallet();
    resetWallet();
    setWallet(null);
    setNetwork(null);
    setLog([]);
    appendLog("Logged out");
  }, [appendLog]);

  useEffect(() => {
    const stored = loadWallet();
    if (stored) {
      getWallet(stored.mnemonic, stored.network).then((w) => {
        setWallet(w);
        setNetwork(stored.network);
      });
    }
  }, []);

  useEffect(() => {
    if (!wallet || !network) return;

    let mounted = true;
    let onProposal: ((args: SignClientTypes.EventArguments["session_proposal"]) => void) | null = null;
    let onRequest: ((args: SignClientTypes.EventArguments["session_request"]) => void) | null = null;
    let onDelete: (() => void) | null = null;

    (async () => {
      const kit = await getWalletKit();
      if (!mounted) return;
      kitRef.current = kit;
      setSessionCount(Object.keys(kit.getActiveSessions()).length);

      onProposal = async (proposal) => {
        const { id, params } = proposal;
        const target = chainIdFor(network);

        const collectChains = (ns?: Record<string, { chains?: string[] }>) => {
          if (!ns) return [] as string[];
          return Object.entries(ns).flatMap(([key, v]) => v.chains ?? (key.includes(":") ? [key] : []));
        };
        const allChains = [
          ...collectChains(params.requiredNamespaces),
          ...collectChains(params.optionalNamespaces),
        ];
        appendLog(`Proposal chains: [${allChains.join(", ")}]`);

        if (!allChains.includes(target)) {
          appendLog(`Rejected proposal: requested chains do not include ${target}`);
          await kit.rejectSession({ id, reason: getSdkError("UNSUPPORTED_CHAINS") });
          return;
        }

        const dappName = params.proposer.metadata.name || "Unknown dApp";
        const approved = await askApproval(
          "New session proposal",
          `${dappName} wants to connect to your Neurai wallet on ${network}.\n\nMethods: ${SUPPORTED_METHODS.join(", ")}\nEvents: ${SUPPORTED_EVENTS.join(", ")}`,
        );

        if (!approved) {
          await kit.rejectSession({ id, reason: getSdkError("USER_REJECTED") });
          appendLog(`User rejected proposal from ${dappName}`);
          return;
        }

        const namespaces = buildApprovedNamespaces({
          proposal: params,
          supportedNamespaces: {
            bip122: {
              chains: [target],
              methods: [...SUPPORTED_METHODS],
              events: [...SUPPORTED_EVENTS],
              accounts: buildSessionNamespaces(wallet, network).bip122.accounts,
            },
          },
        });

        const session = await kit.approveSession({
          id,
          namespaces,
          sessionProperties: buildSessionProperties(wallet),
        });
        setSessionCount(Object.keys(kit.getActiveSessions()).length);
        appendLog(`Approved session ${session.topic.slice(0, 10)}… for ${dappName}`);
      };

      onRequest = async (event) => {
        const { id, topic, params } = event;
        const { request } = params;
        appendLog(`session_request: ${request.method}`);
        try {
          const result = await dispatch(
            {
              wallet,
              approve: (description) => askApproval(`Approve ${request.method}`, description),
            },
            { method: request.method, params: request.params },
          );
          await kit.respondSessionRequest({
            topic,
            response: { id, jsonrpc: "2.0", result },
          });
          appendLog(`Responded to ${request.method}`);
        } catch (err) {
          const rpcErr = err instanceof RpcError ? err.toJSON() : {
            code: 5000,
            message: (err as Error).message ?? "Internal error",
          };
          await kit.respondSessionRequest({
            topic,
            response: { id, jsonrpc: "2.0", error: rpcErr },
          });
          appendLog(`Error in ${request.method}: ${rpcErr.message}`);
        }
      };

      onDelete = () => {
        setSessionCount(Object.keys(kit.getActiveSessions()).length);
        appendLog("session_delete");
      };

      kit.on("session_proposal", onProposal);
      kit.on("session_request", onRequest);
      kit.on("session_delete", onDelete);
    })();

    return () => {
      mounted = false;
      const kit = kitRef.current;
      if (!kit) return;
      if (onProposal) kit.off("session_proposal", onProposal);
      if (onRequest) kit.off("session_request", onRequest);
      if (onDelete) kit.off("session_delete", onDelete);
    };
  }, [wallet, network, appendLog, askApproval]);

  const handleConnect = useCallback(async (uri: string) => {
    try {
      await pair(uri);
      appendLog(`Paired with URI ${uri.slice(0, 24)}…`);
    } catch (err) {
      appendLog(`Pair error: ${(err as Error).message}`);
    }
  }, [appendLog]);

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <h1>Neurai Reference Wallet</h1>
        <p style={styles.subtitle}>WalletConnect v2 — bip122 adapter</p>
      </header>

      {!wallet || !network ? (
        <Setup onCreate={handleSetup} />
      ) : (
        <WalletView
          wallet={wallet}
          network={network}
          onConnect={handleConnect}
          onLogout={handleLogout}
          sessions={sessionCount}
          log={log}
        />
      )}

      <ApprovalModal
        open={pending !== null}
        title={pending?.title ?? ""}
        body={pending?.body ?? ""}
        onApprove={() => {
          pending?.resolve(true);
          setPending(null);
        }}
        onReject={() => {
          pending?.resolve(false);
          setPending(null);
        }}
      />
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: { maxWidth: 720, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" },
  header: { marginBottom: 24 },
  subtitle: { color: "#888", marginTop: 4 },
};
