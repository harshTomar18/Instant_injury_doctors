import { Search } from 'lucide-react';

export default function SearchFilter({ search, onSearch, placeholder = 'Search...', children }) {
  return (
    <div className="admin-toolbar">
      <div style={{ position: 'relative', minWidth: 240 }}>
        <Search
          size={16}
          style={{
            position: 'absolute',
            left: 11,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-text-muted)',
          }}
        />
        <input
          type="search"
          className="admin-input"
          style={{ paddingLeft: 34 }}
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
        />
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>{children}</div>
    </div>
  );
}
