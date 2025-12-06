// CONFIGURACIÓN Y CONSTANTES
// CONSTANTES DE RED (SEPOLIA)
const SEPOLIA_CHAIN_ID = '0xaa36a7';
const SEPOLIA_NETWORK_DETAILS = {
    chainId: SEPOLIA_CHAIN_ID,
    chainName: 'Sepolia',
    nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://sepolia.infura.io/v3/'],
    blockExplorerUrls: ['https://sepolia.etherscan.io/']
};

// CONTRATO DE LA TIENDA (NFTs)
const NFT_ADDRESS = "0xDC88f7B3Cab2f073a270422C0A2447EF08A09559";

// CONTRATO DE LA BILLETERA (NUEVO - 50/50)
const WALLET_ADDRESS = "0x548a7d3762e4fd4cCaC922bf4A73705f843347E3";

// JWT de Pinata
const PINATA_JWT = "6896430b716f303febe4";

// ABI DEL NFT (Solo funciones de la tienda)
const NFT_ABI = [
    "function buyNFT(string memory _tokenURI) public payable returns (uint256)",
    "function safeMint(address to, string memory uri) public",
    "function withdraw() public"
];

// ABI DE LA BILLETERA 
const WALLET_ABI = [
    "function releasePayments() external",
    "function deposit() public payable"
];

// Catálogo
const CATALOGO = [
    {
        id: 0,
        name: "Jin Iron",
        price: "0.001",
        image: "images/MagneticKnights-NFT-Jin_Iron.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmRyurqGCaXuenhx1qgzwiXWpy9kyB4VEEk4DCDAFM5Zd9"
    },
    {
        id: 1,
        name: "Lu Bu",
        price: "0.002",
        image: "images/MagneticKnights-NFT-Lu_Bu.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmaLHpHWS9eVDgTPrXRnQWEhnpBuFrJNJU1HLAT9EpcK1q"
    },
    {
        id: 2,
        name: "Caballero Cruzado",
        price: "0.0015",
        image: "images/MagneticKnights-NFT-CaballeroCruzado.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmQPqj2vsgsMMvQHhzB63Np3Yfihn1XzMP88mxtfyDDp9e"
    },
    {
        id: 3,
        name: "Guerrero Espartano",
        price: "0.003",
        image: "images/MagneticKnights-NFT-GuerroEspartano.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmVpZKSMTEzmvMPA61F4oJ6MhhYQD9zPvU3N68AtU2d4kn"
    },
    {
        id: 4,
        name: "General Yue",
        price: "0.003",
        image: "images/MagneticKnights-NFT-General_Yue.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmSSe8Hf19w1uj5USr9qQDdEfc19FriSjZZBMfhjiejqLR"
    },
    {
        id: 5,
        name: "Jin Wu Shu",
        price: "0.003",
        image: "images/MagneticKnights-NFT-Jin_Wu_Shu.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmTr8ixryvU3SLyADx5PjfxSipugQCkSi8TpJ2ZgmqUyFY"
    },
    {
        id: 6,
        name: "Ling Chong",
        price: "0.003",
        image: "images/MagneticKnights-NFT-Ling_Chong.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmRF2snF5gmtFMMoaVi6EHowD4gV7UDCVvDQwmXbaPP5PZ"
    },
    {
        id: 7,
        name: "Montaña Negra Yue",
        price: "0.003",
        image: "images/MagneticKnights-NFT-Montaña_Negra_Yue.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmWCu5Y3xvxphvm7UB5svBCS5tGKeCfcPcZePa8UcEBoKW"
    },
    {
        id: 8,
        name: "Nuevo Cruzado",
        price: "0.003",
        image: "images/MagneticKnights-NFT-NuevoCruzado.png",
        uri: "https://gateway.pinata.cloud/ipfs/QmdaZH2w6pSgUsZqjm2tzqw94DJPcPum5JVZbYPpjiCJ2o"
    }
];

