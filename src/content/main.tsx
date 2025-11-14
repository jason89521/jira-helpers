import type { JiraQuery } from '@/types.ts';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './views/App.tsx';

const container = document.createElement('div');
container.id = 'crxjs-app';
document.body.appendChild(container);
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

document.addEventListener('keydown', async (e) => {
  const url = new URL(window.location.href);
  if (!url.href.startsWith('https://taxigo-tw.atlassian.net/jira/software/c/projects/LT/boards')) {
    return;
  }

  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    return;
  }
  const jiraQueries = (await chrome.storage.local.get('jiraQueries')).jiraQueries as JiraQuery[];
  if (!jiraQueries || !Array.isArray(jiraQueries))
    return;
  const targetIndex = getTargetIndex(e.key, jiraQueries);

  if (targetIndex === -1)
    return;
  switchToTargetValue(jiraQueries[targetIndex]);
});

function getTargetIndex(key: string, jiraQueries: JiraQuery[]) {
  const currentUrl = new URL(window.location.href);
  const currentQuery = currentUrl.search.replace('?', '');
  const currentIndex = jiraQueries.findIndex(({ type, value }) =>
    currentQuery.includes(`${type}=${encodeURIComponent(value)}`),
  );

  if (key === 'ArrowRight') {
    if (currentIndex === -1)
      return 0;
    const nextIndex = currentIndex + 1;
    if (nextIndex >= jiraQueries.length) {
      // eslint-disable-next-line no-alert
      alert('RD、QA 已完成工作發表，現在有請 PM、UX、UI 評審講評');
      return -1;
    }
    return nextIndex;
  }
  else {
    if (currentIndex === -1)
      return jiraQueries.length - 1;
    let prevIndex = currentIndex - 1;
    if (prevIndex === -1)
      prevIndex = jiraQueries.length - 1;
    return prevIndex;
  }
}

async function switchToTargetValue({ name, type, value }: JiraQuery) {
  const shoutOut = document.getElementById('div-shout-out');
  if (shoutOut) {
    document.body.removeChild(shoutOut);
  }

  // 先清掉現有 filter
  document
    .querySelector('[data-test-id="filters.ui.filters.clear-button.ak-button"]')
    ?.querySelector('button')
    ?.click();
  await sleep();

  if (type === 'assignee') {
    // 判斷是否需要額外展開下拉選單
    if (document.getElementById(`assignee-${value}`)) {
      // 不需要，直接點擊
      document.getElementById(`assignee-${value}`)?.click();
    }
    else {
      // 需要額外點擊
      const filterButton = document.querySelector(
        '[data-testid="filters.ui.filters.assignee.stateless.show-more-button.assignee-filter-show-more"]',
      );
      if (filterButton instanceof HTMLElement) {
        filterButton.click();
      }
      await sleep();
      document.getElementById(value)?.click();
    }
  }
  else if (type === 'quickFilter') {
    // 開啟快速篩選條件
    document
      .querySelector('[data-testid="filters.common.ui.list.快速篩選條件-filter"]')
      ?.parentElement
      ?.parentElement
      ?.parentElement
      ?.click();

    await sleep();
    const allOptionNodes = document.querySelectorAll(
      '[data-testid="filters.common.ui.list.option"]',
    );

    for (const node of allOptionNodes) {
      if (node.textContent?.includes(name)) {
        const optionNode = node.closest('[id^="react-select-"][id*="-option-"]');
        if (optionNode instanceof HTMLElement) {
          optionNode.click();
        }
        break;
      }
    }
  }

  setTimeout(() => {
    document.body.click();

    const shoutOut = document.createElement('div');
    shoutOut.id = 'div-shout-out';
    shoutOut.style.position = 'fixed';
    shoutOut.style.top = '0';
    shoutOut.style.left = '0';
    shoutOut.style.width = '100vw';
    shoutOut.style.height = '100vh';
    shoutOut.style.display = 'flex';
    shoutOut.style.alignItems = 'center';
    shoutOut.style.justifyContent = 'center';
    shoutOut.style.color = 'rgba(255, 0, 0, 0.8)';
    shoutOut.style.fontSize = '200px';
    shoutOut.style.fontWeight = 'bold';
    shoutOut.style.zIndex = '1000';
    shoutOut.style.pointerEvents = 'none';
    shoutOut.innerHTML = name;
    document.body.appendChild(shoutOut);

    setTimeout(() => {
      document.body.removeChild(shoutOut);
    }, 1500);
  }, 100);
}

function sleep(ms = 10) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
