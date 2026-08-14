import React, { useEffect } from 'react'
import { useFocusable, spatialNav } from '../lib/spatial-nav.js'
import styles from './Player.module.css'

export default function Player({ src, title, year, rating, overview, badge, onClose }) {
  if (!src) return null

  // Register spatial navigation for the player's close button
  const { ref: closeBtnRef, focused: closeBtnFocused } = useFocusable({
    id: 'player-close-btn',
    onSelect: () => onClose(),
    priority: 500 // Extremely high priority to capture focus on open
  })

  // Auto-focus the close button when the player mounts
  // Also prevent scroll on body when player is open to avoid viewport shift on TV
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    
    setTimeout(() => {
      spatialNav.setFocus('player-close-btn')
    }, 150)

    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
  }, [])

  // Listen to remote control Back/Exit keys to close the player
  useEffect(() => {
    function handleBackKey(e) {
      const key = e.keyCode || e.which
      // Key codes: 8 = Backspace, 27 = Escape, 10009 = Android TV/Fire OS Back, 461 = LG WebOS Back
      if (key === 8 || key === 27 || key === 10009 || key === 461) {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handleBackKey, true)
    return () => {
      window.removeEventListener('keydown', handleBackKey, true)
    }
  }, [onClose])

  return (
    <div className={styles.wrap}>
      <div className={styles.playerBox}>
        <iframe
          src={src}
          allowFullScreen
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          title={title}
        />
      </div>
      
      {/* Absolute overlay elements for controls & info */}
      <div className={styles.overlayControls}>
        <div className={styles.metaTop}>
          <div className={styles.metaText}>
            <h2 className={styles.title}>{title}</h2>
            <div className={styles.pills}>
              {year && <span className={styles.pill}>{year}</span>}
              {rating && <span className={`${styles.pill} ${styles.gold}`}>★ {rating}</span>}
              {badge && <span className={`${styles.pill} ${styles.badge}`}>{badge}</span>}
            </div>
          </div>
          {onClose && (
            <button 
              ref={closeBtnRef}
              className={`focusable ${styles.closeBtn} ${closeBtnFocused ? 'focused' : ''}`} 
              onClick={onClose} 
              aria-label="Close player"
            >
              ✕ Close
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
