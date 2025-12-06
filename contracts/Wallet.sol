// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;
contract MultiSignPaymentWallet {
    address[] public owners;
    uint public requiredApprovals;
    mapping(address => bool) public isOwner;

    struct Transaction {
        address to;
        uint amount;
        uint approvalCount;
        bool executed;
    }
    Transaction[] public transaction;
    mapping(uint => mapping(address => bool)) public approvals;

    //Contratos pagos
    address[] public payees;
    mapping(address => uint) public shares;
    uint256 public totalShares;
    //--------------------------------------
    uint256 private _status;
    modifier nonReentrant() {
        require(_status != 2, "Reentrancy Guard:Reentrant call");
        _status = 2;
        _;
        _status = 1;
    }
    event Deposit(address indexed sender, uint amount);
    event TransactionSubmitted(
        uint indexed txId,
        address indexed to,
        uint amount
    );
    event TransactionApproved(uint indexed txId, address owner);
    event TransactionExecuted(
        uint indexed txId,
        address indexed to,
        uint amount
    );
    event PaymentReleased(address indexed payee, uint amount);
    modifier onlyOwner() {
        require(isOwner[msg.sender]);
        _;
    }
    constructor(
        address[] memory _owners,
        uint _requiredApprovals,
        address[] memory _payees,
        uint256[] memory _shares
    ) {
        _status = 1;
        require(_owners.length > 0, "Must have owners");
        require(
            _requiredApprovals > 0 && _requiredApprovals <= _owners.length,
            "Invalid Approvals"
        );
        for (uint i = 0; i < _owners.length; i++) {
            address owner = _owners[i];
            require(owner != address(0), "Invalid Address");
            require(!isOwner[owner], "Owner not unique");
            isOwner[owner] = true;
            owners.push(owner);
        }
        require(_payees.length == _shares.length, "Lenght mistach");
        require(_payees.length > 0, "No payees");
        for (uint i = 0; i < _payees.length; i++) {
            require(_payees[i] != address(0), "invalid address");
            require(_shares[i] > 0, "shares must be > 0");
            payees.push(_payees[i]);
            shares[_payees[i]] = _shares[i];
            totalShares += _shares[i];
        }
    }

    function deposit() public payable {
        require(msg.value > 0, "Debes mandar ether");
        emit Deposit(msg.sender, msg.value);
    }
    function submitTransaction(address _to, uint amount) external onlyOwner {
        require(_to != address(0), "Invalid Address");
        require(amount > 0, "Invalid Amount");
        transaction.push(
            Transaction({
                to: _to,
                amount: amount,
                approvalCount: 0,
                executed: false
            })
        );
        emit TransactionSubmitted(transaction.length - 1, _to, amount);
    }

    function approveTransaction(uint txId) external onlyOwner {
        Transaction storage _tx = transaction[txId];
        require(!_tx.executed, "Already executed");
        require(!approvals[txId][msg.sender], "Already approved");
        approvals[txId][msg.sender] = true;
        _tx.approvalCount++;
        emit TransactionApproved(txId, msg.sender);
    }

    function executeTransaction(uint txId) external onlyOwner nonReentrant {
        Transaction storage _tx = transaction[txId];
        require(_tx.approvalCount >= requiredApprovals, "Not enough approvals");
        require(!_tx.executed, "Already executed");
        _tx.executed = true;
        (bool success, ) = payable(_tx.to).call{
            value: _tx.amount
        }("");
        require(success, "Transaction failed");
        emit TransactionExecuted(txId, _tx.to, _tx.amount);
    }

    function releasePayments() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "No hay fondos");
        for (uint i = 0; i < payees.length; i++) {
            address payee = payees[i];
            uint256 payment = (balance * shares[payee]) / totalShares;
            (bool success, ) = payable(payee).call{value: payment}("");
            require(success, "Transaction failed");
            emit PaymentReleased(payee, payment);
        }
    }

    function getTransactions() external view returns (Transaction[] memory) {
        return transaction;
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