// Variables globales separadas para evitar conflictos
let provider, signer, currentAccount;
let nftContract;
let walletContract;

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    setupModalListeners();

    // El enlace de Etherscan mostrará la BILLETERA 
    const linkContract = document.getElementById('linkContract');
    if (linkContract) {
        linkContract.href = `https://sepolia.etherscan.io/address/${NFT_ADDRESS}`;
        linkContract.title = `Ver Billetera ${NFT_ADDRESS}`;
    }
});

// CONEXIÓN WALLET 
async function connectWallet() {
    if (!window.ethereum) {
        mostrarError('¡Necesitas instalar MetaMask!');
        return;
    }

    try {
        provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = provider.getSigner();
        currentAccount = await signer.getAddress();

        // LÓGICA DE CAMBIO DE RED 
        const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });

        if (currentChainId !== SEPOLIA_CHAIN_ID) {
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: SEPOLIA_CHAIN_ID }],
                });
            } catch (switchError) {
                if (switchError.code === 4902) {
                    try {
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [SEPOLIA_NETWORK_DETAILS],
                        });
                    } catch (addError) {
                        mostrarError("No se pudo agregar Sepolia.");
                        return;
                    }
                } else {
                    mostrarError("Debes usar la red Sepolia.");
                    return;
                }
            }
        }

        // UI Update
        const shortAddress = `${currentAccount.slice(0, 6)}...${currentAccount.slice(-4)}`;
        const btnHeader = document.getElementById("connectWalletHeader");
        btnHeader.innerText = "Conectado";
        btnHeader.style.background = "#e67e22";
        document.getElementById("walletAddress").innerText = shortAddress;

        // Inicializacion de los contratos por separado
        nftContract = new ethers.Contract(NFT_ADDRESS, NFT_ABI, signer);
        walletContract = new ethers.Contract(WALLET_ADDRESS, WALLET_ABI, signer);

        console.log("Wallet conectada. Sistema híbrido (NFT + Wallet) listo.");

    } catch (error) {
        console.error("Error conectando wallet:", error);
    }
}
document.getElementById("connectWalletHeader").onclick = connectWallet;

// LÓGICA DE COMPRA 
function loadProducts() {
    const contenedor = document.getElementById("contenedor-productos");
    if (!contenedor) return;
    contenedor.innerHTML = '';

    CATALOGO.forEach((p, index) => {
        const article = document.createElement('article');
        article.className = "productos-card";
        article.innerHTML = `
            <div class="contenido-imagen">
                <img src="${p.image}" alt="${p.name}">
            </div>
            <div class="info-producto">
                <h3>${p.name}</h3>
                <p class="precio"><span class="precio-actual">${p.price} ETH</span></p>
                <button class="btn-action" onclick="buyProduct(${index})">
                    <i class="fa-brands fa-ethereum"></i> Comprar
                </button>
            </div>
        `;
        contenedor.appendChild(article);
    });
}

async function buyProduct(index) {
    if (!currentAccount || !nftContract) {
        mostrarError("Conecta tu Wallet primero");
        return;
    }

    const producto = CATALOGO[index];
    const precioWei = ethers.utils.parseEther(producto.price);
    const btn = document.querySelectorAll('.btn-action')[index];
    const textoOriginal = btn.innerHTML;

    try {
        btn.innerText = "Enviando...";
        btn.disabled = true;

        // Usamos el contrato de NFTs
        const tx = await nftContract.buyNFT(producto.uri, {
            value: precioWei,
            gasLimit: 500000
        });

        console.log("Transacción enviada:", tx.hash);
        btn.innerText = "Minando...";
        await tx.wait();

        mostrarExito(`¡COMPRA EXITOSA!`, `Has adquirido a: ${producto.name}`);
        btn.innerText = "¡Comprado!";
        btn.disabled = false;

    } catch (error) {
        console.error(error);
        btn.innerHTML = textoOriginal;
        btn.disabled = false;
        mostrarError("Error: " + (error.reason || error.message));
    }
}

