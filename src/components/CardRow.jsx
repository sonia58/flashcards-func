import React from 'react';

function CardRow({ card, onToggleLearned, onPrepareEdit, onRemoveCard }) {
  return (
    <div className="row">
      <div className="cell">{card.front}</div>
      <div className="cell">{card.back}</div>
      
      <div className="cell cell-checkbox">
        <input 
          type="checkbox" 
          checked={card.learned}
          onChange={(e) => onToggleLearned(card.id, e.target.checked)}
        />
      </div>
      
      <div className="cell cell-actions">
        <button onClick={() => onPrepareEdit(card)}>Редактировать</button>
        <button onClick={() => onRemoveCard(card.id)}>Удалить</button>
      </div>
    </div>
  );
}

export default React.memo(CardRow);
