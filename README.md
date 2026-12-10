# FSC Afro-Caribbean Club

**Culture • Music • Community**

Live site: https://woodma11.github.io/AccClubPage/

A website for Farmingdale State College's Afro-Caribbean Club. It gives students a place to discover club events, learn about the organization, explore other cultural clubs, and connect through RamCentral and Instagram.

## What's included

- A responsive landing page with a pausable announcements marquee.
- A featured event and a past events archive.
- About, executive board, gallery, and membership sections.
- Links to other Farmingdale cultural organizations.
- Scroll-reveal and card-hover effects, with support for reduced-motion preferences.
- Event and membership links to RamCentral.

## Built with

- HTML
- CSS
- JavaScript
- [Poppins](https://fonts.google.com/specimen/Poppins) from Google Fonts
- GitHub Pages for hosting

## Run it locally

```bash
git clone https://github.com/woodma11/AccClubPage.git
cd AccClubPage
open index.html
```

An internet connection is needed for the Poppins font and external links.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, content, and links |
| `src/stylish.css` | Layout, colors, responsive styling, and animations |
| `src/site.js` | Scroll reveals and announcement controls |

## Roadmap

- Fill in the executive board names and event gallery photos (placeholders are still on the live page). The gallery lightbox already works with the event tiles and will show real photos once they are added.
- Verify the times, locations, and RamCentral listings for two archived events.
- Keep event information in the `EVENTS` array in `src/site.js` checked against RamCentral when updated. Event status, filters, search, and the next-event countdown update themselves from the dates.

## Club links

- [Afro-Caribbean Club on RamCentral](https://farmingdale.campuslabs.com/engage/organization/afro-caribbean)
- [Instagram](https://www.instagram.com/fsc.afrocaribbean)