// NUEVA LÓGICA: CREAR NFT
function setupModalListeners() {
    const modal = document.getElementById('modalNFT');
    const btnAbrir = document.getElementById('btnAbrirModal');
    const btnCerrar = document.getElementById('btnCerrarModal');
    const formMint = document.getElementById('formMint');
    const fileInput = document.getElementById('nftFile');
    const preview = document.getElementById('previewImg');

    if (btnAbrir) btnAbrir.addEventListener('click', (e) => { e.preventDefault(); modal.style.display = 'flex'; });
    if (btnCerrar) btnCerrar.addEventListener('click', () => { modal.style.display = 'none'; });
    window.addEventListener('click', (e) => { if (e.target == modal) modal.style.display = 'none'; });

    if (fileInput && preview) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function (ev) { preview.src = ev.target.result; preview.style.display = 'block'; }
                reader.readAsDataURL(file);
            }
        });
    }

    if (formMint) {
        formMint.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nombre = document.getElementById('nftName').value;
            const file = fileInput.files[0];

            if (!file) { mostrarError("Selecciona una imagen"); return; }
            if (!currentAccount) { mostrarError("Conecta tu Wallet"); return; }

            try {
                mostrarCarga("Subiendo a IPFS...");
                const ipfsUrl = await subirAPinata(file);

                mostrarCarga("Creando NFT en Blockchain...");
                // Usamos el contrato de NFTs
                const tx = await nftContract.safeMint(currentAccount, ipfsUrl);
                await tx.wait();

                modal.style.display = 'none';
                formMint.reset();
                preview.style.display = 'none';

                Swal.fire({
                    icon: 'success', title: '¡NFT Creado!',
                    imageUrl: ipfsUrl, imageWidth: 200,
                    background: '#000', color: '#fff'
                });

                agregarAlCatalogoVisual(nombre, ipfsUrl);

            } catch (error) {
                mostrarError(error.message || "Error desconocido");
            }
        });
    }
}

async function subirAPinata(file) {
    if (PINATA_JWT.includes("AQUI_TU_JWT")) throw new Error("Falta configurar el JWT de Pinata en app.js");

    const formData = new FormData();
    formData.append('file', file);
    const metadata = JSON.stringify({ name: file.name });
    formData.append('pinataMetadata', metadata);
    const options = JSON.stringify({ cidVersion: 0 });
    formData.append('pinataOptions', options);

    const res = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${PINATA_JWT}` },
        body: formData
    });
    const resData = await res.json();
    if (!res.ok) throw new Error("Fallo Pinata: " + resData.error);
    return `https://gateway.pinata.cloud/ipfs/${resData.IpfsHash}`;
}

function agregarAlCatalogoVisual(nombre, imagen) {
    const contenedor = document.getElementById("contenedor-productos");
    const article = document.createElement('article');
    article.className = "productos-card";
    article.style.border = "2px solid #e67e22";
    article.innerHTML = `
        <div class="contenido-imagen"><img src="${imagen}" alt="${nombre}"></div>
        <div class="info-producto">
            <h3>${nombre}</h3>
            <p class="precio"><span class="precio-actual">MINTED</span></p>
            <button class="btn-action" disabled style="background:#333; color:#888;">En tu wallet</button>
        </div>
    `;
    contenedor.prepend(article);
}

// FUNCIONES ADMIN 
// VER FONDOS 
const btnVerFondos = document.getElementById('btnVerFondos');
if (btnVerFondos) {
    btnVerFondos.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!provider) { mostrarError("Conecta tu Wallet."); return; }

        try {
            const balanceWei = await provider.getBalance(NFT_ADDRESS);
            const balanceEth = ethers.utils.formatEther(balanceWei);

            Swal.fire({
                title: 'Ganancias por Ventas',
                html: `
                    <p>Dinero acumulado en la Tienda de NFTs:</p>
                    <h2 style="color: #e67e22; font-size: 2.5rem;">${balanceEth} ETH</h2>
                    <p style="font-size: 0.9em; color: #aaa;">
                       Dirección: ${NFT_ADDRESS.slice(0, 6)}...${NFT_ADDRESS.slice(-4)}
                    </p>
                `,
                background: '#000', color: '#fff', confirmButtonColor: '#e67e22'
            });
        } catch (error) {
            console.error(error);
            mostrarError("No se pudo obtener el balance.");
        }
    });
}

