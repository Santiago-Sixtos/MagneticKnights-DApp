const express = require('express');
const router = express.Router();
const pagosController = require('../controllers/pagos');

router.post('/deposit', async (req, res) => {
    try {
        const { amount, account } = req.body;
        await pagosController.deposit(amount, account);
        res.json({ success: true, message: 'Deposit successful' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.post('/release', async (req, res) => {
    try {
        const { account } = req.body;
        const receipt = await pagosController.release(account);
        res.json({ success: true, receipt });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/balance', async (req, res) => {
    try {
        const balance = await pagosController.getBalance();
        res.json({ balance: balance.toString() });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// Cantidad vendida
router.get('/nft-balance', async (req, res) => {
    try {
        const balance = await pagosController.getNFTBalance();
        res.json({ success: true, balance: balance, message: "Saldo acumulado en ventas NFT" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Sacar dinero de cuenta
router.post('/nft-withdraw', async (req, res) => {
    try {
        const { account } = req.body; // Indice de cuenta (0 para el dueño)
        const receipt = await pagosController.withdrawNFT(account);
        res.json({ success: true, receipt, message: "Ganancias retiradas exitosamente" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;