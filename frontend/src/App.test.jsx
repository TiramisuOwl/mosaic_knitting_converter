import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Pattern Editor', () => {
  it('renders the pattern input and chart preview', () => {
    render(<App />);

    expect(
      screen.getByLabelText('Pattern Instructions')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Chart Preview')
    ).toBeInTheDocument();
  });

  it('disables Generate Chart when input is empty', () => {
    render(<App />);

    expect(
      screen.getByRole('button', { name: 'Generate Chart' })
    ).toBeDisabled();
  });

  it('enables Generate Chart when instructions are entered', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(
      screen.getByLabelText('Pattern Instructions'),
      'Row 1: k1, sl1, k1'
    );

    expect(
      screen.getByRole('button', { name: 'Generate Chart' })
    ).toBeEnabled();
  });

  it('sends entered instructions to the API', async () => {
    const user = userEvent.setup();

    const mockFetch = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          parsed_array: [' | ', '#', ' | ', ' ', ' | ', '#', 1],
          stitch_details: {
            1: ['knit', 'slip', 'knit'],
          },
        }),
      });

    try {
      render(<App />);

      await user.type(
        screen.getByLabelText('Pattern Instructions'),
        'Row 1: k1, sl1, k1'
      );

      await user.click(
        screen.getByRole('button', { name: 'Generate Chart' })
      );

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:8000/api/pattern',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            instructions: 'Row 1: k1, sl1, k1',
          }),
        })
      );
    } finally {
      mockFetch.mockRestore();
    }
  });

  it('displays stitch details when a chart cell is selected', async () => {
    const user = userEvent.setup();

    const mockFetch = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          parsed_array: [
            ' | ', '#',
            ' | ', '#',
            ' | ', '#',
            ' | ', ' ',
            ' | ', ' ',
            ' | ', '#',
            1,
          ],
          stitch_details: {
            1: ['knit', 'slip', 'slip', 'knit', 'knit', 'knit'],
          },
        }),
      });

    try {
      render(<App />);

      await user.type(
        screen.getByLabelText('Pattern Instructions'),
        'Row 1: Using A, k1, sl2, k3'
      );

      await user.click(
        screen.getByRole('button', { name: 'Generate Chart' })
      );

      const stitch = await screen.findByRole('button', {
        name: 'Row 1, Stitch 2: Slip (sl1)',
      });

      await user.click(stitch);

      expect(
        screen.getByText('Row:').parentElement
      ).toHaveTextContent('Row: 1');

      expect(
        screen.getByText('Stitch Position:').parentElement
      ).toHaveTextContent('Stitch Position: 2');

      expect(
        screen.getByText('Instruction:').parentElement
      ).toHaveTextContent('Instruction: Slip (sl1)');

      expect(
        screen.getByText('Stitch Color:').parentElement
      ).toHaveTextContent('Stitch Color: Color B');

      expect(stitch).toHaveAttribute('aria-pressed', 'true');
      expect(stitch).toHaveClass('selected');
    } finally {
      mockFetch.mockRestore();
    }
  });

  it('updates the selected stitch when another cell is clicked', async () => {
    const user = userEvent.setup();

    const mockFetch = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          parsed_array: [' | ', ' ', ' | ', '#', 1],
          stitch_details: {
            1: ['knit', 'slip'],
          },
        }),
      });

    try {
      render(<App />);

      await user.type(
        screen.getByLabelText('Pattern Instructions'),
        'Row 1: Using A, k1, sl1'
      );

      await user.click(
        screen.getByRole('button', { name: 'Generate Chart' })
      );

      const knitStitch = await screen.findByRole('button', {
        name: 'Row 1, Stitch 1: Knit (k1)',
      });

      const slipStitch = screen.getByRole('button', {
        name: 'Row 1, Stitch 2: Slip (sl1)',
      });

      await user.click(knitStitch);

      expect(knitStitch).toHaveAttribute('aria-pressed', 'true');
      expect(knitStitch).toHaveClass('selected');

      expect(
        screen.getByText('Stitch Position:').parentElement
      ).toHaveTextContent('Stitch Position: 1');

      expect(
        screen.getByText('Instruction:').parentElement
      ).toHaveTextContent('Instruction: Knit (k1)');

      await user.click(slipStitch);

      expect(knitStitch).toHaveAttribute('aria-pressed', 'false');
      expect(knitStitch).not.toHaveClass('selected');

      expect(slipStitch).toHaveAttribute('aria-pressed', 'true');
      expect(slipStitch).toHaveClass('selected');

      expect(
        screen.getByText('Stitch Position:').parentElement
      ).toHaveTextContent('Stitch Position: 2');

      expect(
        screen.getByText('Instruction:').parentElement
      ).toHaveTextContent('Instruction: Slip (sl1)');
    } finally {
      mockFetch.mockRestore();
    }
  });
});
