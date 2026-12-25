# ORION

Single-page web application prototype.

## Structure
- `index.html`: application entry point and markup.
- `ORION_2.3_Enhanced.html`: unchanged original snapshot.
- `assets/css/orion.css`: extracted stylesheets, preserving cascade order.
- `assets/js/inline-00.js` through `inline-22.js`: extracted scripts, preserving document order.

Tesseract.js remains loaded from its original CDN URL. This is a structural split, not a framework migration. Open `index.html` through a static server or local web server.
