import React from 'react'
import { posterUrl } from '../lib/api.js'
import { useFocusable } from '../lib/spatial-nav.js'
import styles from './HeroBanner.module.css'

export default function HeroBanner({ item, type = 'movie', onPlay, onInfo }) {
  if (!item) return null

  const title = type === 'movie' ? item.title : item.name
  const backdrop = item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : null
  const year = (type === 'movie' ? item.release_date : item.first_air_date)?.slice(0, 4)
  const rating = item.vote_average ? parseFloat(item.vote_average).toFixed(1) : null

  // Play button focus registration
  const playButtonId = `hero-play-${item.id}`
  const { ref: playRef, focused: playFocused } = useFocusable({
    id: playButtonId,
    onSelect: () => onPlay(item),
    priority: 10 // high priority so it is focused first
  })

  // More Info button focus registration
  const infoButtonId = `hero-info-${item.id}`
  const { ref: infoRef, focused: infoFocused } = useFocusable({
    id: infoButtonId,
    onSelect: () => onInfo(item)
  })

  return (
    <div 
      className={styles.banner} 
      style={{ backgroundImage: backdrop ? `url(${backdrop})` : 'none' }}
    >
      <div className={styles.overlay} />
      <div className={styles.content}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.meta}>
          {year && <span className={styles.pill}>{year}</span>}
          {rating && <span className={styles.rating}>★ {rating}</span>}
          <span className={styles.badge}>{type === 'movie' ? 'Movie' : 'TV Series'}</span>
        </div>
        <p className={styles.overview}>{item.overview || 'Browse your favorite digital entertainment on myTV.'}</p>
        <div className={styles.actions}>
          <button
            ref={playRef}
            className={`focusable ${styles.btn} ${styles.btnPlay} ${playFocused ? 'focused' : ''}`}
            aria-label="Play content"
          >
            <span className={styles.btnIcon}>▶</span> Play
          </button>
          <button
            ref={infoRef}
            className={`focusable ${styles.btn} ${styles.btnInfo} ${infoFocused ? 'focused' : ''}`}
            aria-label="View details"
          >
            More Info
          </button>
        </div>
      </div>
    </div>
  )
}
