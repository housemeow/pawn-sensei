import { Chessboard } from "react-chessboard";
import PropTypes from 'prop-types';

const Board = ({ game, onPieceDrop, boardOrientation = "white", customArrows = [], customSquareStyles = {}, onMouseOverSquare, onMouseOutSquare }) => {
    return (
        <div className="board-wrapper" style={{ width: '100%', height: '100%' }}>
            <Chessboard
                id="BasicBoard"
                position={game.fen()}
                onPieceDrop={onPieceDrop}
                boardOrientation={boardOrientation}
                customDarkSquareStyle={{ backgroundColor: "#779556" }}
                customLightSquareStyle={{ backgroundColor: "#ebecd0" }}
                animationDuration={200}
                customArrows={customArrows}
                customSquareStyles={customSquareStyles}
                onMouseOverSquare={onMouseOverSquare}
                onMouseOutSquare={onMouseOutSquare}
            />
        </div>
    );
};

Board.propTypes = {
    game: PropTypes.object.isRequired,
    onPieceDrop: PropTypes.func.isRequired,
    boardOrientation: PropTypes.string,
    customArrows: PropTypes.array,
    customSquareStyles: PropTypes.object,
    onMouseOverSquare: PropTypes.func,
    onMouseOutSquare: PropTypes.func
};

export default Board;
