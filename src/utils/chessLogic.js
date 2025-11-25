import { Chess } from 'chess.js';

export const getHint = (game, engine) => {
    return new Promise((resolve) => {
        const fen = game.fen();

        // Set a one-time listener for the best move
        const originalOnMove = engine.onMove;
        const originalOnEval = engine.onEvaluation;

        let bestMoveData = null;
        let pvData = [];

        engine.onEvaluation = (score, pv) => {
            pvData = pv;
        };

        engine.onMove = (bestMove) => {
            engine.onMove = originalOnMove; // Restore original listener
            engine.onEvaluation = originalOnEval;

            // Analyze the move to see if it's a special tactic
            const moveDetails = analyzeMove(game, bestMove, pvData);
            resolve(moveDetails);
        };

        engine.getBestMove(fen, 15);
    });
};

const analyzeMove = (game, moveSanOrLan, pv) => {
    // Create a temporary game instance to test the move
    const tempGame = new Chess(game.fen());

    const from = moveSanOrLan.substring(0, 2);
    const to = moveSanOrLan.substring(2, 4);
    const promotion = moveSanOrLan.length > 4 ? moveSanOrLan.substring(4, 5) : undefined;

    const move = tempGame.move({ from, to, promotion });

    if (!move) return { move: moveSanOrLan, explanation: "Best move found by engine." };

    let explanation = "This is the best positional move.";

    // 1. Check for Tactics (High Priority)
    if (move.flags.includes('p')) {
        explanation = "Promotion! Upgrade your pawn to a stronger piece.";
    } else if (move.flags.includes('k') || move.flags.includes('q')) {
        explanation = "Castling improves king safety and connects the rooks.";
    } else if (isCheck(tempGame)) {
        explanation = "Check! The opponent's king is under attack.";
    } else if (move.captured) {
        const capturedPiece = translatePiece(move.captured);
        explanation = `Capture the ${capturedPiece} to gain material advantage.`;
    } else if (isFork(tempGame, move)) {
        explanation = "Fork! You are attacking multiple pieces at once.";
    }
    // 2. Positional / Strategic Explanations (Medium Priority)
    else {
        // Center Control
        const centerSquares = ['e4', 'd4', 'e5', 'd5'];
        if (centerSquares.includes(move.to) && move.piece === 'p') {
            explanation = "Controls the center! Taking space in the center is crucial.";
        }
        // Development (Knights and Bishops moving from back rank)
        else if ((move.piece === 'n' || move.piece === 'b') && (move.from.endsWith('1') || move.from.endsWith('8'))) {
            explanation = `Develops the ${translatePiece(move.piece)}! Get your pieces out to active squares.`;
        }
        // Creating Threats
        else {
            const threat = findThreat(tempGame, move);
            if (threat) {
                explanation = `Attacks the ${translatePiece(threat)}! Creates a threat against a valuable piece.`;
            }
        }
    }

    // Generate visual arrows
    const arrows = [[move.from, move.to]]; // Main move arrow

    // Process prediction (PV)
    const prediction = pv.slice(0, 3).map(m => {
        // Convert LAN to SAN for display if needed, or just keep LAN
        return m;
    });

    return {
        move: move.san,
        from: move.from,
        to: move.to,
        explanation,
        naturalText: `${translatePiece(move.piece)} to ${move.to} `,
        arrows,
        prediction
    };
};

const translatePiece = (pieceChar) => {
    const map = {
        'p': 'Pawn',
        'n': 'Knight',
        'b': 'Bishop',
        'r': 'Rook',
        'q': 'Queen',
        'k': 'King'
    };
    return map[pieceChar.toLowerCase()] || 'Piece';
};

const isCheck = (game) => {
    return game.inCheck();
};

// Simplified Fork detection: checks if the moved piece attacks 2+ valuable pieces
const isFork = (game, lastMove) => {
    // This is a placeholder. Real fork detection is complex.
    // We can check if the piece at 'lastMove.to' attacks > 1 piece of higher or equal value.
    return false;
};

const findThreat = (game, lastMove) => {
    // Check if the moved piece attacks any opponent piece
    // 'game' is the state AFTER the move.
    // We want to see if the piece at lastMove.to is attacking anything.

    // Simple check: iterate over all opponent pieces, see if attacked by lastMove.to
    // Note: chess.js doesn't have a direct "getAttacksFromSquare" method easily accessible in v0.x/v1 without workaround
    // But we can use game.moves() to see where the piece can move next.

    const moves = game.moves({ square: lastMove.to, verbose: true });
    for (const m of moves) {
        if (m.captured) {
            // It attacks a piece!
            // Prioritize valuable pieces
            if (['q', 'r', 'b', 'n'].includes(m.captured)) {
                return m.captured;
            }
        }
    }
    return null;
};
