const express = require("express");
const crypto = require("crypto");
const app = express();
app.use(express.json());

// ===== Blockchain básica =====
class Block {
    constructor(index, timestamp, data, previousHash = "") {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.hash = this.calculateHash();
    }

    calculateHash() {
        return crypto
            .createHash("sha256")
            .update(this.index + this.previousHash + this.timestamp + JSON.stringify(this.data))
            .digest("hex");
    }
}

class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
    }

    createGenesisBlock() {
        return new Block(0, Date.now(), "Genesis Block", "0");
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.hash = newBlock.calculateHash();
        this.chain.push(newBlock);
    }
}

const myChain = new Blockchain();

// ===== Endpoints =====

// Ver blockchain
app.get("/chain", (req, res) => {
    res.json(myChain);
});

// Añadir bloque
app.post("/add", (req, res) => {
    const data = req.body.data || "Hello Block";
    const newBlock = new Block(myChain.chain.length, Date.now(), data);
    myChain.addBlock(newBlock);

    res.json({ message: "Bloque agregado", newBlock });
});

// Puerto
app.listen(3000, () => console.log("Blockchain API corriendo en puerto 3000"));
