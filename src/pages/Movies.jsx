import React, { useState, useEffect, useRef } from 'react'
import { api, movieEmbedUrl, formatRating, getYear } from '../lib/api.js'
import { useFocusable } from '../lib/spatial-nav.js'
import MediaGrid from '../components/MediaGrid.jsx'
import Player from '../components/Player.jsx'
import HeroBanner from '../components/HeroBanner.jsx'
import styles from './Movies.module.css'

function persist(key, val) {
  try { sessionStorage.setItem(key, JSON.stringify(val)) } catch {}
}
function hydrate(key) {
  try { const v = sessionStorage.getItem(key); return v ? JSON.parse(v) : null } catch { return null }
}

export default function Movies() {
  const savedQuery = hydrate('mv_query') || ''
  const savedPlayer = hydrate('mv_player')

  const [query, setQuery] = useState(savedQuery)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [label, setLabel] = useState(savedQuery ? 'Results' : 'Trending Now')
  const [player, setPlayer] = useState(savedPlayer)
  const playerAnchorRef = useRef(null)

  // Spatial navigation for search input
  const { ref: inputFocusRef, focused: inputFocused } = useFocusable({
    id: 'movies-search-input',
    onSelect: () => {
      inputFocusRef.current?.focus()
    }
  })

  // Spatial navigation for search button
  const { ref: btnFocusRef, focused: btnFocused } = useFocusable({
    id: 'movies-search-button',
    onSelect: () => {
      triggerSearch()
    }
  })

  useEffect(() => {
    if (savedQuery) {
      api.searchMovies(savedQuery)
        .then(d => setResults(d.results || []))
        .finally(() => setLoading(false))
    } else {
      api.trendingMovies()
        .then(d => setResults(d.results || []))
        .finally(() => setLoading(false))
    }
  }, [])

  async function triggerSearch() {
    const q = query.trim()
    if (!q) return
    setLoading(true)
    setLabel('Results')
    setResults([])
    persist('mv_query', q)
    const d = await api.searchMovies(q)
    setResults(d.results || [])
    setLoading(false)
  }

  function search(e) {
    if (e) e.preventDefault()
    triggerSearch()
  }

  function select(item) {
    const p = {
      src: movieEmbedUrl(item.id),
      title: item.title,
      year: getYear(item.release_date),
      rating: formatRating(item.vote_average),
      overview: item.overview?.slice(0, 220),
      selectedId: item.id,
    }
    setPlayer(p)
    persist('mv_player', p)
  }

  function closePlayer() {
    setPlayer(null)
    persist('mv_player', null)
  }

  // Use the first movie as featured content for the Hero Banner
  const featuredMovie = results.length > 0 ? results[0] : null
  // Display the rest in the scrollable content grid
  const gridMovies = results.length > 1 ? results.slice(1) : results

  return (
    <div>
      <form className={styles.searchRow} onSubmit={search}>
        <input
          ref={inputFocusRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search movies…"
          className={`focusable ${styles.input} ${inputFocused ? 'focused' : ''}`}
        />
        <button 
          ref={btnFocusRef}
          type="submit" 
          className={`focusable ${styles.btn} ${btnFocused ? 'focused' : ''}`}
        >
          Search
        </button>
      </form>

      {player && (
        <div ref={playerAnchorRef}>
          <Player {...player} onClose={closePlayer} />
        </div>
      )}

      {featuredMovie && !player && (
        <HeroBanner 
          item={featuredMovie} 
          type="movie" 
          onPlay={select} 
          onInfo={select} 
        />
      )}

      <p className={styles.sectionLabel}>{label}</p>
      <MediaGrid
        items={gridMovies}
        type="movie"
        loading={loading}
        onSelect={select}
        selectedId={player?.selectedId}
      />
    </div>
  )
}
