import { getByTestId } from '../support/getByTestId'

// The timeline's width-dependent state (including the value used to position the temporal
// range tooltip) is populated asynchronously by a ResizeObserver callback after mount/resize.
// `intervalListWidthInPixels` is set in that same callback and drives `timelineList`'s inline
// `width` style, so waiting for that style to become a real pixel value is a deterministic,
// DOM-observable signal that the ResizeObserver has already fired - rather than guessing with
// a fixed wait.
const waitForTimelineListToBeMeasured = () => {
  getByTestId('timelineList').should(($el) => {
    const { width } = $el[0].style

    expect(parseFloat(width)).to.be.greaterThan(0)
  })
}

describe('Window resizing', () => {
  it('resizing the window updates the timeline', () => {
    cy.visit('/temporalRange')
    waitForTimelineListToBeMeasured()

    // Mouse over the temporal range
    getByTestId('timelineList').rightclick()

    getByTestId('center').should('have.text', 'Center:Fri, 01 Jan 2021 00:00:00 GMT')
    getByTestId('tooltip').should('have.text', '15 Dec 2020 05:30:49 to 16 Jan 2021 03:01:38')
    getByTestId('tooltip').should('have.css', 'left', '696.847px')
    getByTestId('tooltip').should('have.css', 'bottom', '2px')

    // Change the window from 1400x1100 to 1000x1100
    cy.viewport(1000, 1100)
    waitForTimelineListToBeMeasured()

    // Mouse over the temporal range
    getByTestId('timelineList').rightclick()

    getByTestId('center').should('have.text', 'Center:Fri, 01 Jan 2021 00:00:00 GMT')
    getByTestId('tooltip').should('have.text', '15 Dec 2020 05:30:49 to 16 Jan 2021 03:01:38')
    getByTestId('tooltip').should('have.css', 'left', '497.748px')
    getByTestId('tooltip').should('have.css', 'bottom', '2px')

    // Drag the timeline a little
    getByTestId('timeline')
      .trigger('pointerdown', 500, 25, { pointerId: 1 })
      .trigger('pointermove', 450, 25, { pointerId: 1 })
      .trigger('pointerup', { pointerId: 1 })

    getByTestId('center').should('have.text', 'Center:Mon, 18 Jan 2021 03:43:12 GMT')
    getByTestId('tooltip').should('have.text', '15 Dec 2020 05:30:49 to 16 Jan 2021 03:01:38')
    getByTestId('tooltip').should('have.css', 'left', '450.748px')
    getByTestId('tooltip').should('have.css', 'bottom', '2px')

    // Reset the window size
    cy.viewport(1400, 1100)
    waitForTimelineListToBeMeasured()

    // Mouse over the temporal range
    getByTestId('timelineList').rightclick()

    getByTestId('center').should('have.text', 'Center:Mon, 18 Jan 2021 03:43:12 GMT')
    getByTestId('tooltip').should('have.text', '15 Dec 2020 05:30:49 to 16 Jan 2021 03:01:38')
    getByTestId('tooltip').should('have.css', 'left', '631.047px')
    getByTestId('tooltip').should('have.css', 'bottom', '2px')
  })
})
