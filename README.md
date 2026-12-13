# Jiaming Feng

[Personal academic homepage](https://jarm1ng.github.io/) for my work in medical image analysis, surgical computer vision and mixed reality at the University of Leeds.

The site is served directly from the root of `main` by GitHub Pages. All fonts and graphics are hosted here. There is no build step.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | Profile, research interests, publications, experience, honours, skills, contact links and structured metadata |
| `style.css` | Responsive layout, light and dark themes, reduced motion and print styles |
| `site.js` | Navigation, theme preference, BibTeX viewer and clipboard actions |
| `surface.js` | Interactive parametric surface drawn on a canvas |
| `assets/` | Research illustrations, monogram, static surface, BibTeX files and self-hosted fonts |
| `Jiaming_Feng_CV.pdf` | Curriculum vitae |
| `og-image.png` | Social preview, 1200 × 630 |

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in this directory and open [localhost](http://127.0.0.1:8000/).

Drag the surface or focus it and use the arrow keys to rotate it. Home restores the original view. With JavaScript disabled, the surface is static and citation links download the BibTeX files directly.

[Inter](https://rsms.me/inter/) and [Newsreader](https://github.com/productiontype/Newsreader) are distributed under the SIL Open Font License. The license files are in `assets/fonts/`.
