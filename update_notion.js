const fs = require('fs');

async function updateNotion() {
  const token = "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";
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Notion-Version': '2022-06-28',
    'Content-Type': 'application/json'
  };

  try {
    const search1 = await fetch('https://api.notion.com/v1/search', {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: 'prompt log', filter: { value: 'page', property: 'object' } })
    }).then(res => res.json());

    const search2 = await fetch('https://api.notion.com/v1/search', {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: 'api doc', filter: { value: 'page', property: 'object' } })
    }).then(res => res.json());

    console.log("Prompt Log Results:", search1.results.map(r => ({ id: r.id, url: r.url })));
    console.log("API Doc Results:", search2.results.map(r => ({ id: r.id, url: r.url })));
  } catch (err) {
    console.error(err);
  }
}

updateNotion();
