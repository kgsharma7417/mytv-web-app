import React from 'react'
import { posterUrl, formatRating, getYear } from '../lib/api.js'
import { useFocusable } from '../lib/spatial-nav.js'
import styles from './MediaCard.module.css'

export default function MediaCard({ item, type = 'movie', onClick, selected }) {
  const title = type === 'movie' ? item.title : item.name
  const date = type === 'movie' ? item.release_date : item.first_air_date
  const year = getYear(date)
  const rating = formatRating(item.vote_average)
  const poster = posterUrl(item.poster_path)

  // Register spatial navigation focus configuration
  const focusId = `${type}-card-${item.id}`
  const { ref, focused } = useFocusable({
    id: focusId,
    onSelect: () => onClick(item)
  })

  return (
    <div
      ref={ref}
      className={`${styles.card} ${selected ? styles.selected : ''} focusable ${focused ? 'focused' : ''}`}
      onClick={() => onClick(item)}
    >
      <div className={styles.poster}>
        {poster
          ? <img src={poster} alt={title} loading="lazy" />
          : <div className={styles.noPoster}>{title?.slice(0, 2)}</div>
        }
      </div>
      <div className={styles.info}>
        <div className={styles.infoRow}>
          <div className={styles.title} title={title}>{title}</div>
          {rating && <span className={styles.rating}>★{rating}</span>}
        </div>
        {year && <div className={styles.year}>{year}</div>}
      </div>
    </div>
  )
}
