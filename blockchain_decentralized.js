// blockchain_decentralized.js
// Simple Decentralized Blockchain Simulation

class Block {
  constructor(index, timestamp, data, previousHash = "") {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
    this.nonce = 0;
  }

  calculateHash() {
    const raw = this.index + this.timestamp + JSON.stringify(this.data) + this.previousHash + this.nonce;
    let h = 0;
    for (let i = 0; i < raw.length; i++) {
      h = (h * 31 + raw.charCodeAt(i)) % 1000000007;
    }
    return h.toString();
  }

  mineBlock(difficulty = 1) {
    while (!this.calculateHash().endsWith("0".repeat(difficulty))) {
      this.nonce++;
    }
    this.hash = this.calculateHash();
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 1;
  }

  createGenesisBlock() {
    return new Block(0, Date.now().toString(), "Genesis Block", "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  setBlock(data) {
    const newIndex = this.chain.length;
    const newBlock = new Block(newIndex, Date.now().toString(), data, this.getLatestBlock().hash);
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
    return newBlock;
  }

  getBlock(index) {
    if (index < 0 || index >= this.chain.length) return null;
    return this.chain[index];
  }

  blocksExplorer() {
    return this.chain.map(b => ({
      index: b.index,
      timestamp: b.timestamp,
      data: b.data,
      previousHash: b.previousHash,
      hash: b.hash
    }));
  }

  mineBlock(data) {
    return this.setBlock(data);
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const curr = this.chain[i];
      const prev = this.chain[i - 1];
      if (curr.previousHash !== prev.hash) return false;
      if (curr.hash !== curr.calculateHash()) return false;
    }
    return true;
  }
}

// Decentralized Network Simulation
class Node {
  constructor(name) {
    this.name = name;
    this.blockchain = new Blockchain();
  }

  // Sync with another node (take longest valid chain)
  sync(node) {
    if (node.blockchain.chain.length > this.blockchain.chain.length && node.blockchain.isChainValid()) {
      this.blockchain.chain = JSON.parse(JSON.stringify(node.blockchain.chain));
    }
  }
}

class Network {
  constructor() {
    this.nodes = [];
  }

  addNode(node) {
    this.nodes.push(node);
  }

  broadcastBlock(senderNode, data) {
    // sender mines new block
    senderNode.blockchain.setBlock(data);
    // all others sync
    this.nodes.forEach(node => {
      if (node !== senderNode) node.sync(senderNode);
    });
  }

  showNetworkState() {
    this.nodes.forEach(node => {
      console.log(`Node ${node.name} chain:`);
      console.log(JSON.stringify(node.blockchain.blocksExplorer(), null, 2));
    });
  }
}

// Demo
function demo() {
  const net = new Network();
  const nodeA = new Node("A");
  const nodeB = new Node("B");
  const nodeC = new Node("C");

  net.addNode(nodeA);
  net.addNode(nodeB);
  net.addNode(nodeC);

  // Node A adds a block
  net.broadcastBlock(nodeA, { from: "Ali", to: "Sara", amount: 100 });

  // Node B adds a block
  net.broadcastBlock(nodeB, { from: "Omar", to: "Noor", amount: 50 });

  // Show state
  net.showNetworkState();
}

if (require && require.main === module) {
  demo();
}
