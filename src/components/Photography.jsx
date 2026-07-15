import { useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { photoCategories, photos } from '../data/content'

export default function Photography() {
  const [filter, setFilter] = useState('All')
  const visible = filter === 'All' ? photos : photos.filter((photo) => photo.category === filter)

  return (
    <section className="section photo-section" id="photography">
      <div className="section-shell">
        <div className="section-heading photo-heading">
          <div><p className="section-kicker">Photography</p><h2>Noticing the<br />in-between.</h2></div>
          <p>A growing visual journal of places, people and quiet everyday details.</p>
        </div>
        <div className="photo-filters" role="group" aria-label="Filter photography">
          {photoCategories.map((category) => (
            <button className={filter === category ? 'active' : ''} onClick={() => setFilter(category)} key={category}>{category}</button>
          ))}
        </div>
        <div className="masonry-grid">
          {visible.map((photo, index) => (
            <figure className={`photo-placeholder photo-placeholder--${photo.ratio}`} key={`${photo.label}-${index}`}>
              <div className="photo-noise" />
              <ImageIcon size={28} strokeWidth={1.3} />
              <figcaption><span>{photo.category}</span><strong>{photo.label}</strong></figcaption>
              <span className="photo-index">0{index + 1}</span>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
