#!/usr/bin/env node

/**
 * Scrape TechRul portfolio projects untuk Falcon Studio
 * Usage: node scrape-techrul.js
 */

const http = require('http');

const API_BASE = 'http://localhost:9377';
const USER_ID = 'scraper-techrul';

async function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  try {
    console.log('Checking camofox-browser server...');
    const health = await request('GET', '/health');
    console.log('✓ Server OK\n');

    console.log('Opening TechRul website...');
    const tab = await request('POST', '/tabs', {
      userId: USER_ID,
      sessionKey: 'techrul-scrape',
      url: 'https://techrul.web.app/',
    });
    const tabId = tab.tabId;
    console.log(`✓ Tab opened: ${tabId}\n`);

    // Wait for page load
    await new Promise(r => setTimeout(r, 3000));

    console.log('Taking snapshot...');
    const snapshot = await request('GET', `/tabs/${tabId}/snapshot?userId=${USER_ID}`);
    console.log('Snapshot:\n', snapshot);
    console.log('\n');

    // Extract links
    console.log('Extracting project links...');
    const links = await request('GET', `/tabs/${tabId}/links?userId=${USER_ID}&limit=100`);
    console.log('Links found:', links);

    // Try to find portfolio/project section
    console.log('\nScrolling down to find projects...');
    await request('POST', `/tabs/${tabId}/scroll`, {
      userId: USER_ID,
      direction: 'down',
      amount: 1000,
    });

    await new Promise(r => setTimeout(r, 1500));

    console.log('Taking second snapshot...');
    const snapshot2 = await request('GET', `/tabs/${tabId}/snapshot?userId=${USER_ID}`);
    console.log('Snapshot 2:\n', snapshot2);

    // Extract links again
    console.log('\nExtracting links after scroll...');
    const links2 = await request('GET', `/tabs/${tabId}/links?userId=${USER_ID}&limit=100`);
    console.log('Links after scroll:', links2);

    // Close tab
    console.log('\nClosing tab...');
    await request('DELETE', `/tabs/${tabId}?userId=${USER_ID}`);
    console.log('✓ Done');

  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
