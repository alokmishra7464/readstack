# ReadStack

**Save now. Read later.**

ReadStack is a lightweight Chrome extension that helps users save, organize and revisit webpages without cluttering their bookmarks.

## Features

- Save the current webpage with a single click.
- Save webpages and hyperlinks directly from the right-click menu.
- Search saved pages by title or URL.
- Mark pages as read, archive and restore them.
- Prevent duplicate URLs.
- Display unread page count on the extension icon.
- Store data locally without requiring an account.

## Tech Stack

- JavaScript (ES6+)
- HTML5 and CSS3
- Chrome Extension APIs
- Manifest V3
- Background Service Workers
- Chrome Storage API

## Architecture

The popup handles user interactions and renders the reading list. A background service worker manages storage mutations through message passing and browser events.

A lightweight Promise-based queue serializes storage mutations to prevent overlapping read-modify-write operations.

Storage change listeners automatically update the unread badge count.

## Installation

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the project directory.
6. Pin ReadStack to your browser toolbar.

## Privacy

ReadStack stores saved URLs, titles, timestamps and reading status locally using Chrome Storage. It does not require authentication, an external backend or third-party analytics.

## Known Limitations

- Reading lists are stored locally and are not synchronized across devices.
- Saved hyperlinks use their URL as the title.
- Duplicate detection uses exact URL matching.
- Pending storage operations are not guaranteed to survive unexpected browser termination.
