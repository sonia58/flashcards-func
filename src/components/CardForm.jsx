import React from 'react';

export default function CardForm({ 
  frontText, 
  setFrontText, 
  backText, 
  setBackText, 
  editingCardId, 
  onAddOrSaveCard 
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onAddOrSaveCard();
  };

  return (
    <form onSubmit={handleSubmit} className="input-group">
      <input 
        placeholder="Лицевая сторона" 
        value={frontText}
        onChange={(e) => setFrontText(e.target.value)}
      />
      <input 
        placeholder="Оборотная сторона" 
        value={backText}
        onChange={(e) => setBackText(e.target.value)}
      />
      <button type="submit">
        {editingCardId !== null ? 'Сохранить изменения' : 'Добавить карточку'}
      </button>
    </form>
  );
}
