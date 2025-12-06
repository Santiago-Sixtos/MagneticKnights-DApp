const { ethers } = require("hardhat");
require('dotenv').config({ path: require('find-config')('.env') });

const CONTRACT_ADDRESS = process.env.NFT_CONTRACT_ADDRESS;

async function main() {
    // Conectamos al contrato
    const MagneticKnights = await ethers.getContractFactory("MagneticKnights");
    const contract = MagneticKnights.attach(CONTRACT_ADDRESS);

    console.log(`🔎 Leyendo URIs del contrato: ${CONTRACT_ADDRESS}`);

    // Vamos a intentar leer los primeros 10 IDs (o los que hayas creado)
    // Si da error es porque ese ID no existe y ahí paramos.
    for (let i = 1; i <= 10; i++) {
        try {
            // Nota: En tu contrato usas _tokenIds.increment(), así que el primero suele ser el 1
            const uri = await contract.tokenURI(i);
            console.log(`\n⚔️  TOKEN ID #${i}:`);
            console.log(`   URI: ${uri}`);
        } catch (error) {
            console.log(`\n🛑 Hasta aquí llegamos (El Token ID #${i} no existe todavía).`);
            break;
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});