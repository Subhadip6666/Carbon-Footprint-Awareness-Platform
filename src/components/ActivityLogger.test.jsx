import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ActivityLogger from './ActivityLogger';

// Mock profile for all tests
const mockProfile = { region: 'IN', energyTariff: 'standard' };
const mockOnSave = vi.fn();
const mockOnClose = vi.fn();

function renderLogger() {
  return render(
    <ActivityLogger
      profile={mockProfile}
      onSave={mockOnSave}
      onClose={mockOnClose}
    />
  );
}

/**
 * Helper: select a subtype, set a quantity, and submit the form.
 * Uses direct form submission to bypass the disabled submit button
 * (which is intentionally disabled for invalid inputs).
 */
function fillAndSubmit(subtypeValue, quantityValue) {
  const subtypeSelect = screen.getByLabelText('Activity Type');
  fireEvent.change(subtypeSelect, { target: { value: subtypeValue } });

  const quantityInput = screen.getByLabelText(/Quantity/);
  fireEvent.change(quantityInput, { target: { value: quantityValue } });

  // Submit the form directly (bypasses the disabled button guard)
  const form = screen.getByRole('button', { name: /Log Activity/i }).closest('form');
  fireEvent.submit(form);
}

describe('ActivityLogger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('rejects negative quantity input', async () => {
    renderLogger();
    fillAndSubmit('car_petrol', '-5');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  test('rejects non-numeric input', async () => {
    renderLogger();
    fillAndSubmit('car_petrol', 'abc');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  test('rejects quantity above 100000', async () => {
    renderLogger();
    fillAndSubmit('car_petrol', '100001');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  test('shows inline error message on invalid input', async () => {
    renderLogger();
    fillAndSubmit('car_petrol', '');

    const alert = await screen.findByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toBeTruthy();
  });

  test('submits successfully with valid input', async () => {
    renderLogger();
    fillAndSubmit('car_petrol', '50');

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledTimes(1);
    });

    const savedActivity = mockOnSave.mock.calls[0][0];
    expect(savedActivity.category).toBe('transport');
    expect(savedActivity.subtype).toBe('car_petrol');
    expect(savedActivity.quantity).toBe(50);
  });
});
