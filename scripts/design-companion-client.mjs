const question = document.querySelector('#question');
const width = document.querySelector('#width');
const status = document.querySelector('#status');
const options = document.querySelector('#options');
let revision;
let focusedOption;
let disconnected = false;

width.addEventListener('change', (event) => {
  options.dataset.width = event.target.value;
});

function announceSelection(screen) {
  for (const button of options.querySelectorAll('[data-option]')) {
    button.setAttribute('aria-pressed', String(button.dataset.option === screen.selected));
  }
  const title = screen.options.find(({ id }) => id === screen.selected)?.title;
  const message = title ? `Preference recorded: ${title}.` : '';
  if (status.textContent !== message) status.textContent = message;
}

function optionCard(screen, option) {
  const article = document.createElement('article');
  const heading = document.createElement('h2');
  heading.textContent = option.title;
  const choose = document.createElement('button');
  choose.textContent = `Prefer ${option.title}`;
  choose.dataset.option = option.id;
  choose.addEventListener('click', async () => {
    try {
      const response = await fetch('/selection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screenId: screen.id,
          revision: screen.revision,
          optionId: option.id,
        }),
      });
      if (!response.ok) throw new Error();
      if (revision === screen.revision) announceSelection({ ...screen, selected: option.id });
    } catch {
      status.textContent =
        'Preference could not be recorded. Check the current comparison and try again.';
    }
  });
  const isolate = document.createElement('button');
  isolate.textContent = `View only ${option.title}`;
  isolate.setAttribute('aria-pressed', 'false');
  isolate.addEventListener('click', () => {
    focusedOption = focusedOption === article ? null : article;
    for (const card of options.children)
      card.hidden = Boolean(focusedOption && card !== focusedOption);
    isolate.setAttribute('aria-pressed', String(Boolean(focusedOption)));
    isolate.textContent = focusedOption ? 'Compare all options' : `View only ${option.title}`;
  });
  const frame = document.createElement('iframe');
  frame.title = option.title;
  frame.setAttribute('sandbox', '');
  frame.src = `/sketch/${option.id}?revision=${screen.revision}`;
  article.append(heading, choose, isolate, frame);
  return article;
}

async function poll() {
  try {
    const response = await fetch('/screen');
    if (!response.ok) throw new Error();
    const screen = await response.json();
    if (revision !== screen.revision) {
      const hadFocus = options.contains(document.activeElement);
      revision = screen.revision;
      question.textContent = screen.question;
      width.hidden = !screen.options.length;
      focusedOption = null;
      options.replaceChildren(...screen.options.map((option) => optionCard(screen, option)));
      if (hadFocus) {
        question.tabIndex = -1;
        question.focus();
      }
      announceSelection(screen);
    } else if (disconnected || screen.selected) {
      announceSelection(screen);
    }
    disconnected = false;
  } catch {
    if (!disconnected) status.textContent = 'Connection interrupted. Reconnecting to the session.';
    disconnected = true;
  } finally {
    setTimeout(poll, 2000);
  }
}

void poll();
