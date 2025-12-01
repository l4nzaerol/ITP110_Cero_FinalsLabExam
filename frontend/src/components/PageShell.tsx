import type { ReactNode } from 'react';
import NavBar from './NavBar';

type Props = {
  children: ReactNode;
  hero?: ReactNode;
};

const PageShell = ({ children, hero }: Props) => {
  return (
    <div className="page-shell">
      <NavBar />
      {hero}
      <main>{children}</main>
      <footer style={{ padding: '2rem', textAlign: 'center', opacity: 0.7 }}>
        Gilas Pilipinas — real-time basketball training management.
      </footer>
    </div>
  );
};

export default PageShell;

