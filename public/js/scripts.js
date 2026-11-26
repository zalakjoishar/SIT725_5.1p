// One colour palette per genre, used for the CSS book covers
const genreTheme = (genre) => ({
  'Science Fiction': 'theme-scifi',
  'Classic': 'theme-classic',
  'Historical Fiction': 'theme-historical',
  'Fantasy': 'theme-fantasy',
}[genre] || 'theme-default');

const coverHTML = (book) =>
  '<span class="cover-genre"></span><span class="cover-title"></span><span class="cover-author"></span>';

const fillCover = (el, book) => {
  el.className = el.className.replace(/theme-\S+/g, '').trim() + ' ' + genreTheme(book.genre);
  el.innerHTML = coverHTML(book);
  el.querySelector('.cover-genre').textContent = book.genre;
  el.querySelector('.cover-title').textContent = book.title;
  el.querySelector('.cover-author').textContent = book.author;
};

// Render a list showing each book's title and author
const renderBooks = (books) => {
  const list = document.getElementById('book-list');
  list.innerHTML = '';
  document.getElementById('book-count').textContent = books.length + ' books on the shelf';

  books.forEach((book, index) => {
    const item = document.createElement('li');
    item.className = 'book';
    item.style.animationDelay = index * 90 + 'ms'; // staggered fade-in
    item.tabIndex = 0;
    item.innerHTML = '<div class="cover"></div><h3 class="title"></h3><p class="author"></p>';
    fillCover(item.querySelector('.cover'), book);
    item.querySelector('.title').textContent = book.title;
    item.querySelector('.author').textContent = book.author;
    item.addEventListener('click', () => getBookById(book.id));
    item.addEventListener('keydown', (e) => { if (e.key === 'Enter') getBookById(book.id); });
    list.appendChild(item);
  });
};

// On load: GET /api/books
const getBooks = () => {
  fetch('/api/books')
    .then((response) => response.json())
    .then((result) => {
      if (result.statusCode === 200) renderBooks(result.data);
    })
    .catch(() => {
      document.getElementById('book-list').innerHTML = '<li class="error">Could not load books. Is the server running?</li>';
    });
};

// When a book is clicked: GET /api/books/:id and open the details drawer
const getBookById = (id) => {
  fetch('/api/books/' + id)
    .then((response) => response.json())
    .then((result) => {
      if (result.statusCode !== 200) return;
      const book = result.data;
      fillCover(document.getElementById('details-cover'), book);
      document.getElementById('details-genre').textContent = book.genre;
      document.getElementById('details-title').textContent = book.title;
      document.getElementById('details-meta').textContent = book.author + '  ·  ' + book.year;
      document.getElementById('details-summary').textContent = book.summary;
      openDrawer();
    });
};

const openDrawer = () => {
  document.body.classList.add('drawer-open');
  document.getElementById('book-details').setAttribute('aria-hidden', 'false');
};
const closeDrawer = () => {
  document.body.classList.remove('drawer-open');
  document.getElementById('book-details').setAttribute('aria-hidden', 'true');
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('close-details').addEventListener('click', closeDrawer);
  document.getElementById('backdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  getBooks();
});
