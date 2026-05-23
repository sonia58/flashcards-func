import React from 'react';

export default function StudyContainer({ 
  onlyUnlearned, 
  setOnlyUnlearned, 
  setStudyIndex, 
  onShuffle, 
  showingFront, 
  setShowingFront, 
  currentStudyCard, 
  onPrevCard, 
  onNextCard, 
  studyDeckLength, 
  validStudyIndex 
}) {
  const hasCards = studyDeckLength > 0;

  return (
    <div className="study-container">
      <label>
        <input 
          type="checkbox" 
          checked={onlyUnlearned}
          onChange={(e) => { 
            setOnlyUnlearned(e.target.checked); 
            setStudyIndex(0); 
          }}
        />
        Только невыученные
      </label>

      <button 
        className="btn-shuffle" 
        onClick={onShuffle} 
        disabled={!hasCards}
      >
        Перемешать
      </button>

      <div 
        id="study-card" 
        onClick={() => hasCards && setShowingFront(!showingFront)}
        style={{ cursor: hasCards ? 'pointer' : 'default' }}
      >
        {currentStudyCard ? (
          showingFront ? currentStudyCard.front : currentStudyCard.back
        ) : (
          'Нет карточек для повторения'
        )}
      </div>

      <button 
        onClick={() => setShowingFront(!showingFront)} 
        disabled={!hasCards}
      >
        Перевернуть
      </button>
      <button 
        className="btn-prev" 
        onClick={onPrevCard} 
        disabled={!hasCards || validStudyIndex === 0}
      >
        Назад
      </button>
      
      <span id="pos">
        {hasCards ? `${validStudyIndex + 1} / ${studyDeckLength}` : ''}
      </span>
      
      <button 
        onClick={onNextCard} 
        disabled={!hasCards || validStudyIndex === studyDeckLength - 1}
      >
        Вперёд
      </button>
    </div>
  );
}
