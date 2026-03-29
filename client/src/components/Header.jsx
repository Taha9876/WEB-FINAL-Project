import { Bell, Search } from 'lucide-react';

export default function Header({ title, subtitle }) {
  return (
    <header className="main-header">
      <div className="header-left">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="header-right">
        <button className="header-btn" title="Search">
          <Search size={18} />
        </button>
        <button className="header-btn" title="Notifications">
          <Bell size={18} />
        </button>
      </div>
    </header>
  );
}
