import React from 'react'
import { Icon } from '../layout/icons.jsx'
export default function Race() {
  return (
    <dialog id="px-race" aria-label="Tide Rush speedboat race">
      <div>
        <div className="dlg-bar">
          <strong>Tide Rush</strong>
          <span id="tr-clock">30 s</span>
          <span id="tr-score">0 pts</span>
          <button className="circle" id="tr-pause" aria-label="Pause game">
            <Icon name="pause" />
          </button>
          <button className="circle" data-close aria-label="Exit race">
            <Icon name="x" />
          </button>
        </div>
        <div className="tr-scene">
          <canvas
            id="tr-track"
            width="1152"
            height="648"
            aria-label="Ocean course with three lanes. Steer through the bright gates."
          ></canvas>
          <div id="tr-message">
            <strong id="tr-result"></strong>
            <span id="tr-caption"></span>
            <button id="tr-resume">Start race</button>
          </div>
        </div>
        <div className="tr-keys" role="group" aria-label="Steering">
          <button data-lane="-1">Left</button>
          <button data-lane="0">Centre</button>
          <button data-lane="1">Right</button>
        </div>
        <p>Tap a lane or steer with A and D. Use Space to pause.</p>
        <div className="sr" role="status" id="tr-speak"></div>
      </div>
    </dialog>
  )
}
