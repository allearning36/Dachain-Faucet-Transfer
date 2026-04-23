const DACHAIN_PARAMS = {
    chainId: '21894', // 21894 in Hex
    chainName: 'DAC Testnet',
    nativeCurrency: {
        name: 'DACC',
        symbol: 'DACC',
        decimals: 18
    },
    rpcUrls: ['https://rpctest.dachain.tech'], 
    blockExplorerUrls: ['https://exptest.dachain.tech/']
};

let signer;
let provider;

async function connectWallet() {
    if (window.ethereum) {
        try {
            // নেটওয়ার্ক অটোমেটিক মেটামাস্কে অ্যাড করার লজিক
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [DACHAIN_PARAMS]
                });
            } catch (addError) {
                console.error("Network add error", addError);
            }

            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            document.getElementById('walletAddress').innerText = accounts[0].substring(0,6) + "..." + accounts[0].substring(38);
            document.getElementById('walletStatus').innerText = "CONNECTED";
            document.getElementById('connectBtn').innerText = "SECURED ✅";
            
            provider = new ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            updateBalance(accounts[0]);
        } catch (error) {
            console.error("Connection failed", error);
        }
    } else {
        alert("Please Install MetaMask!");
    }
}

async function updateBalance(account) {
    try {
        const balance = await provider.getBalance(account);
        document.getElementById('userBalance').innerText = ethers.utils.formatEther(balance).substring(0, 6);
    } catch (e) {
        console.error("Balance fetch error", e);
    }
}

function setAmount(val, btnId) {
    document.getElementById('amount').value = val;
    document.querySelectorAll('.chip').forEach(btn => btn.classList.remove('active'));
    document.getElementById(btnId).classList.add('active');
}

async function sendTransaction() {
    const statusDiv = document.getElementById('txStatus');
    const recipient = document.getElementById('address').value;
    const amount = document.getElementById('amount').value;

    if (!signer) return alert("Please Connect Wallet!");
    if (!ethers.utils.isAddress(recipient)) return alert("Invalid Address!");

    statusDiv.innerHTML = "<span style='color: orange;'>Processing...</span>";

    try {
        const tx = await signer.sendTransaction({
            to: recipient,
            value: ethers.utils.parseEther(amount.toString())
        });
        
        // ট্রানজেকশন সফল হলে আপনার এক্সপ্লোরার লিঙ্কসহ মেসেজ
        const explorerUrl = "https://exptest.dachain.tech/tx/" + tx.hash; 
        statusDiv.innerHTML = "<span style='color: green; font-weight: bold;'>Sent Success!</span><br>" + 
                             "<a href='" + explorerUrl + "' target='_blank' style='color: #b8860b; text-decoration: underline; font-size: 11px;'>View on Explorer</a>";
        
        // ৫ সেকেন্ড পর ব্যালেন্স আপডেট
        setTimeout(() => {
            signer.getAddress().then(addr => updateBalance(addr));
        }, 5000);

    } catch (err) {
        statusDiv.innerHTML = "<span style='color: red;'>Failed! Transaction Rejected.</span>";
        console.error(err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('connectBtn').onclick = connectWallet;
    document.getElementById('sendBtn').onclick = sendTransaction;
    document.getElementById('btn001').onclick = () => setAmount(0.01, 'btn001');
    document.getElementById('btn005').onclick = () => setAmount(0.05, 'btn005');
    document.getElementById('btn100').onclick = () => setAmount(1.0, 'btn100');
    document.getElementById('randomBtn').onclick = () => {
        const rand = "0x" + Array.from({length: 40}, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join('');
        document.getElementById('address').value = rand;
    };
});
