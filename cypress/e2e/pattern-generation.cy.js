
describe('Mosaic Knitting Converter - System Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('disables Generate Chart when input is empty', () => {
    cy.contains('button', 'Generate Chart')
      .should('be.disabled');
  });

  it('generates a visual chart from knitting instructions', () => {
    cy.get('#pattern-text')
      .type('Row 1: k1, sl1, k1');

    cy.contains('button', 'Generate Chart')
      .click();

    cy.get('.pattern-chart')
      .should('be.visible');

    cy.get('.chart-row')
      .should('have.length', 1);

    cy.get('.chart-cell')
      .should('have.length', 3);

    cy.get('.row-number')
      .should('contain', '1');
  });

  it('updates the chart when instructions are changed', () => {
    cy.get('#pattern-text')
      .type('Row 1: k1, sl1, k1');

    cy.contains('button', 'Generate Chart')
      .click();

    cy.get('.chart-cell')
      .should('have.length', 3);

    cy.get('#pattern-text')
      .clear()
      .type('Row 1: k1, sl1, k1, sl1, k1');

    cy.contains('button', 'Generate Chart')
      .click();

    cy.get('.chart-cell')
      .should('have.length', 5);
  });
  it('displays stitch details when a chart cell is clicked', () => {
  cy.get('#pattern-text')
    .type('Row 1: Using A, k1, sl2, k3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .should('have.length', 6);

  cy.get('.chart-cell')
    .last()
    .click();

  cy.get('.stitch-details')
    .should('be.visible')
    .and('contain.text', 'Row: 1')
    .and('contain.text', 'Stitch Position: 1')
    .and('contain.text', 'Instruction: Knit (k1)')
    .and('contain.text', 'Stitch Color: Color A');
});
it('updates stitch details when another cell is selected', () => {
  cy.get('#pattern-text')
    .type('Row 1: Using A, k1, sl2, k3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .last()
    .click();

  cy.get('.stitch-details')
    .should('contain.text', 'Instruction: Knit (k1)');

  cy.get('.chart-cell')
    .eq(4)
    .click();

  cy.get('.stitch-details')
    .should('contain.text', 'Stitch Position: 2')
    .and('contain.text', 'Instruction: Slip (sl1)')
    .and('contain.text', 'Stitch Color: Color B');
});
it('highlights only the selected chart cell', () => {
  cy.get('#pattern-text')
    .type('Row 1: Using A, k1, sl2, k3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .last()
    .click()
    .should('have.class', 'selected')
    .and('have.attr', 'aria-pressed', 'true');

  cy.get('.chart-cell')
    .eq(4)
    .click()
    .should('have.class', 'selected');

  cy.get('.chart-cell')
    .last()
    .should('not.have.class', 'selected')
    .and('have.attr', 'aria-pressed', 'false');

  cy.get('.chart-cell.selected')
    .should('have.length', 1);
});
it('displays the correct stitch instruction across different rows', () => {
  cy.get('#pattern-text')
    .type(
      'Row 1: Using A, k2, sl1, k3\n' +
      'Row 3: Using B, sl2, k1, sl3'
    );

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-row')
    .should('have.length', 2);

  cy.get('.chart-row')
    .first()
    .find('.chart-cell')
    .last()
    .click();

  cy.get('.stitch-details')
    .should('contain.text', 'Row: 3')
    .and('contain.text', 'Stitch Position: 1')
    .and('contain.text', 'Instruction: Slip (sl1)');

  cy.get('.chart-row')
    .last()
    .find('.chart-cell')
    .last()
    .click();

  cy.get('.stitch-details')
    .should('contain.text', 'Row: 1')
    .and('contain.text', 'Stitch Position: 1')
    .and('contain.text', 'Instruction: Knit (k1)');
});
it('provides stitch details in the chart cell tooltip', () => {
  cy.get('#pattern-text')
    .type('Row 1: Using A, k1, sl2, k3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .last()
    .should(
      'have.attr',
      'data-tooltip',
      'Row 1, Stitch 1: Knit (k1)'
    );

  cy.get('.chart-cell')
    .eq(4)
    .should(
      'have.attr',
      'data-tooltip',
      'Row 1, Stitch 2: Slip (sl1)'
    );
});
it('clears selected stitch details when a new chart is generated', () => {
  cy.get('#pattern-text')
    .type('Row 1: Using A, k1, sl2, k3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .last()
    .click();

  cy.get('.chart-cell.selected')
    .should('have.length', 1);

  cy.get('#pattern-text')
    .clear()
    .type('Row 1: Using B, sl3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .should('have.length', 3);

  cy.get('.chart-cell.selected')
    .should('not.exist');

  cy.get('.stitch-details')
    .should(
      'contain.text',
      'Select a stitch on the chart to view its details.'
    );
});
it('preserves selected stitch details when pattern colors change', () => {
  cy.get('#pattern-text')
    .type('Row 1: Using A, k1, sl2, k3');

  cy.contains('button', 'Generate Chart')
    .click();

  cy.get('.chart-cell')
    .last()
    .click();

  cy.get('#color-a')
    .invoke('val', '#FF0000')
    .trigger('input')
    .trigger('change');

  cy.get('.chart-cell')
    .last()
    .should('have.class', 'selected')
    .and('have.css', 'background-color', 'rgb(255, 0, 0)');

  cy.get('.stitch-details')
    .should('contain.text', 'Row: 1')
    .and('contain.text', 'Stitch Position: 1')
    .and('contain.text', 'Instruction: Knit (k1)');
});
});
