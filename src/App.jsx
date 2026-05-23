import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './App.css'; 

import CardForm from './components/CardForm';
import DeckGroup from './components/DeckGroup';
import CardsTable from './components/CardsTable';
import StudyContainer from './components/StudyContainer';

export default function App() {
  const [decks, setDecks] = useState({});
  const [currentDeck, setCurrentDeck] = useState(null);
  const [studyIndex, setStudyIndex] = useState(0);
  const [showingFront, setShowingFront] = useState(true);
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [frontText, setFrontText] = useState('');
  const [backText, setBackText] = useState('');
  const [editingCardId, setEditingCardId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('flashcards-deck');
    
    if (saved && Object.keys(JSON.parse(saved)).length > 0) {
      const parsedDecks = JSON.parse(saved);
      const firstDeckName = Object.keys(parsedDecks)[0];
      setDecks(parsedDecks);
      setCurrentDeck(firstDeckName);
      setIsLoading(false);
    } else {
      fetch('https://opentdb.com/api.php?amount=50')
        .then(res => res.json())
        .then(data => {
          if (data.results && data.results.length > 0) {
            const serverCards = data.results.map((item, index) => {
              const cleanQuestion = item.question
                .replace(/&quot;/g, '"')
                .replace(/'/g, "'")
                .replace(/&amp;/g, '&')
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>');

              return {
                id: `api-id-${Date.now()}-${index}`,
                front: cleanQuestion,
                back: item.correct_answer,
                learned: false
              };
            });

            const deckName = 'Вопросы из OpenTDB';
            const initialDecks = { [deckName]: serverCards };
            
            setDecks(initialDecks);
            setCurrentDeck(deckName);
          } else {
            throw new Error('Empty data');
          }
          setIsLoading(false);
        })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const intervalId = setInterval(() => {
      setDecks(currentDecks => {
        if (Object.keys(currentDecks).length > 0) {
          localStorage.setItem('flashcards-deck', JSON.stringify(currentDecks));
        }
        return currentDecks;
      });
    }, 5000);

    return () => clearInterval(intervalId);
  }, [isLoading]);

  const currentDeckCards = useMemo(() => {
    return currentDeck ? (decks[currentDeck] || []) : [];
  }, [decks, currentDeck]);

  const names = useMemo(() => {
    return Object.keys(decks);
  }, [decks]);
  
  const studyDeck = useMemo(() => {
    return onlyUnlearned ? currentDeckCards.filter(c => !c.learned) : currentDeckCards;
  }, [onlyUnlearned, currentDeckCards]);

  const validStudyIndex = useMemo(() => {
    if (studyDeck.length === 0) return 0;
    return studyIndex >= studyDeck.length ? studyDeck.length - 1 : studyIndex;
  }, [studyIndex, studyDeck.length]);

  useEffect(() => {
    if (studyDeck.length > 0 && studyIndex >= studyDeck.length) {
      setStudyIndex(studyDeck.length - 1);
    }
  }, [studyDeck.length, studyIndex]);

  const currentStudyCard = studyDeck[validStudyIndex];

  const handlePrepareEdit = useCallback((card) => {
    setFrontText(card.front);
    setBackText(card.back);
    setEditingCardId(card.id);
  }, []);

  const handleToggleLearned = useCallback((id, isChecked) => {
    setDecks(prev => {
      if (!currentDeck || !prev[currentDeck]) return prev;
      const updated = prev[currentDeck].map(c => c.id === id ? { ...c, learned: isChecked } : c);
      return { ...prev, [currentDeck]: updated };
    });
  }, [currentDeck]);

  const handleRemoveCard = useCallback((id) => {
    setDecks(prev => {
      if (!currentDeck || !prev[currentDeck]) return prev;
      if (editingCardId === id) { 
        setEditingCardId(null); 
        setFrontText(''); 
        setBackText(''); 
      }
      const filtered = prev[currentDeck].filter(c => c.id !== id);
      return { ...prev, [currentDeck]: filtered };
    });
  }, [currentDeck, editingCardId]);

  const handleAddOrSaveCard = useCallback(() => {
    const f = frontText.trim();
    const b = backText.trim();
    if (!f || !b || !currentDeck) return;

    setDecks(prev => {
      const currentCards = prev[currentDeck] || [];
      let updatedCards;

      if (editingCardId !== null) {
        updatedCards = currentCards.map(c => 
          c.id === editingCardId ? { ...c, front: f, back: b } : c
        );
      } else {
        updatedCards = [
          ...currentCards,
          { id: `custom-id-${Date.now()}`, front: f, back: b, learned: false }
        ];
      }
      return { ...prev, [currentDeck]: updatedCards };
    });

    setEditingCardId(null);
    setFrontText('');
    setBackText('');
  }, [frontText, backText, currentDeck, editingCardId]);

  const handleCreateDeck = useCallback(() => {
    const name = prompt('Введите название новой колоды:');
    if (!name || !name.trim()) return;
    const trimmedName = name.trim();

    setDecks(prev => {
      if (prev[trimmedName]) {
        alert('Колода с таким названием уже существует!');
        return prev;
      }
      return { ...prev, [trimmedName]: [] };
    });
    
    setCurrentDeck(trimmedName);
    setStudyIndex(0);
    setShowingFront(true);
  }, []);

  const handleDeleteDeck = useCallback(() => {
    if (!currentDeck) return;
    if (!confirm(`Удалить колоду "${currentDeck}"?`)) return;

    setDecks(prev => {
      const updatedDecks = { ...prev };
      delete updatedDecks[currentDeck];

      const remaining = Object.keys(updatedDecks);
      setCurrentDeck(remaining.length > 0 ? remaining[0] : null);
      return updatedDecks;
    });
    setStudyIndex(0);
    setShowingFront(true);
  }, [currentDeck]);

  const handleShuffle = useCallback(() => {
    if (!currentDeck) return;
    setDecks(prev => {
      let oldCards = [...(prev[currentDeck] || [])];
      let shuffled = [];

      while (oldCards.length > 0) {
        let randomIndex = Math.floor(Math.random() * oldCards.length);
        let card = oldCards.splice(randomIndex, 1)[0];
        shuffled.push(card);
      }

      return { ...prev, [currentDeck]: shuffled };
    });
    setStudyIndex(0);
    setShowingFront(true);
  }, [currentDeck]);

  if (isLoading) {
    return (
      <div className="loading-screen">
        Загрузка карточек с сервера...
      </div>
    );
  }

  return (
    <div className="app-container">
      <CardForm 
        frontText={frontText} setFrontText={setFrontText}
        backText={backText} setBackText={setBackText}
        editingCardId={editingCardId} onAddOrSaveCard={handleAddOrSaveCard}
      />
      <br /><br />
      <DeckGroup 
        names={names} currentDeck={currentDeck}
        onDeckChange={(val) => { setCurrentDeck(val); setStudyIndex(0); }}
        onCreateDeck={handleCreateDeck} 
        onDeleteDeck={handleDeleteDeck}
      />
      <h3>Карточки</h3>
      <CardsTable 
        currentDeckCards={currentDeckCards}
        onToggleLearned={handleToggleLearned}
        onPrepareEdit={handlePrepareEdit}
        onRemoveCard={handleRemoveCard}
      />
      <h3>Изучение</h3>
      <StudyContainer 
        onlyUnlearned={onlyUnlearned} setOnlyUnlearned={setOnlyUnlearned}
        setStudyIndex={setStudyIndex} onShuffle={handleShuffle}
        showingFront={showingFront} setShowingFront={setShowingFront}
        currentStudyCard={currentStudyCard} 
        onPrevCard={() => { setStudyIndex(Math.max(0, studyIndex - 1)); setShowingFront(true); }}
        onNextCard={() => { setStudyIndex(Math.min(studyDeck.length - 1, studyIndex + 1)); setShowingFront(true); }}
        studyDeckLength={studyDeck.length}
        validStudyIndex={validStudyIndex}
      />
    </div>
  );
}
