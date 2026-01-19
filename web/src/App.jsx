import { useState } from "react";
import { ethers } from "ethers";
import DriveAbi from "./abi/Drive.json";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export default function App() {
  const [account, setAccount] = useState("");
  const [cid, setCid] = useState("");
  const [status, setStatus] = useState("");

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask not found. Install MetaMask first.");
      return;
    }
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAccount(accounts[0]);
    setStatus("Wallet connected ✅");
  };

  const uploadCid = async () => {
    if (!cid) return alert("Enter a CID first");
    if (!window.ethereum) return alert("MetaMask not found");

    setStatus("Sending transaction...");

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, DriveAbi.abi, signer);

    const tx = await contract.upload(cid, "demo-name", "demo-type");
    await tx.wait();

    setStatus("CID stored on blockchain ✅");
    setCid("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Decentralised Database (Local)</h2>

      <button onClick={connectWallet}>
        {account ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}` : "Connect MetaMask"}
      </button>

      <hr />

      <p><b>Contract:</b> {CONTRACT_ADDRESS}</p>

      <h3>Save CID on blockchain</h3>
      <input
        value={cid}
        onChange={(e) => setCid(e.target.value)}
        placeholder="Enter an IPFS CID (for now type any text)"
        style={{ width: 420, padding: 8 }}
      />
      <div style={{ marginTop: 10 }}>
        <button onClick={uploadCid}>Save CID</button>
      </div>

      {status && <p style={{ marginTop: 12 }}>{status}</p>}
    </div>
  );
}
