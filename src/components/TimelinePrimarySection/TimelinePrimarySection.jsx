import React from 'react'
import PropTypes from 'prop-types'
import classNames from 'classnames'
import { FaAngleDoubleLeft, FaAngleDoubleRight } from 'react-icons/fa'
import { inRange } from 'lodash'

import { DEFAULT_COLOR } from '../../constants'

import './TimelinePrimarySection.scss'
/**
 * Renders the primary collection information
 * @param {Object} param0
 * @param {Object} param0.data The timeline data
 * @param {Object} param0.visibleTemporalRange The visible temporal range
 * @param {Function} param0.onClickOffscreenData Callback function called when an offscreen data indicator is clicked
 */
export const TimelinePrimarySection = ({
  data,
  visibleTemporalRange,
  onClickOffscreenData
}) => (
  <section className="edsc-timeline-primary-section">
    <ul className="edsc-timeline-primary-section__entries">
      {
        data && data.map((entry, i) => {
          const {
            id,
            intervals,
            title,
            color = DEFAULT_COLOR
          } = entry

          const { end: visibleEnd, start: visibleStart } = visibleTemporalRange

          const intervalsBeforeVisibleRange = []
          const intervalsAfterVisibleRange = []
          const intervalsInVisibleRange = []

          intervals.forEach((interval) => {
            const [intervalStart, intervalEnd] = interval

            // Push any intervals that end before the visible start
            if (intervalEnd < visibleStart) {
              intervalsBeforeVisibleRange.push(interval)
            }

            // Push any intervals that start before the visible end
            if (intervalStart > visibleEnd) {
              intervalsAfterVisibleRange.push(interval)
            }

            // Push any intervals that either start or end between the visible start or visible end, or
            // if the start is before the visible start AND the end is after the visible end
            if (
              inRange(intervalStart, visibleStart, visibleEnd)
              || inRange(intervalEnd, visibleStart, visibleEnd)
              || (intervalStart < visibleStart && intervalEnd > visibleEnd)
            ) {
              intervalsInVisibleRange.push(interval)
            }
          })

          // Only treat the offscreen data markers as actionable when there is no data
          // currently in view and data exists on that side of the visible range
          const showBeforeMarker = !intervalsInVisibleRange.length
            && intervalsBeforeVisibleRange.length > 0
          const showAfterMarker = !intervalsInVisibleRange.length
            && intervalsAfterVisibleRange.length > 0

          const noVisibleDataBeforeMarkerClassnames = classNames([
            'edsc-timeline-primary-section__no-visible-data-marker',
            'edsc-timeline-primary-section__no-visible-data-marker--before',
            {
              'edsc-timeline-primary-section__no-visible-data-marker--is-visible': showBeforeMarker
            }
          ])

          const noVisibleDataAfterMarkerClassnames = classNames([
            'edsc-timeline-primary-section__no-visible-data-marker',
            'edsc-timeline-primary-section__no-visible-data-marker--before',
            {
              'edsc-timeline-primary-section__no-visible-data-marker--is-visible': showAfterMarker
            }
          ])

          // The closest offscreen interval on each side is used to determine where to
          // center the timeline when its marker is clicked
          const closestBeforeInterval = intervalsBeforeVisibleRange[
            intervalsBeforeVisibleRange.length - 1
          ]
          const closestAfterInterval = intervalsAfterVisibleRange[0]

          const beforeCenterTimestamp = closestBeforeInterval
            ? (closestBeforeInterval[0] + closestBeforeInterval[1]) / 2
            : null
          const afterCenterTimestamp = closestAfterInterval
            ? (closestAfterInterval[0] + closestAfterInterval[1]) / 2
            : null

          const key = `${id}-${i}`

          return (
            <li
              className="edsc-timeline-primary-section__entry"
              key={key}
              title={title}
            >
              <button
                type="button"
                className={noVisibleDataBeforeMarkerClassnames}
                disabled={!showBeforeMarker}
                onClick={() => onClickOffscreenData(beforeCenterTimestamp, id)}
                title={`Center timeline on ${title} data`}
                aria-label={`Center timeline on ${title} data before the current view`}
              >
                <FaAngleDoubleLeft
                  className="edsc-timeline-primary-section__no-visible-data-icon"
                  style={
                    {
                      fill: color
                    }
                  }
                />
              </button>
              <div className="edsc-timeline-primary-section__primary">
                <div className="edsc-timeline-primary-section__title-wrapper">
                  <h3
                    className="edsc-timeline-primary-section__title"
                    title={title}
                  >
                    {title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                className={noVisibleDataAfterMarkerClassnames}
                disabled={!showAfterMarker}
                onClick={() => onClickOffscreenData(afterCenterTimestamp, id)}
                title={`Center timeline on ${title} data`}
                aria-label={`Center timeline on ${title} data after the current view`}
              >
                <FaAngleDoubleRight
                  className="edsc-timeline-primary-section__no-visible-data-icon"
                  style={
                    {
                      fill: color
                    }
                  }
                />
              </button>
            </li>
          )
        })
      }
    </ul>
  </section>
)

TimelinePrimarySection.defaultProps = {
  onClickOffscreenData: () => {}
}

TimelinePrimarySection.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      title: PropTypes.string,
      color: PropTypes.string,
      intervals: PropTypes.arrayOf(
        PropTypes.arrayOf(
          PropTypes.number
        ) // [start, end, number of items in interval]
      ).isRequired
    })
  ).isRequired,
  visibleTemporalRange: PropTypes.shape({
    end: PropTypes.number,
    start: PropTypes.number
  }).isRequired,
  onClickOffscreenData: PropTypes.func
}
