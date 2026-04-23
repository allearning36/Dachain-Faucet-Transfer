const DACHAIN_PARAMS = {
    chainId: '0x5586',
    chainName: 'DAC Testnet',
    nativeCurrency: { name: 'DACC', symbol: 'DACC', decimals: 18 },
    rpcUrls: ['https://rpctest.dachain.tech'], 
    blockExplorerUrls: ['https://exptest.dachain.tech']
};

let signer;
let provider;

async function connectWallet() {
    if (window.ethereum) {
        try {
            await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [DACHAIN_PARAMS] });
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            document.getElementById('walletAddress').innerText = "CONNECTED: " + accounts[0].substring(0,6) + "..." + accounts[0].substring(38);
            document.getElementById('connectBtn').innerText = "SECURED ✅";
            provider = new ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            updateBalance(accounts[0]);
        } catch (error) { console.error("Login Error", error); }
    } else { alert("Wallet not found!"); }
}

async function updateBalance(account) {
    const balance = await provider.getBalance(account);
    document.getElementById('userBalance').innerText = ethers.utils.formatEther(balance).substring(0, 6);
}

function setAmount(val) {
    document.getElementById('amount').value = val;
}

function generateRandomAddress() {
    const chars = "0123456789abcdef";
    let addr = "0x";
    for (let i = 0; i < 40; i++) {
        addr += chars[Math.floor(Math.random() * 16)];
    }
    document.getElementById('address').value = addr;
}

async function sendTransaction() {
    const recipient = document.getElementById('address').value;
    const amount = document.getElementById('amount').value;
    const statusDiv = document.getElementById('txStatus');

    if (!signer) { alert("Connect Wallet First!"); return; }
    if (!ethers.utils.isAddress(recipient)) { alert("Invalid Address!"); return; }

    statusDiv.innerHTML = "<span style='color: orange;'>Processing...</span>";

    try {
        const tx = { 
            to: recipient, 
            value: ethers.utils.parseEther(amount.toString()) 
        };
        const transaction = await signer.sendTransaction(tx);
        
        // Template literal fixed here (No more 6 errors)
        const explorerUrl = "https://exptest.dachain.tech/tx/" + transaction.hash;
        statusDiv.innerHTML = "<span style='color: #2e7d32;'>Send Success: </span><a href='" + explorerUrl + "' target='_blank' style='color: #2e7d32; font-weight: bold; text-decoration: underline;'>Transaction Hash</a>";
        
        setTimeout(async () => {
            const addr = await signer.getAddress();
            updateBalance(addr);
        }, 5000);
    } catch (error) {
        statusDiv.innerHTML = "<span style='color: red;'>Failed! Transaction Rejected or Error.</span>";
        console.error(error);
    }
}

// Button listeners initialization
document.addEventListener('DOMContentLoaded', () => {
    const connectBtn = document.getElementById('connectBtn');
    const sendBtn = document.getElementById('sendBtn');
    const randomBtn = document.getElementById('randomBtn');
    const btn001 = document.getElementById('btn001');
    const btn005 = document.getElementById('btn005');
    const btn100 = document.getElementById('btn100');

    if(connectBtn) connectBtn.onclick = connectWallet;
    if(sendBtn) sendBtn.onclick = sendTransaction;
    if(randomBtn) randomBtn.onclick = generateRandomAddress;
    if(btn001) btn001.onclick = () => setAmount(0.01);
    if(btn005) btn005.onclick = () => setAmount(0.05);
    if(btn100) btn100.onclick = () => setAmount(1.0);
});