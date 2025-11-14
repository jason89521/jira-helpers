/* eslint-disable no-alert */
import type { JiraQuery } from '@/types';
import { use, useState } from 'react';

const initialJiraQueriesPromise = chrome.storage.local
  .get('jiraQueries')
  .then(({ jiraQueries }) => jiraQueries as JiraQuery[] | undefined);

export default function App() {
  const initialJiraQueries = use(initialJiraQueriesPromise);

  const [text, setText] = useState(
    initialJiraQueries ? JSON.stringify(initialJiraQueries, null, 2) : '',
  );

  const handleSave = () => {
    try {
      const parsed = JSON.parse(text);
      chrome.storage.local.set({ jiraQueries: parsed }, () => {
        alert('Saved!');
      });
    }
    catch {
      alert('Invalid JSON!');
    }
  };

  return (
    <div>
      <h3>Jira Queries (JSON array)</h3>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        style={{ width: 'calc(100% - 40px)', height: ' 400px' }}
      >
      </textarea>
      <button type="button" onClick={handleSave}>Save</button>
    </div>
  );
}
