'use client';

import { useId, useRef, useState } from 'react';
import Button from './Button';
import { ArrowRight, Search } from 'lucide-react';
import Icon from './Icon';

/**
 * SearchField — search with a filled submit button, in a <form role="search">.
 * Uncontrolled by default; pass `value` + `onChange(text)` to control it.
 * `onSubmit(query)` receives the trimmed query (default submit is prevented).
 * `error` shows a message under the field and marks the input invalid.
 * `label` is shown above the field; with `hideLabel` it is kept for screen readers.
 * `size`: lg (default, 48→56, the primary search) · md (44→48) · sm (40→44, toolbar).
 * `buttonLabel={null}` drops the submit button
 * (live filtering), Enter still submits.
 * `suggestions` (string[]) opens a list under the field while it is active (focused): the field
 * and the list become one card. Typing filters the list; ↑/↓ move, Enter or a click searches that
 * term, Escape closes. `suggestionsLabel` names the list ("Carian popular").
 */
export default function SearchField({
  label = 'Cari dakwaan',
  hideLabel = false,
  placeholder = 'Cari dakwaan, topik atau kata kunci…',
  buttonLabel = 'Semak',
  name = 'q',
  value,
  defaultValue,
  onChange,
  error,
  action,
  onSubmit,
  size = 'lg',
  suggestions,
  suggestionsLabel = 'Carian popular',
  className = '',
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const listId = `${id}-list`;
  const listLabelId = `${id}-list-label`;
  const formRef = useRef(null);
  const inputRef = useRef(null);
  const [text, setText] = useState(value ?? defaultValue ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const query = (value ?? text).trim().toLowerCase();
  const items = (suggestions ?? []).filter((s) => !query || s.toLowerCase().includes(query));
  const expanded = open && items.length > 0;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const handleSubmit = (e) => {
    close();
    if (!onSubmit) return;
    e.preventDefault();
    onSubmit(new FormData(e.currentTarget).get(name)?.toString().trim() ?? '');
  };

  const choose = (term) => {
    close();
    setText(term);
    onChange?.(term);
    if (onSubmit) return onSubmit(term);
    if (inputRef.current) inputRef.current.value = term;
    formRef.current?.requestSubmit();
  };

  const handleKeyDown = (e) => {
    if (!suggestions?.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!expanded) return setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => {
        const next = i + step;
        if (next >= items.length) return -1;
        if (next < -1) return items.length - 1;
        return next;
      });
    } else if (e.key === 'Enter' && expanded && active >= 0) {
      e.preventDefault();
      choose(items[active]);
    } else if (e.key === 'Escape' && expanded) {
      e.preventDefault();
      close();
    }
  };

  const sizeClass = size === 'sm' || size === 'md' ? ` ui-search--${size}` : '';
  const field = (
    <div className={`ui-search${sizeClass}`} data-invalid={error ? '' : undefined}>
      <Icon icon={Search} size="lg" className="ui-search__icon" />
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="search"
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(e) => {
          setText(e.target.value);
          setActive(-1);
          if (suggestions) setOpen(true);
          onChange?.(e.target.value);
        }}
        onFocus={suggestions ? () => setOpen(true) : undefined}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="ui-search__input"
        autoComplete="off"
        {...(suggestions && {
          role: 'combobox',
          'aria-autocomplete': 'list',
          'aria-expanded': expanded,
          'aria-controls': listId,
          'aria-activedescendant': expanded && active >= 0 ? `${listId}-${active}` : undefined,
        })}
      />
      {buttonLabel && <Button type="submit">{buttonLabel}</Button>}
    </div>
  );

  return (
    <form ref={formRef} role="search" action={action} onSubmit={handleSubmit} className={`ui-field ${className}`.trim()}>
      <label htmlFor={id} className={hideLabel ? 'ui-sr-only' : 'ui-field__label'}>
        {label}
      </label>
      {suggestions ? (
        <div
          className={`ui-searchbox${sizeClass ? ` ui-searchbox--${size}` : ''}`}
          data-open={expanded ? '' : undefined}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
        >
          {field}
          <div className="ui-search__panel" hidden={!expanded}>
            <p id={listLabelId} className="ui-search__panel-label">{suggestionsLabel}</p>
            <ul id={listId} role="listbox" aria-labelledby={listLabelId} className="ui-search__list">
              {items.map((term, i) => (
                <li
                  key={term}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className="ui-search__option"
                  onPointerDown={(e) => e.preventDefault()}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(term)}
                >
                  <Icon icon={Search} className="ui-search__option-icon" />
                  <span className="ui-search__option-text">{term}</span>
                  <Icon icon={ArrowRight} className="ui-search__option-go" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        field
      )}
      {error && (
        <p id={errorId} className="ui-field__error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
