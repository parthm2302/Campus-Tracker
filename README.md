# Campus Survival Tracker

A small web app for hostelers and day scholars to track attendance, split mess bills and log travel fares.

**Live demo:** https://YOUR-PROJECT.vercel.app

## Features

- **Attendance:** tracks each subject against the 75% threshold and shows how many classes you can miss, or must attend to recover.
- **Mess split:** divides bills equally and shows who owes whom.
- **Fares:** logs auto, bus, train and cab fares with a monthly total.
- Data is saved in your browser, and the layout works on phones with light and dark mode.

## Tech stack

HTML, CSS and vanilla JavaScript, with `localStorage` for persistence. No backend or build step.

## Run locally

```bash
git clone https://github.com/YOUR-USERNAME/campus-tracker.git
cd campus-tracker
```

Then open `index.html` in your browser.

## Project structure

```
index.html   Page layout and forms
style.css    Styling
script.js    App state, calculations and rendering
```

## Limitations

- Data stays on one browser and device. Clearing site data erases it.
- Bills are split equally only.
- People are matched by name, so use the same spelling each time.

## Planned improvements

- Edit existing entries
- Monthly travel budget warning
- Export and import data
- Backend for syncing between devices
