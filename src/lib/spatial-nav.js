import { useEffect, useState, useRef } from 'react'

// Keep a registry of all active focusable elements
class SpatialNavigationManager {
  constructor() {
    this.nodes = new Map() // id -> { id, element, onSelect, onFocus, priority }
    this.focusedId = null
    this.previousFocusedId = null
    this.listeners = new Set()
    this.keydownHandler = this.handleKeyDown.bind(this)
    this.isListening = false
  }

  register(id, element, onSelect, onFocus, priority = 0) {
    this.nodes.set(id, { id, element, onSelect, onFocus, priority })
    
    // If nothing is focused, set this as focused or auto-focus priority nodes
    if (!this.focusedId) {
      this.focusedId = id
      this.notify()
    }
  }

  unregister(id) {
    this.nodes.delete(id)
    if (this.focusedId === id) {
      this.focusedId = null
      
      // Attempt to restore focus to the previously focused item if still active
      if (this.previousFocusedId && this.nodes.has(this.previousFocusedId)) {
        this.setFocus(this.previousFocusedId)
      } else if (this.nodes.size > 0) {
        // Find another node to focus (highest priority)
        const sorted = Array.from(this.nodes.values()).sort((a, b) => b.priority - a.priority)
        this.focusedId = sorted[0].id
        this.notify()
      } else {
        this.notify()
      }
    }
  }

  setFocus(id) {
    if (this.nodes.has(id)) {
      if (this.focusedId && this.focusedId !== id) {
        this.previousFocusedId = this.focusedId
      }
      this.focusedId = id
      this.notify()
      
      const node = this.nodes.get(id)
      if (node.onFocus) node.onFocus()

      // Scroll the focused element into view nicely
      setTimeout(() => {
        if (node.element) {
          node.element.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
          })
        }
      }, 50)
    }
  }

  subscribe(listener) {
    this.listeners.add(listener)
    // Start listening to keydown events on window if this is the first listener
    if (!this.isListening) {
      window.addEventListener('keydown', this.keydownHandler)
      this.isListening = true
    }
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0 && this.isListening) {
        window.removeEventListener('keydown', this.keydownHandler)
        this.isListening = false
      }
    }
  }

  notify() {
    this.listeners.forEach(l => l(this.focusedId))
  }

  handleKeyDown(e) {
    // Map D-pad keys (standard TV remote codes + keyboard arrows)
    const key = e.keyCode || e.which
    
    // Arrow Left / Dpad Left
    if (key === 37) {
      e.preventDefault()
      this.moveFocus('left')
    }
    // Arrow Up / Dpad Up
    else if (key === 38) {
      e.preventDefault()
      this.moveFocus('up')
    }
    // Arrow Right / Dpad Right
    else if (key === 39) {
      e.preventDefault()
      this.moveFocus('right')
    }
    // Arrow Down / Dpad Down
    else if (key === 40) {
      e.preventDefault()
      this.moveFocus('down')
    }
    // Enter / Dpad Select
    else if (key === 13) {
      e.preventDefault()
      const node = this.nodes.get(this.focusedId)
      if (node && node.onSelect) {
        node.onSelect()
      }
    }
  }

  moveFocus(direction) {
    if (!this.focusedId || this.nodes.size === 0) return

    const currNode = this.nodes.get(this.focusedId)
    if (!currNode || !currNode.element) return

    const currRect = currNode.element.getBoundingClientRect()
    const currCenter = {
      x: currRect.left + currRect.width / 2,
      y: currRect.top + currRect.height / 2
    }

    let bestNode = null
    let minDistance = Infinity

    // Geometric search for the closest element in the correct direction
    for (const node of this.nodes.values()) {
      if (node.id === this.focusedId || !node.element) continue

      const rect = node.element.getBoundingClientRect()
      // Ignore hidden or non-visible nodes
      if (rect.width === 0 || rect.height === 0) continue

      const center = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      }

      const dx = center.x - currCenter.x
      const dy = center.y - currCenter.y

      // Validate direction match
      if (direction === 'left' && dx >= -5) continue // dx must be negative
      if (direction === 'right' && dx <= 5) continue // dx must be positive
      if (direction === 'up' && dy >= -5) continue // dy must be negative
      if (direction === 'down' && dy <= 5) continue // dy must be positive

      // Weighted distance calculation:
      // Penalize orthogonal movement to prevent diagonal focus hopping.
      let distance = 0
      if (direction === 'left' || direction === 'right') {
        distance = (dx * dx) + 5 * (dy * dy)
      } else {
        distance = 5 * (dx * dx) + (dy * dy)
      }

      if (distance < minDistance) {
        minDistance = distance
        bestNode = node
      }
    }

    if (bestNode) {
      this.setFocus(bestNode.id)
    }
  }
}

export const spatialNav = new SpatialNavigationManager()

// React Hook to make a component focusable
export function useFocusable({ id, onSelect, onFocus, priority = 0 }) {
  const [focused, setFocused] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const unsub = spatialNav.subscribe(focusedId => {
      setFocused(focusedId === id)
    })

    if (ref.current) {
      spatialNav.register(id, ref.current, onSelect, onFocus, priority)
    }

    return () => {
      spatialNav.unregister(id)
      unsub()
    }
  }, [id, onSelect, onFocus, priority])

  return { ref, focused }
}
