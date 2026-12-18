/* Chat construct: open-ended input with coach hints. Pure function of the message list. */
(function (K) {
  const { h } = K;
  K.Chat = function (o) {
    const log = h('div', { class: 'chat-log' }, o.messages.map(m => {
      if (m.who === 'read') return h('div', { class: 'msg read' }, 'Read as: ', h('i', null, m.t), m.onFix ? h('button', { onclick: m.onFix }, 'Not what I meant') : null);
      return h('div', { class: 'msg ' + m.who }, m.name ? h('span', { class: 'who' }, m.name) : null, m.t, m.chips ? h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px', marginTop: '10px' } }, m.chips.map(c => h('button', { class: 'pick', style: { whiteSpace: 'normal', textAlign: 'left', fontWeight: 500 }, onclick: c.on }, c.t))) : null);
    }));
    const ta = h('textarea', { placeholder: o.placeholder || 'Type your reply. Say it the way you would in the meeting.', disabled: o.disabled });
    const send = () => { const v = ta.value.trim(); if (v) o.onSend(v); };
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    const el = h('div', { class: 'chat' }, log,
      o.hints && o.hints.length ? h('div', { class: 'chat-hints' }, h('span', { class: 'muted small', style: { alignSelf: 'center' } }, 'Hints:'), o.hints.map(x => h('button', { class: 'pick', onclick: () => o.onHint(x) }, x.label))) : null,
      h('div', { class: 'chat-in' }, ta, h('button', { class: 'btn', disabled: o.disabled, onclick: send }, 'Send')));
    requestAnimationFrameSafe(() => { log.scrollTop = log.scrollHeight; if (!o.disabled) ta.focus(); });
    return el;
  };
  // UI housekeeping only (scroll to the newest message); never used to drive time.
  function requestAnimationFrameSafe(fn) { setTimeout(fn, 0); }
})(window.K);
