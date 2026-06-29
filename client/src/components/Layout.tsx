import type { ReactNode } from 'react';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: ReactNode;
  withSuggestions?: boolean;
  suggestions?: ReactNode;
}

export default function Layout({ children, withSuggestions, suggestions }: LayoutProps) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className={`main-content ${withSuggestions ? 'with-suggestions' : ''}`}>
        {children}
        {withSuggestions && suggestions && (
          <aside className="feed-suggestions">{suggestions}</aside>
        )}
      </main>
    </div>
  );
}
