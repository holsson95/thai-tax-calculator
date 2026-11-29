import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import ResidencyCounter from '../ResidencyCounter';
import ResidencyCounterPage from '../../../pages/ResidencyCounterPage';

const renderCounter = () =>
  render(
    <MemoryRouter>
      <ResidencyCounter />
    </MemoryRouter>
  );

const setStay = (n: number, arrival: string, departure = '') => {
  const trip = screen.getAllByTestId('rc-trip')[n];
  fireEvent.change(within(trip).getByLabelText('Arrived'), { target: { value: arrival } });
  fireEvent.change(within(trip).getByLabelText('Left (or will leave)'), { target: { value: departure } });
};

describe('ResidencyCounter', () => {
  it('asks for dates before showing a result', () => {
    renderCounter();
    expect(screen.queryByTestId('rc-result')).not.toBeInTheDocument();
  });

  it('adds up stays and says when you are resident', () => {
    renderCounter();
    setStay(0, '2026-01-05', '2026-05-31');
    fireEvent.click(screen.getByText('+ Add another stay'));
    setStay(1, '2026-10-01', '2026-11-30');
    expect(screen.getByTestId('rc-any')).toHaveTextContent('208');
    expect(screen.getByTestId('rc-status')).toHaveTextContent('Thai tax resident');
    expect(screen.getByTestId('rc-status')).toHaveTextContent('2 November 2026');
  });

  it('shows days left when under 180', () => {
    renderCounter();
    setStay(0, '2026-01-01', '2026-03-31');
    expect(screen.getByTestId('rc-any')).toHaveTextContent('90');
    expect(screen.getByTestId('rc-status')).toHaveTextContent('Not a Thai tax resident');
    expect(screen.getByTestId('rc-status')).toHaveTextContent('up to 89 days more');
  });

  it('says when the result depends on how part days are counted', () => {
    renderCounter();
    setStay(0, '2026-01-01', '2026-06-29');
    expect(screen.getByTestId('rc-status')).toHaveTextContent('Too close to call');
    expect(screen.getByTestId('rc-status')).toHaveTextContent('180 days counting arrival and departure days, but 178 days');
  });

  it('flags a departure before the arrival', () => {
    renderCounter();
    setStay(0, '2026-05-10', '2026-05-01');
    expect(screen.getByText('The departure date is before the arrival date.')).toBeInTheDocument();
  });

  it('changing the year recounts', () => {
    renderCounter();
    setStay(0, '2025-11-01');
    expect(screen.getByTestId('rc-any')).toHaveTextContent('365');
    fireEvent.change(screen.getByLabelText('Tax year'), { target: { value: '2025' } });
    expect(screen.getByTestId('rc-any')).toHaveTextContent('61');
  });

  it('removes a stay', () => {
    renderCounter();
    setStay(0, '2026-01-01', '2026-01-10');
    fireEvent.click(screen.getByText('+ Add another stay'));
    setStay(1, '2026-02-01', '2026-02-10');
    expect(screen.getByTestId('rc-any')).toHaveTextContent('20');
    fireEvent.click(screen.getByLabelText('Remove stay 2'));
    expect(screen.getByTestId('rc-any')).toHaveTextContent('10');
  });
});

describe('ResidencyCounterPage', () => {
  it('worked examples come from the same count', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <ResidencyCounterPage />
        </MemoryRouter>
      </HelmetProvider>
    );
    const table = screen.getByTestId('rc-examples-table');
    const row = (label: string) => within(table).getByText(label).closest('tr')!;
    expect(row('Winter in Thailand')).toHaveTextContent('166');
    expect(row('Winter in Thailand')).toHaveTextContent('Not resident');
    expect(row('Two long stays')).toHaveTextContent('208');
    expect(row('Just over the line')).toHaveTextContent('Too close to call');
    expect(row('A border run')).toHaveTextContent('181');
    expect(row('A border run')).toHaveTextContent('178');
  });
});
