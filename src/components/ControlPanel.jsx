import PropTypes from 'prop-types';

const ControlPanel = ({ onNewGame, onUndo, onHint, hint, evaluation, turn, lastMoveExplanation, gameStatus }) => {
    return (
        <div className="control-panel">
            <h1>AI Chess</h1>

            <div className="status-box">
                <p>Turn: <strong>{turn === 'w' ? 'White' : 'Black'}</strong></p>
                {evaluation !== null && (
                    <p>Evaluation: {evaluation > 0 ? `+${evaluation}` : evaluation}</p>
                )}

                {gameStatus && (
                    <div className={`game-status ${gameStatus.state}`}>
                        {gameStatus.state === 'checkmate' && (
                            <h2 style={{ color: '#ff5252' }}>Checkmate! {gameStatus.winner} Wins! 🏆</h2>
                        )}
                        {gameStatus.state === 'check' && (
                            <h2 style={{ color: '#ff5252' }}>Check! ⚠️</h2>
                        )}
                        {gameStatus.state === 'draw' && (
                            <h2 style={{ color: '#ffab40' }}>Draw! 🤝</h2>
                        )}
                    </div>
                )}
            </div>

            <div className="actions">
                <button onClick={onNewGame}>New Game</button>
                <button onClick={onUndo}>Undo</button>
                <button onClick={onHint} className="hint-btn">Get Hint 💡</button>
            </div>

            {lastMoveExplanation && (
                <div className="explanation-box" style={{
                    padding: '1rem',
                    background: 'rgba(3, 218, 198, 0.2)',
                    borderLeft: '4px solid #03dac6',
                    borderRadius: '4px',
                    marginTop: '1rem'
                }}>
                    <span style={{ fontWeight: 'bold', color: '#03dac6', display: 'block', marginBottom: '0.5rem' }}>
                        Did you know?
                    </span>
                    <p style={{ margin: 0 }}>{lastMoveExplanation}</p>
                </div>
            )}

            {hint && (
                <div className="hint-box">
                    <span className="hint-title">Hint:</span>
                    <p>{hint.explanation}</p>
                    <p className="hint-move"><strong>Try:</strong> {hint.naturalText}</p>

                    {hint.prediction && hint.prediction.length > 0 && (
                        <div className="prediction-box">
                            <small>What happens next:</small>
                            <div className="prediction-moves">
                                {hint.prediction.map((m, i) => (
                                    <span key={i} className="prediction-move">{m}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

ControlPanel.propTypes = {
    onNewGame: PropTypes.func.isRequired,
    onUndo: PropTypes.func.isRequired,
    onHint: PropTypes.func.isRequired,
    hint: PropTypes.object,
    evaluation: PropTypes.number,
    turn: PropTypes.string.isRequired,
    lastMoveExplanation: PropTypes.string,
    gameStatus: PropTypes.object
};

export default ControlPanel;
