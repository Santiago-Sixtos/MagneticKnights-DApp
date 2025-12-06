require('dotenv').config({path:require('find-config')('.env')})
const {ethers} = require('ethers')
const {API_URL, PUBLIC_KEY, PRIVATE_KEY} = process.env

const publickey = PUBLIC_KEY ? PUBLIC_KEY.split(',') : []
const privatekey = PRIVATE_KEY ? PRIVATE_KEY.split(',') : []
const provider = new ethers.providers.JsonRpcProvider(API_URL)

function getWallet(account) {
    if (account >= privatekey.length) {
        throw new Error(`Account ${account} no existe`)
    }
    return new ethers.Wallet(privatekey[account], provider)
}

function getPublicKey(account) {
    if (account >= publickey.length) {
        throw new Error(`Public key ${account} no existe`)
    }
    return publickey[account]
}

function getAllAccount() {
    return publickey.map((key, index) => ({index: index, address: key}))
}

module.exports = {
    provider,
    getWallet,
    getPublicKey,
    getAllAccount,
    publickey,
    privatekey
}
