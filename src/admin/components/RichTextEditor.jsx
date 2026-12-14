import { useEffect, useId, useRef, useState } from 'react';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, RemoveFormatting } from 'lucide-react';
import { adminApi } from '../../services/adminApi';

const CORE_LINKS = [
  { label: 'Home (/)', url: '/' },
  { label: 'About Us (/about-us/)', url: '/about-us/' },
  { label: 'Providers (/providers/)', url: '/providers/' },
  { label: 'Specialties (/specialty/)', url: '/specialty/' },
  { label: 'Blogs (/blogs/)', url: '/blogs/' },
  { label: 'Contact Us (/contact-us/)', url: '/contact-us/' },
  { label: 'Request Appointment (/request-an-appointment/)', url: '/request-an-appointment/' },
];

export default function RichTextEditor({ value = '', onChange, placeholder = 'Write content here...' }) {
  const editorRef = useRef(null);
  const datalistId = useId();
  const [showLinkBox, setShowLinkBox] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [internalTargets, setInternalTargets] = useState(CORE_LINKS);
  const [savedRange, setSavedRange] = useState(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      adminApi.listLocations({ limit: 100 }),
      adminApi.listBlogs({}),
    ]).then(([locRes, blogRes]) => {
      if (!active) return;
      const items = [...CORE_LINKS];
      if (locRes.status === 'fulfilled') {
        for (const l of locRes.value?.data || []) {
          items.push({ label: `Location: ${l.name} (/${l.slug}/)`, url: `/${l.slug}/` });
        }
      }
      if (blogRes.status === 'fulfilled') {
        for (const b of blogRes.value || []) {
          items.push({ label: `Blog: ${b.title} (/${b.slug}/)`, url: `/${b.slug}/` });
        }
      }
      setInternalTargets(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const emitChange = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const openLinkModal = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      setSavedRange(sel.getRangeAt(0).cloneRange());
      setLinkText(sel.toString());
    } else {
      setSavedRange(null);
      setLinkText('');
    }
    setLinkUrl('');
    setShowLinkBox((v) => !v);
  };

  const insertInternalLink = () => {
    if (!linkUrl.trim()) return;
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (savedRange && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange);
    }
    const anchorLabel = linkText.trim() || linkUrl.trim();
    const safeUrl = linkUrl.trim().replace(/"/g, '&quot;');
    const safeLabel = anchorLabel.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    document.execCommand('insertHTML', false, `<a href="${safeUrl}">${safeLabel}</a>`);
    setShowLinkBox(false);
    setLinkText('');
    emitChange();
  };

  return (
    <div style={{ border: '1.5px solid var(--color-border)', borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          padding: '8px 10px',
          background: '#f8fafc',
          borderBottom: '1px solid var(--color-border-light)',
          alignItems: 'center',
        }}
      >
        <button type="button" className="admin-action-btn" title="Bold" onClick={() => exec('bold')}>
          <Bold size={15} />
        </button>
        <button type="button" className="admin-action-btn" title="Italic" onClick={() => exec('italic')}>
          <Italic size={15} />
        </button>
        <button type="button" className="admin-action-btn" title="Heading 2" onClick={() => exec('formatBlock', '<h2>')}>
          <Heading2 size={15} />
        </button>
        <button type="button" className="admin-action-btn" title="Heading 3" onClick={() => exec('formatBlock', '<h3>')}>
          <Heading3 size={15} />
        </button>
        <button type="button" className="admin-action-btn" title="Bullet List" onClick={() => exec('insertUnorderedList')}>
          <List size={15} />
        </button>
        <button type="button" className="admin-action-btn" title="Numbered List" onClick={() => exec('insertOrderedList')}>
          <ListOrdered size={15} />
        </button>
        <button type="button" className="admin-action-btn" title="Clear Formatting" onClick={() => exec('removeFormat')}>
          <RemoveFormatting size={15} />
        </button>
        <button
          type="button"
          className="btn btn-outline-teal btn-sm"
          style={{ marginLeft: 'auto', padding: '5px 10px', fontSize: 12.5 }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={openLinkModal}
        >
          <Link2 size={14} />
          <span>Interlink Page</span>
        </button>
      </div>

      {showLinkBox && (
        <div
          style={{
            padding: 12,
            background: '#f0fdfa',
            borderBottom: '1px solid var(--color-border)',
            display: 'grid',
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--color-navy-900)' }}>
            Insert Internal Link (Interlinking)
          </div>
          <div className="admin-form-grid" style={{ gap: 8 }}>
            <div className="admin-field">
              <label className="admin-label">Link URL</label>
              <input
                type="text"
                list={datalistId}
                className="admin-input"
                placeholder="e.g., /pain-management/ or https://..."
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
              />
              <datalist id={datalistId}>
                {internalTargets.map((t) => (
                  <option key={t.url} value={t.url}>
                    {t.label}
                  </option>
                ))}
              </datalist>
            </div>
            <div className="admin-field">
              <label className="admin-label">Anchor Text (or leave selected text)</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g., physical therapy in Brooklyn"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline-teal btn-sm" onClick={() => setShowLinkBox(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={insertInternalLink}>
              Insert Link
            </button>
          </div>
        </div>
      )}

      <div
        ref={editorRef}
        className="rich-editor-content"
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        data-placeholder={placeholder}
        style={{
          minHeight: 190,
          padding: 12,
          fontSize: 14,
          lineHeight: 1.65,
          outline: 'none',
        }}
      />
    </div>
  );
}
