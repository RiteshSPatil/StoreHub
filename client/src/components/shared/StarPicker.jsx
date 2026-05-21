import { useState } from 'react';

// Interactive star component for ratings
export default function StarPicker({ currentScore, onScoreSelect, disabled }) {
  const [hoverIndex, setHoverIndex] = useState(0);

  function handleStarClick(starValue) {
    if (!disabled && onScoreSelect) {
      onScoreSelect(starValue);
    }
  }

  return (
    <div className="star-picker" id="star-picker">
      {[1, 2, 3, 4, 5].map((starValue) => {
        const isFilled = starValue <= (hoverIndex || currentScore || 0);

        return (
          <button
            key={starValue}
            type="button"
            className={`star-btn ${isFilled ? 'star-filled' : 'star-empty'} ${disabled ? 'star-disabled' : ''}`}
            onClick={() => handleStarClick(starValue)}
            onMouseEnter={() => !disabled && setHoverIndex(starValue)}
            onMouseLeave={() => setHoverIndex(0)}
            disabled={disabled}
            id={`star-${starValue}`}
            aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
          >
            ★
          </button>
        );
      })}
      {currentScore > 0 && (
        <span className="score-display">{currentScore}/5</span>
      )}
    </div>
  );
}
