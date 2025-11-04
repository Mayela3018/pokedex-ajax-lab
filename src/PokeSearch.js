// src/PokeSearch.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PokeSearch = () => {
  const [allPokemons, setAllPokemons] = useState([]);
  const [filteredPokemons, setFilteredPokemons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [minWeight, setMinWeight] = useState('');
  const [maxWeight, setMaxWeight] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [selectedPokemon, setSelectedPokemon] = useState(null); // Para el modal

  // Cargar 151 Pokémon (los originales)
  useEffect(() => {
    const fetchPokemons = async () => {
      try {
        const responses = [];
        for (let i = 1; i <= 300; i++) {
          const res = await axios.get(`https://pokeapi.co/api/v2/pokemon/${i}`);
          responses.push(res.data);
        }
        setAllPokemons(responses);
        setLoading(false);
      } catch (error) {
        console.error('Error al cargar Pokémon:', error);
        setLoading(false);
      }
    };

    fetchPokemons();
  }, []);

  // Aplicar todos los filtros y ordenar
  useEffect(() => {
    let results = [...allPokemons];

    // Filtrar por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(
        (p) =>
          p.name.includes(term) ||
          p.weight.toString().includes(term) ||
          p.types.some((t) => t.type.name.includes(term))
      );
    }

    // Filtrar por peso mínimo
    if (minWeight) {
      results = results.filter(p => p.weight >= minWeight * 10);
    }

    // Filtrar por peso máximo
    if (maxWeight) {
      results = results.filter(p => p.weight <= maxWeight * 10);
    }

    // Filtrar por tipo
    if (typeFilter) {
      results = results.filter(p =>
        p.types.some(t => t.type.name === typeFilter)
      );
    }

    // Ordenar alfabéticamente
    results.sort((a, b) => {
      if (sortOrder === 'asc') {
        return a.name.localeCompare(b.name);
      } else {
        return b.name.localeCompare(a.name);
      }
    });

    setFilteredPokemons(results);
  }, [searchTerm, minWeight, maxWeight, typeFilter, sortOrder, allPokemons]);

  // Obtener tipos únicos para el dropdown
  const uniqueTypes = [...new Set(allPokemons.flatMap(p => p.types.map(t => t.type.name)))];

  // Función para abrir el modal
  const openModal = (pokemon) => {
    setSelectedPokemon(pokemon);
  };

  // Función para cerrar el modal
  const closeModal = () => {
    setSelectedPokemon(null);
  };

  if (loading) return <p className="text-center mt-4">Cargando Pokémon... 🌟</p>;

  return (
    <div className="container">

      {/* Filtros */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Buscar por nombre, tipo o peso..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-control"
        />

        <input
          type="number"
          placeholder="Peso Mínimo (kg)"
          value={minWeight}
          onChange={(e) => setMinWeight(e.target.value)}
          className="form-control"
        />

        <input
          type="number"
          placeholder="Peso Máximo (kg)"
          value={maxWeight}
          onChange={(e) => setMaxWeight(e.target.value)}
          className="form-control"
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="form-select"
        >
          <option value="">Todos los Tipos</option>
          {uniqueTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="form-select"
        >
          <option value="asc">Ordenar A-Z</option>
          <option value="desc">Ordenar Z-A</option>
        </select>
      </div>

      <p className="text-center" style={{ color: '#555' }}>
        Mostrando {filteredPokemons.length} de {allPokemons.length} Pokémon
      </p>

      {/* Resultados */}
      <div className="row">
        {filteredPokemons.length === 0 ? (
          <p className="text-center">No se encontraron Pokémon 😢</p>
        ) : (
          filteredPokemons.map((pokemon) => (
            <div className="col-12 col-md-6 col-lg-4 mb-3" key={pokemon.id}>
              <div className="card" onClick={() => openModal(pokemon)}>
                <img
                  src={pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
                  className="card-img-top"
                  alt={pokemon.name}
                />
                <div className="card-body">
                  <h5 className="card-title">#{pokemon.id} {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}</h5>
                  <p className="card-text">
                    <strong>Peso:</strong> {pokemon.weight / 10} kg<br />
                    <strong>Altura:</strong> {pokemon.height / 10} m<br />
                    <strong>Tipo(s):</strong>{' '}
                    {pokemon.types.map((t) => (
                      <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
                        {t.type.name}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de detalle */}
      {selectedPokemon && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedPokemon.name.charAt(0).toUpperCase() + selectedPokemon.name.slice(1)} #{selectedPokemon.id}</h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <div className="modal-body">
              <div className="modal-image">
                <img
                  src={selectedPokemon.sprites.other['official-artwork'].front_default || selectedPokemon.sprites.front_default}
                  alt={selectedPokemon.name}
                />
              </div>
              <div className="modal-info">
                <div className="modal-stats">
                  <h4>Estadísticas</h4>
                  {selectedPokemon.stats.map(stat => (
                    <div key={stat.stat.name} className="stat-item">
                      <span className="stat-label">{stat.stat.name.replace('-', ' ').replace('special-', 'Sp. ')}:</span>
                      <div className="stat-bar">
                        <div
                          className="stat-fill"
                          style={{ width: `${Math.min(stat.base_stat, 255) / 255 * 100}%` }}
                        ></div>
                      </div>
                      <span style={{ marginLeft: '5px' }}>{stat.base_stat}</span>
                    </div>
                  ))}
                </div>
                <h4>Información</h4>
                <p><strong>Peso:</strong> {selectedPokemon.weight / 10} kg</p>
                <p><strong>Altura:</strong> {selectedPokemon.height / 10} m</p>
                <p><strong>Habilidades:</strong> {selectedPokemon.abilities.map(a => a.ability.name).join(', ')}</p>
                <p><strong>Tipo(s):</strong></p>
                <div>
                  {selectedPokemon.types.map(t => (
                    <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
                      {t.type.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="footer">
        © 2025 Pokédex - Hecho con ❤️ por Maye
      </div>
    </div>
  );
};

export default PokeSearch;