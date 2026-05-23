import React from 'react';

export default function DeckGroup({ 
  names, 
  currentDeck, 
  onDeckChange, 
  onCreateDeck, 
  onDeleteDeck 
}) {
  return (
    <div className="deck-group">
      <select 
        value={currentDeck || ''} 
        onChange={(e) => onDeckChange(e.target.value || null)}
        className={names.length === 0 ? 'empty' : ''}
      >
        {names.length === 0 && (
          <option value="">Нет доступных колод</option>
        )}
        {names.map(name => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
      <button onClick={onCreateDeck}>Создать колоду</button>
      <button onClick={onDeleteDeck}>Удалить колоду</button>
    </div>
  );
}
