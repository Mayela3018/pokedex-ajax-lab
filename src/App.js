// src/App.js
import React from 'react';
import './App.css';
import PokeSearch from './PokeSearch';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <div className="App">
      <nav className="navbar">
        <div className="navbar-brand">✨ Pokédex by Maye ✨</div>
        <div className="navbar-subtitle">Busca y descubre información detallada de Pokémon</div>
      </nav>
      <PokeSearch />
    </div>
  );
}

export default App;