// LIBERAR FONDOS 
const btnLiberar = document.getElementById('btnLiberarFondos');

if (btnLiberar) {
    btnLiberar.addEventListener('click', async (e) => {
        e.preventDefault();

        if (!walletContract || !nftContract) {
            mostrarError("Conecta tu Wallet primero.");
            return;
        }

        const confirmacion = await Swal.fire({
            title: '¿Iniciar Reparto Completo?',
            html: `
                <div style="text-align: left; font-size: 0.9em;">
                    <p>Se ejecutarán 3 pasos:</p>
                    <ol>
                        <li><b>Retirar</b> dinero de la Tienda (NFT) a tu wallet.</li>
                        <li><b>Depositar</b> en la Caja Fuerte (Wallet).</li>
                        <li><b>Repartir</b> 50/50 entre dueños.</li>
                    </ol>
                    <p style="color: #e67e22; font-weight:bold;">Acepta las 3 transacciones en MetaMask.</p>
                </div>
            `,
            icon: 'info',
            showCancelButton: true,
            confirmButtonColor: '#e67e22',
            cancelButtonColor: '#d33',
            confirmButtonText: '¡Dale!',
            background: '#000', color: '#fff'
        });

        if (confirmacion.isConfirmed) {
            try {
                // PASO PREVIO: Ver saldo
                const balanceTienda = await provider.getBalance(NFT_ADDRESS);

                if (balanceTienda.gt(0)) {

                    // --- PASO 1: RETIRAR DE LA TIENDA ---
                    mostrarCarga("PASO 1/3: Retirando ganancias de la Tienda...");
                    const tx1 = await nftContract.withdraw();
                    await tx1.wait();

                    // --- PASO 2: DEPOSITAR EN LA WALLET (CORREGIDO) ---
                    mostrarCarga("PASO 2/3: Moviendo fondos a la Caja Fuerte...");

                    // CAMBIO AQUÍ: Usamos .deposit() en lugar de sendTransaction
                    // Esto llama a la función "deposit" de tu contrato Wallet.sol
                    const tx2 = await walletContract.deposit({
                        value: balanceTienda
                    });
                    await tx2.wait();
                }

                // --- PASO 3: REPARTIR 50/50 ---
                mostrarCarga("PASO 3/3: Ejecutando división 50/50...");

                // Verificamos si llegó el dinero
                const balanceWallet = await provider.getBalance(WALLET_ADDRESS);
                if (balanceWallet.eq(0)) {
                    throw new Error("No hay fondos en la Wallet para repartir.");
                }

                const tx3 = await walletContract.releasePayments();
                await tx3.wait();

                mostrarExito("¡Misión Cumplida!", "Todos los fondos han sido repartidos.");

            } catch (error) {
                console.error(error);
                mostrarError("Proceso detenido: " + (error.reason || error.message));
            }
        }
    });
}

// UTILIDADES
function mostrarError(mensaje) {
    Swal.fire({
        icon: 'error',
        title: '¡Ups!',
        text: mensaje,
        confirmButtonColor: '#d33',
        background: '#000',
        color: '#fff'
    });
}
function mostrarExito(titulo, mensaje) {
    Swal.fire({
        icon: 'success',
        title: titulo,
        text: mensaje,
        confirmButtonColor: '#e67e22',
        background: '#000',
        color: '#fff'
    });
}
function mostrarCarga(mensaje) {
    Swal.fire({
        title: 'Procesando...',
        text: mensaje,
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        },
        background: '#000',
        color: '#fff'
    });
}