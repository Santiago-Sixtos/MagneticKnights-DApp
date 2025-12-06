require('dotenv').config({ path: require('find-config')('.env') })
const fs = require('fs')
const FormData = require('form-data')
const axios = require('axios')
const { ethers } = require('ethers')

const contract = require('../artifacts/contracts/NFT.sol/MagneticKnights.json')

const { PINATA_API_KEY, PINATA_SECRET_KEY, NFT_CONTRACT_ADDRESS, PUBLIC_KEY, PRIVATE_KEY, API_URL } = process.env

// Subida de cada NFT
const NOMBRE_ARCHIVO = './image/MagneticKnights-NFT-NuevoCruzado.png';
const NOMBRE_NFT = 'Nuevo Cruzado';
const CLASE_NFT = 'Iron Warrior';

async function createImgInfo() {
    try {
        // Verificamos si existe el archivo antes de intentar subirlo
        if (!fs.existsSync(NOMBRE_ARCHIVO)) {
            console.error(`ERROR DE RUTA: No encuentro el archivo en: ${NOMBRE_ARCHIVO}`);
            return null;
        }

        const stream = fs.createReadStream(NOMBRE_ARCHIVO)
        const data = new FormData()
        data.append('file', stream)

        const fileResponse = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", data, {
            headers: { "Content-Type": `multipart/form-data: boundary=${data._boundary}`, ...data.getHeaders(), pinata_api_key: PINATA_API_KEY, pinata_secret_api_key: PINATA_SECRET_KEY },
            maxBodyLength: "Infinity"
        })
        return `https://gateway.pinata.cloud/ipfs/${fileResponse.data.IpfsHash}`
    } catch (error) { console.error("Error subiendo imagen:", error); }
}

async function createJsonInfo(metaData) {
    try {
        const jsonResponse = await axios.post('https://api.pinata.cloud/pinning/pinJSONToIPFS', metaData, {
            headers: { "Content-Type": 'application/json', pinata_api_key: PINATA_API_KEY, pinata_secret_api_key: PINATA_SECRET_KEY }
        })
        return `https://gateway.pinata.cloud/ipfs/${jsonResponse.data.IpfsHash}`
    } catch (error) { console.error("Error subiendo JSON:", error); }
}

async function mintNFT(tokenUri) {
    const provider = new ethers.providers.JsonRpcProvider(API_URL)
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider)
    const ethersInterface = new ethers.utils.Interface(contract.abi)
    const nonce = await provider.getTransactionCount(PUBLIC_KEY, 'latest')
    const feeData = await provider.getFeeData();

    const transaction = {
        from: PUBLIC_KEY, to: NFT_CONTRACT_ADDRESS, nonce, gasLimit: 500000, gasPrice: feeData.gasPrice,
        data: ethersInterface.encodeFunctionData("ownerMint", [tokenUri]) // Función ownerMint
    }

    console.log(`Minteando ${NOMBRE_NFT}... espera...`);
    const signedTX = await wallet.signTransaction(transaction)
    const result = await provider.sendTransaction(signedTX)
    await result.wait()
    console.log(`LISTO! Hash: ${result.hash}`);
}

async function main() {
    console.log(`\nBuscando imagen: ${NOMBRE_ARCHIVO}`);
    const imgUrl = await createImgInfo()

    if (!imgUrl) {
        console.log("===================================================");
        console.log("  PROCESO DETENIDO. No se creó ningún NFT.");
        console.log("   Motivo: Falló la subida de la imagen.");
        console.log("===================================================");
        return;
    }

    console.log(`Imagen subida exitosamente: ${imgUrl}`);

    const metaData = {
        image: imgUrl,
        name: NOMBRE_NFT,
        description: 'Magnetic Knights Collection',
        attributes: [{ 'trait_type': 'Class', value: CLASE_NFT }]
    }
    const tokenUri = await createJsonInfo(metaData)
    console.log(`Metadata creada: ${tokenUri}`);
    await mintNFT(tokenUri)
}

main();