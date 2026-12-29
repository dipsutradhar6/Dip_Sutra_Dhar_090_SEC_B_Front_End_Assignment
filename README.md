# Foodieland — ID 90

Responsive frontend based on the EVEN Foodieland design supplied with the assignment.

## Run in VS Code

1. Extract the ZIP.
2. Open the `Foodieland_ID90` folder in VS Code.
3. Right-click `index.html` and select **Open with Live Server**. Install the recommended Live Server extension if needed.

You can also double-click `index.html` to open the website directly. All images, fonts, Bootstrap CSS and Bootstrap JavaScript are included locally. No npm commands, build step, account or API key is needed.

Live Server is recommended for consistent saved recipes and checklist storage across different pages. Browsers handle storage for directly opened local files differently.

## Main pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `recipes.html` | Recipe collection, search, categories and saved recipes |
| `recipe.html` | Japanese fried rice recipe details |
| `blog.html` | Searchable cooking articles with pagination |
| `blog-post.html` | Professional chef article |
| `contact.html` | Contact form |
| `about.html` | About Foodieland |

The project contains 29 HTML pages in total, including 18 complete recipe pages and 6 article pages. All cards link to their corresponding page.

## Included features

- Responsive Bootstrap grid and collapsible mobile navigation.
- Recipe search by title, category and ingredient.
- Category filters and saved recipes.
- Adjustable servings and ingredient quantities.
- Ingredient and direction checklists.
- Print styles and a copy-link dialog.
- Article search and pagination based on the available articles.
- Form validation and downloadable contact messages.
- Keyboard navigation, visible focus styles and reduced-motion support.

## Forms and storage

This is a frontend assignment with no backend service.

The newsletter form validates and saves an email address in browser storage. It clearly reports that email delivery is not connected. It does not create a subscription or send email.

The contact form prepares a message and lets the visitor download a text copy. It does not claim that a message has been sent. Contact details are not saved in browser storage.

Saved recipes and checklist choices remain in browser storage where the browser permits it. No analytics or tracking scripts are included.

## Files

```text
Foodieland_ID90/
  index.html
  recipes.html
  recipe.html
  recipe-*.html
  blog.html
  blog-post.html
  article-*.html
  contact.html
  about.html
  assets/
    css/style.css
    js/main.js
    images/
    fonts/
    vendor/
  .vscode/
  README.md
  ATTRIBUTION.txt
```

Built with HTML5, CSS, Bootstrap 5.3.9 and vanilla JavaScript. The delivered project contains no generated build dependency or Python requirement.

## Design and assets

The visual design and photographs come from the supplied “Cooking Template by Flowbase.co (Community)” Figma file. The PDF and all five primary Figma layouts were reviewed. The supplied photographs are bundled as web-optimised assets.

Placeholder paragraphs were replaced with relevant cooking text. There are no invented reviews, audience counts, publication dates or nutrition claims. The extra collection and About pages connect the navigation into a complete website.

Bootstrap and font licences are included beside the relevant files. See `ATTRIBUTION.txt` for attribution.
