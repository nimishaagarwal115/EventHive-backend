const fs = require('fs');

async function syncToNotion() {
  const token = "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";
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Notion-Version': '2022-06-28',
    'Content-Type': 'application/json'
  };

  try {
    const prompt7 = await fetch('https://api.notion.com/v1/pages/37bd5d77-eb0a-8142-9b7f-f51fb1ae1b31', { headers }).then(res => res.json());
    const parent = prompt7.parent;

    if (parent) {
      const newPage = await fetch('https://api.notion.com/v1/pages', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          parent,
          properties: {
            title: { title: [{ text: { content: 'Prompt 8-13 (Integration Phase)' } }] }
          },
          children: [
            {
              object: 'block',
              paragraph: {
                rich_text: [{ text: { content: 'Recent Prompts: Frontend Integration, Event Management, Auth, Map UX fixes, and Notion syncing.' } }]
              }
            }
          ]
        })
      }).then(res => res.json());
      console.log("Created page:", newPage.url || newPage);
    }

    const apiUpdate = await fetch('https://api.notion.com/v1/blocks/379d5d77-eb0a-8053-ab7b-f927e4392ff2/children', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        children: [
          {
            object: 'block',
            heading_2: { rich_text: [{ text: { content: 'Phase 2: Event Management API & Frontend Integration' } }] }
          },
          {
            object: 'block',
            paragraph: { rich_text: [{ text: { content: 'Added endpoints: GET /api/events, POST /api/events, POST /api/media/upload. Connected Auth & Event endpoints to React frontend via Axios.' } }] }
          }
        ]
      })
    }).then(res => res.json());
    console.log("Updated Technical Doc");
  } catch (err) {
    console.error(err);
  }
}

syncToNotion();
