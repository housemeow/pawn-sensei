import { useState, useEffect, useCallback } from "react";
import { Chess } from "chess.js";
import Board from "./Board";
import ControlPanel from "./ControlPanel";
import Stockfish from "../engine/Stockfish";
import { getHint } from "../utils/chessLogic";

const Game = () => {
    const [game, setGame] = useState(new Chess());
    const [hint, setHint] = useState(null);
    const [evaluation, setEvaluation] = useState(null);
    const [customArrows, setCustomArrows] = useState([]);
    const [optionSquares, setOptionSquares] = useState({});
    const [lastMoveExplanation, setLastMoveExplanation] = useState(null);

    // AI plays Black
    const aiColor = 'b';

    const makeAMove = useCallback((move) => {
        try {
            const gameCopy = new Chess();
            gameCopy.loadPgn(game.pgn()); // Load PGN to preserve history
            const result = gameCopy.move(move);
            setGame(gameCopy);
            setHint(null); // Clear hint on move
            setCustomArrows([]); // Clear arrows on move
            setOptionSquares({}); // Clear highlights

            // Check for special moves
            if (result) {
                let explanation = null;
                if (result.flags.includes('e')) {
                    explanation = "En Passant! (吃過路兵) A special pawn capture that can only occur immediately after a pawn moves two squares.";
                } else if (result.flags.includes('k') || result.flags.includes('q')) {
                    explanation = "Castling! (入堡) You moved your king to safety and activated your rook.";
                } else if (result.flags.includes('p')) {
                    explanation = "Promotion! (升變) Your pawn reached the end and became a stronger piece.";
                }
                setLastMoveExplanation(explanation);
            }

            return result;
        } catch (e) {
            return null;
        }
    }, [game]);

    const onDrop = (sourceSquare, targetSquare) => {
        // Prevent moving if it's AI's turn
        if (game.turn() === aiColor) return false;

        const move = makeAMove({
            from: sourceSquare,
            to: targetSquare,
            promotion: "q", // always promote to queen for simplicity
        });

        if (move === null) return false;
        return true;
    };

    const onMouseOverSquare = (square) => {
        const piece = game.get(square);
        if (!piece) return;

        const moves = game.moves({
            square: square,
            verbose: true
        });

        if (moves.length === 0) return;

        const newSquares = {};

        // Highlight the square being hovered
        // newSquares[square] = { background: "rgba(255, 255, 0, 0.4)" };

        moves.forEach((move) => {
            if (piece.color === 'w') {
                // Player's piece: Show legal moves (standard dot/highlight)
                newSquares[move.to] = {
                    background:
                        game.get(move.to) && game.get(move.to).color !== game.get(square).color
                            ? "radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)"
                            : "radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)",
                    borderRadius: "50%",
                };
            } else {
                // Opponent's piece: Show unsafe moves
                // Check if the destination square is attacked by White
                // Note: chess.js v1 has isAttacked(square, color)
                // We want to know if 'move.to' is attacked by 'w'

                // However, we need to check the state AFTER the move?
                // The user asks: "after this move it might be eaten"
                // So if Black moves to X, is X attacked by White?
                // Yes, simply checking if X is currently attacked by White is a good approximation
                // (unless the move itself blocks the attack, but that's edge case).
                // Actually, if Black moves to X, we should check if X is attacked by White in the CURRENT position?
                // Yes, because if X is attacked by White, and Black moves there, Black can be captured.

                // But wait, if Black captures a piece at X, the attacker might be gone.
                // For a perfect check, we should make the move on a temp board and check attacks.

                const tempGame = new Chess(game.fen());
                tempGame.move(move);

                // Is the square 'move.to' attacked by White in the new position?
                // Note: isAttacked(square, attackingColor)
                const isUnsafe = tempGame.isAttacked(move.to, 'w');

                if (isUnsafe) {
                    newSquares[move.to] = {
                        background: "rgba(255, 0, 0, 0.5)", // Red for unsafe
                        boxShadow: "inset 0 0 1px 4px rgb(255, 0, 0)"
                    };
                } else {
                    newSquares[move.to] = {
                        background: "rgba(255, 255, 0, 0.3)", // Yellow for safe(r)
                    };
                }
            }
        });

        setOptionSquares(newSquares);
    };

    const onMouseOutSquare = () => {
        setOptionSquares({});
    };

    // AI Response
    useEffect(() => {
        if (game.turn() === aiColor && !game.isGameOver()) {
            const timer = setTimeout(() => {
                Stockfish.getBestMove(game.fen(), 10); // Depth 10 for faster response
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [game]);

    // Stockfish Callbacks
    useEffect(() => {
        Stockfish.onMove = (bestMove) => {
            if (game.turn() === aiColor) {
                // Stockfish returns "e2e4", we need to parse it
                const from = bestMove.substring(0, 2);
                const to = bestMove.substring(2, 4);
                const promotion = bestMove.length > 4 ? bestMove.substring(4, 5) : undefined;

                makeAMove({ from, to, promotion });
            }
        };

        Stockfish.onEvaluation = (score) => {
            setEvaluation(score);
        };
    }, [game, makeAMove]);

    const handleNewGame = () => {
        setGame(new Chess());
        setHint(null);
        setCustomArrows([]);
        setOptionSquares({});
        setLastMoveExplanation(null);
        setEvaluation(null);
    };

    const handleUndo = () => {
        const gameCopy = new Chess();
        gameCopy.loadPgn(game.pgn()); // Load PGN to preserve history
        gameCopy.undo(); // Undo AI move
        gameCopy.undo(); // Undo Player move
        setGame(gameCopy);
        setHint(null);
        setCustomArrows([]);
        setOptionSquares({});
        setLastMoveExplanation(null);
    };

    const handleHint = async () => {
        const hintData = await getHint(game, Stockfish);
        setHint(hintData);
        setCustomArrows(hintData.arrows);
    };

    const getGameStatus = () => {
        if (game.isCheckmate()) {
            return { state: 'checkmate', winner: game.turn() === 'w' ? 'Black' : 'White' };
        }
        if (game.isDraw()) {
            return { state: 'draw' };
        }
        if (game.inCheck()) {
            return { state: 'check' };
        }
        return null;
    };

    const gameStatus = getGameStatus();

    return (
        <div className="app-container">
            <div className="board-container">
                <Board
                    game={game}
                    onPieceDrop={onDrop}
                    customArrows={customArrows}
                    customSquareStyles={optionSquares}
                    onMouseOverSquare={onMouseOverSquare}
                    onMouseOutSquare={onMouseOutSquare}
                />
            </div>
            <ControlPanel
                onNewGame={handleNewGame}
                onUndo={handleUndo}
                onHint={handleHint}
                hint={hint}
                evaluation={evaluation}
                turn={game.turn()}
                lastMoveExplanation={lastMoveExplanation}
                gameStatus={gameStatus}
            />
        </div>
    );
};

export default Game;
