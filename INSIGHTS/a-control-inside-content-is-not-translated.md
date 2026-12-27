# A control drawn inside a content element stays French

`web/i18n.js` leaves what sits under `CONTENT` (`.msg-bubble`, `.reply`, `.md`…) untranslated, so a
button or a tag there keeps its French although the dictionary has its English, and every test passes.
Its selector goes in `INTERFACE`, and the page is looked at in English.
