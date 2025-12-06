require('dotenv').config({ path: require('find-config')('.env') })
const { ethers } = require('ethers')

// IMPORTAMOS AMBOS CONTRATOS 
const contractPagos = require('../artifacts/contracts/Pagos.sol/Pagos.json')
const contractNFT = require('../artifacts/contracts/NFT.sol/MagneticKnights.json')

const { createTransaction, depositToContract, getContract } = require('../utilitis/contractHelper')

const PAGOS_CONTRACT_ADDRESS = process.env.PAGOS_CONTRACT_ADDRESS
const NFT_CONTRACT_ADDRESS = process.env.NFT_CONTRACT_ADDRESS

// Depositar dinero en la cuenta compartida
async function deposit(amount, account) {
    return await depositToContract(PAGOS_CONTRACT_ADDRESS, contractPagos.abi, amount, account)
}

// Repartir el dinero entre los socios 
async function release(account) {
    return await createTransaction(PAGOS_CONTRACT_ADDRESS, contractPagos.abi, 'release', [], account)
}

// Ver saldo de la cuenta compartida
async function getBalance() {
    const pagos = getContract(PAGOS_CONTRACT_ADDRESS, contractPagos.abi)
    const balance = await pagos.getBalance()
    console.log("Saldo en contrato Pagos:", ethers.utils.formatEther(balance))
    return balance
}

// Ver dinero acumulado por ventas de NFTs
async function getNFTBalance() {
    const nftContract = getContract(NFT_CONTRACT_ADDRESS, contractNFT.abi)
    const balance = await nftContract.provider.getBalance(NFT_CONTRACT_ADDRESS)
    return ethers.utils.formatEther(balance)
}

// Retirar ganancias de las ventas hacia la billetera del dueño 
async function withdrawNFT(account) {
    return await createTransaction(NFT_CONTRACT_ADDRESS, contractNFT.abi, 'withdraw', [], account)
}

module.exports = {
    deposit,
    release,
    getBalance,
    getNFTBalance,
    withdrawNFT
}