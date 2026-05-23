import React from 'react';
import CardRow from './CardRow';

export default function CardsTable({ currentDeckCards, onToggleLearned, onPrepareEdit, onRemoveCard }) {
  return (
    <div className="cards-table">
      <div className="row header">
        <div className="cell">Лицевая</div>
        <div className="cell">Оборотная</div>
        <div className="cell cell-checkbox">Выучена</div>
        <div className="cell">Действия</div>
      </div>

      <div id="cards">
        {currentDeckCards.map(card => (
          <CardRow 
            key={card.id} 
            card={card}
            onToggleLearned={onToggleLearned}
            onPrepareEdit={onPrepareEdit}
            onRemoveCard={onRemoveCard}
          />
        ))}
        {currentDeckCards.length === 0 && (
          <div className="empty-notice">
            В этой колоде пока нет карточек
          </div>
        )}
      </div>
    </div>
  );
}
