import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeContext';
import LoginPage from '../pages/LoginPage';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    login: vi.fn(),
  }),
}));

describe('LoginPage', () => {
  test('renders login form and demo account quick-fill buttons', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(screen.getAllByText('CollabDocs').length).toBeGreaterThan(0);
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Alice (Owner)'));
    expect(screen.getByPlaceholderText('you@example.com')).toHaveValue('alice@collabdocs.dev');
  });
});
