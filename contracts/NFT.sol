// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract MagneticKnights is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    using Strings for uint256;

    mapping(uint256 => string) private _tokenURIs;

    // Eventos para que el Backend escuche
    event Minted(address indexed to, uint256 tokenId, string uri);
    event FundsWithdrawn(address indexed owner, uint256 amount);

    // Constructor
    constructor() ERC721("MagneticKnights", "MGK") {}

    function _setTokenURI(
        uint256 tokenId,
        string memory _tokenURI
    ) internal virtual {
        require(_exists(tokenId), "URI set of nonexistent token");
        _tokenURIs[tokenId] = _tokenURI;
    }

    function tokenURI(
        uint256 tokenId
    ) public view virtual override returns (string memory) {
        require(_exists(tokenId), "URI query for nonexistent token");
        return _tokenURIs[tokenId];
    }

    // Funcion para que el cliente compre (PAGANDO)
    function buyNFT(string memory _tokenURI) public payable returns (uint256) {
        // Validación: Precio mínimo (ej. 0.01 ETH)
        require(
            msg.value >= 0.001 ether,
            "Precio insuficiente (min 0.001 ETH)"
        );

        _tokenIds.increment();
        uint256 newItemId = _tokenIds.current();

        _safeMint(msg.sender, newItemId);
        _setTokenURI(newItemId, _tokenURI);

        emit Minted(msg.sender, newItemId, _tokenURI);
        return newItemId;
    }

    // Funcion para crear NFT
    function ownerMint(
        string memory _tokenURI
    ) public onlyOwner returns (uint256) {
        _tokenIds.increment();
        uint256 newItemId = _tokenIds.current();

        _safeMint(msg.sender, newItemId);
        _setTokenURI(newItemId, _tokenURI);

        // No emitimos evento de pago porque es gratis
        return newItemId;
    }

    // Funcion para liberar fondos
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No hay fondos para retirar");

        payable(owner()).transfer(balance);
        emit FundsWithdrawn(owner(), balance);
    }

    // Función para ver saldo
    function getContractBalance() public view onlyOwner returns (uint256) {
        return address(this).balance;
    }
}
