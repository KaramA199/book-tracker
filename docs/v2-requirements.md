# Book Tracker v2.0 Requirements

Status: requirements agreed, apart from the open questions at the end. Terms in bold are defined in [GLOSSARY.md](../GLOSSARY.md). Decisions and their reasons are in [adr/](adr/).

## Goal

A public, portfolio-suitable website where people track their reading and read their own books in an immersive, customizable and pleasing way, rather than as plain files.

## Baseline: v1.0 behaviour

Taken from the code on `main` at `58ce9ab`.

- **Accounts:** open sign-up with email and password (8 characters minimum), log in, log out. Profile holds display name, avatar, theme and font.
- **Browse:** search Open Library by title or author, or see popular books. Filter by year and genre. Add a result to the library on a chosen shelf.
- **Custom books:** add a book by hand (title, optional author, genre and cover image). Visible only to its creator. It lands on Want to Read.
- **Library:** one entry per user and book, on one of three shelves: Want to Read, Reading, Finished. Filter by shelf.
- **Book detail:** change shelf, rate 1–5, keep one free-text note, set the date finished, remove from library.
- **Stats:** books finished, finished per year and per month, genre breakdown, average rating.

## Scope

- Reading **Book Files** (PDF and EPUB) that users add from their own devices.
- A **Reader** that feels like a real book, with pages and sounds.
- A visual overhaul that adds more customizability.
- The account features a public site needs.

## Out of scope

- Offline reading. Dropped for now.
- Storing users' **Book Files** on the server, and downloading them from it.
- Reading anything the user did not add, apart from the demo book. No fetching books from other sources.
- Sharing **Book Files** between users.
- Highlighting, writing notes on pages, and read-aloud.
- Changing the font or text size of a PDF.

## Functional requirements

Files

- **FR-1** A **Library Entry** shows its **Book** by its cover. Without a **Book File** it cannot be read, and offers "Upload PDF to Read".
- **FR-2** A user can add their own PDF or EPUB from their device as the entry's **Book File**. "Read" then becomes available and opens the **Reader**. The button says "Upload", but the file never leaves the device.
- **FR-3** A **Library Entry** has at most one **Book File**. Adding another replaces it.
- **FR-4** To add a file for a **Book** that is not in the **Library**, the user first adds the book, through search or as a **Custom Book**.
- **FR-5** A **Book File** stays on the device for later sessions, including after log out, with no need to add it again. The app shows it only to the account that added it. Another device needs the file added there.

Reader

- **FR-6** Pages turn by tap, swipe or arrow keys, with a page-turn animation and optional sound.
- **FR-7** The **Reader** offers zoom and full screen.
- **FR-8** The **Reader** shows one page on phones and two side by side on wide screens.
- **FR-9** The **Reader** resumes at the user's **Reading Position**. Position and **Bookmarks** are saved to the account, so they carry over to another device once the file is added there.
- **FR-10** The **Reader** offers a few paper and background themes.
- **FR-11** A user can add and return to **Bookmarks**.
- **FR-12** A user can jump through the book's table of contents, where the file has one.
- **FR-13** A user can search for text within the book, where the file contains text.
- **FR-14** In an EPUB, a user can change the font and text size.
- **FR-15** If a device is given a different file from the one the **Reading Position** and **Bookmarks** belong to, the app warns. The user cancels, or uses it as the new **Book File**, which resets both.

Shelves

- **FR-16** Opening the **Book File** of a Want to Read entry moves it to Reading.
- **FR-17** Reaching the end offers to mark the entry Finished. It does not happen without the user's yes.
- **FR-18** Moving an entry to Finished, by any route, sets the date finished to today. The user can edit it.

Removal

- **FR-19** Removing a **Book File**, or its **Library Entry**, permanently deletes the file from the device, with its **Reading Position** and **Bookmarks**.
- **FR-20** Replacing a **Book File** resets the **Reading Position** and **Bookmarks**. Removing or replacing only the file keeps the entry's shelf, rating, note and dates.

Visitors and accounts

- **FR-21** Anyone can sign up.
- **FR-22** A visitor can enter a demo account in one click. It has a public-domain book and adding files is off. Each visitor starts fresh: their changes are not seen by the next.
- **FR-23** A new user is emailed a link to verify their address. Until they do, a reminder shows. Nothing is blocked.
- **FR-24** A user can reset a forgotten password by email.
- **FR-25** A signed-in user can change their password.
- **FR-26** A user can delete their account, with its **Library**, **Reading Positions**, **Bookmarks** and the **Book Files** on that device.

Look and customization

- **FR-27** Every v1 page gets the new visual design and keeps what it did.
- **FR-28** A user can customize the app's colours and fonts, and the **Reader**'s paper, background, sounds and animation.

## Non-functional requirements

- **NFR-1 Privacy:** a user's **Book File** is never sent to the server, so no one else can read or download it.
- **NFR-2 Public access:** the site is on the public internet and fit to show in a portfolio.
- **NFR-3 Cost:** it can be hosted on free services, at least initially.
- **NFR-4 Devices:** the whole web app is usable on phones as well as desktop.
- **NFR-5 Data:** the user's existing **Library** survives the upgrade to v2.0: its entries with their shelf, rating, notes and dates, and their books and covers. No other v1 data needs to survive.
- **NFR-6 Stack:** React, Express, MySQL and Prisma stay. Prisma moves to version 7, as the architecture review advised. Hosting providers are chosen at build time.
- **NFR-7 Browsers:** recent Chrome, Edge, Firefox and Safari, including on phones.
- **NFR-8 Accessibility:** keyboard usable, readable contrast, and reduced-motion settings respected.
- **NFR-9 Speed:** page turns feel instant for files up to 50 MB. This is a target, not a size limit.

## Open questions

- When a **Book File** is removed on one device, is the copy on another device removed too? Proposed: yes, the next time the app opens there.
- The visual design itself, including what the real-book look and sounds are.
- Which hosting and email services to use.

## Facts that affect v2

Not requirements. See also the thread "Architecture review before v2.0".

From the code:

- Uploaded images are served to anyone who has the URL, with no sign-in (`server/src/app.ts`).
- An Open Library book record is shared by all users, and any user adding it overwrites its title (`server/src/controllers/books.controller.ts`).
- Moving a book to Finished does not set the date finished, so it counts in "Books read" but not in the per-year or per-month stats.
- Removing a custom book from the library leaves the book record and its cover image behind.

About formats, browsers and free hosting. Web facts are from search results on 2026-12-30; check before relying on them.

- A PDF's layout is fixed: its font, text size and line breaks cannot be changed cleanly. EPUB text reflows, so it has no fixed page numbers.
- A website can keep files in the browser, but the browser can lose them. Clearing site data removes them, and [Safari can delete them after seven days](https://web.dev/storage-for-the-web) of browser use without a visit, unless the site is added to the home screen.
- [Render's free web services](https://render.com/docs/free) lose local files on every restart or redeploy and sleep after 15 minutes idle. Avatars and cover images are still stored by the server, so they need somewhere that lasts.
- [Aiven retired its free MySQL plan](https://aiven.io/free-mysql-database-retired), which narrows the free options for keeping MySQL.
