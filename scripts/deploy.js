const { ethers } = require("hardhat");

async function main() {
    // const [deployer] = await ethers.getSigners();
    // console.log("Desplegando contratos con la cuenta:", deployer.address);

    // // DESPLIEGUE DEL NFT 
    // // Asegúrate que "NFTClase" sea el nombre exacto DENTRO de tu archivo .sol
    // const NFTFactory = await ethers.getContractFactory("MagneticKnights");
    // const nft = await NFTFactory.deploy(); // Aquí sí lo sube a la red
    // await nft.deployed();
    // console.log("NFT Contract Address:", nft.address);

    // DESPLIEGUE DE LA WALLET (MULTISIG) ---
    const owners = [
        "0x0e3EDA76178363fcA64bD4129FDEF278ee2fa195",
        "0x1f77dA4b01631BAE61Ab37CfcAaD0Bc9FaA547d7"
    ];
    const partes = ["50", "50"]; // Asegúrate que tu contrato acepte strings, si no, usa números [70, 30]
    const requiredApprovals = 2;

    const WalletFactory = await ethers.getContractFactory("MultiSignPaymentWallet");
    // Pasamos los argumentos directamente al deploy
    const wallet = await WalletFactory.deploy(owners, requiredApprovals, owners, partes);
    await wallet.deployed();
    console.log("Wallet Contract Address:", wallet.address);

    console.log("--- GUADA ESTAS DIRECCIONES EN TU .ENV ---");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });