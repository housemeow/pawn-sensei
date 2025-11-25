class Stockfish {
    constructor() {
        this.worker = new Worker('/stockfish.js');
        this.worker.onmessage = this.onMessage.bind(this);
        this.onMove = null;
        this.onEvaluation = null;
        this.isReady = false;

        this.init();
    }

    init() {
        this.worker.postMessage('uci');
        this.worker.postMessage('isready');
    }

    onMessage(event) {
        const line = event.data;
        // console.log('Stockfish:', line);

        if (line === 'readyok') {
            this.isReady = true;
        }

        if (line.startsWith('bestmove')) {
            const move = line.split(' ')[1];
            if (this.onMove) this.onMove(move);
        }

        if (line.startsWith('info depth') && line.includes('score cp')) {
            const parts = line.split(' ');
            const scoreIndex = parts.indexOf('cp') + 1;
            const score = parseInt(parts[scoreIndex]);

            // Parse Principal Variation (pv)
            const pvIndex = parts.indexOf('pv');
            let pv = [];
            if (pvIndex !== -1) {
                pv = parts.slice(pvIndex + 1);
            }

            if (this.onEvaluation) this.onEvaluation(score, pv);
        }
    }

    evaluate(fen, depth = 15) {
        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${depth}`);
    }

    getBestMove(fen, depth = 15) {
        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${depth}`);
    }

    stop() {
        this.worker.postMessage('stop');
    }

    quit() {
        this.worker.postMessage('quit');
    }
}

export default new Stockfish();
