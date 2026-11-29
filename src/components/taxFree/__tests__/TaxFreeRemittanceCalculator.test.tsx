import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import TaxFreeRemittanceCalculator from '../TaxFreeRemittanceCalculator';
import TaxFreeRemittancePage from '../../../pages/TaxFreeRemittancePage';

const renderCalc = () =>
  render(
    <MemoryRouter>
      <TaxFreeRemittanceCalculator />
    </MemoryRouter>
  );

const pension = (country: string, type: string) => {
  fireEvent.change(screen.getByLabelText('Country paying the pension'), { target: { value: country } });
  fireEvent.change(screen.getByLabelText('Pension type'), { target: { value: type } });
};

describe('TaxFreeRemittanceCalculator', () => {
  it('asks for days before showing a result', () => {
    renderCalc();
    expect(screen.getByText(/Enter your days in Thailand/)).toBeInTheDocument();
    expect(screen.queryByTestId('tf-result')).not.toBeInTheDocument();
  });

  it('UK workplace pension: 310,000 under 65, 500,000 at 65+', () => {
    renderCalc();
    fireEvent.change(screen.getByLabelText('Days in Thailand this year'), { target: { value: '200' } });
    pension('GB', 'private_occupational');
    expect(screen.getByTestId('tf-max')).toHaveTextContent('฿310,000');
    fireEvent.click(screen.getByLabelText('I am 65 or older'));
    expect(screen.getByTestId('tf-max')).toHaveTextContent('฿500,000');
    expect(screen.getByText('Income exemption, age 65+')).toBeInTheDocument();
  });

  it('a treaty-exempt pension has no limit', () => {
    renderCalc();
    fireEvent.change(screen.getByLabelText('Days in Thailand this year'), { target: { value: '200' } });
    pension('US', 'social_security');
    expect(within(screen.getByTestId('tf-result')).getByText('No limit')).toBeInTheDocument();
  });

  it('Thai income lowers the limit', () => {
    renderCalc();
    fireEvent.change(screen.getByLabelText('Days in Thailand this year'), { target: { value: '200' } });
    pension('GB', 'private_occupational');
    fireEvent.change(screen.getByLabelText('Thai salary'), { target: { value: '200000' } });
    expect(screen.getByTestId('tf-max')).toHaveTextContent('฿110,000');
    expect(screen.getByText('Less: used by your Thai income')).toBeInTheDocument();
  });

  it('says when the treaty is unclear', () => {
    renderCalc();
    fireEvent.change(screen.getByLabelText('Days in Thailand this year'), { target: { value: '200' } });
    pension('DE', 'aged_state_pension');
    expect(screen.getByTestId('tf-treaty-unclear')).toBeInTheDocument();
  });

  it('a treaty claim with an article gives no limit and shows the fallback limit', () => {
    renderCalc();
    fireEvent.change(screen.getByLabelText('Days in Thailand this year'), { target: { value: '200' } });
    pension('DE', 'aged_state_pension');
    fireEvent.click(screen.getByLabelText(/My treaty makes this pension taxable only in/));
    expect(screen.getByTestId('tf-max')).toHaveTextContent('฿210,000');
    fireEvent.change(screen.getByLabelText('Treaty article you rely on'), { target: { value: 'Art. 18' } });
    expect(within(screen.getByTestId('tf-result')).getByText('No limit')).toBeInTheDocument();
    expect(screen.getByTestId('tf-claim-fallback')).toHaveTextContent('฿210,000');
  });

  it('changing the pension clears the claim', () => {
    renderCalc();
    fireEvent.change(screen.getByLabelText('Days in Thailand this year'), { target: { value: '200' } });
    pension('DE', 'aged_state_pension');
    fireEvent.click(screen.getByLabelText(/My treaty makes this pension taxable only in/));
    fireEvent.change(screen.getByLabelText('Treaty article you rely on'), { target: { value: 'Art. 18' } });
    fireEvent.change(screen.getByLabelText('Pension type'), { target: { value: 'private_occupational' } });
    fireEvent.change(screen.getByLabelText('Pension type'), { target: { value: 'aged_state_pension' } });
    expect(screen.getByLabelText(/My treaty makes this pension taxable only in/)).not.toBeChecked();
    expect(screen.getByTestId('tf-max')).toHaveTextContent('฿210,000');
  });
});

describe('TaxFreeRemittancePage', () => {
  it('renders the examples table from the same calculation', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <TaxFreeRemittancePage />
        </MemoryRouter>
      </HelmetProvider>
    );
    const table = screen.getByTestId('tf-examples-table');
    const row = within(table).getByText('UK workplace pension').closest('tr')!;
    expect(row).toHaveTextContent('฿310,000');
    expect(row).toHaveTextContent('฿500,000');
    expect(within(within(table).getByText('UK State Pension').closest('tr')!).getByText('฿400,000')).toBeInTheDocument();
    expect(within(within(table).getByText('US Social Security').closest('tr')!).getAllByText('No limit (treaty)')).toHaveLength(2);
  });
});
