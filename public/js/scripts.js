// Cover colour per genre (colour only: the list shows just the title and price)
const genreTheme = (genre) => ({
  'Science Fiction': 'theme-scifi',
  'Classic': 'theme-classic',
  'Historical Fiction': 'theme-historical',
  'Fantasy': 'theme-fantasy',
}[genre] || 'theme-default');

const fillCover = (el, book) => {
  el.className = el.className.replace(/theme-\S+/g, '').trim() + ' ' + genreTheme(book.genre);
  el.innerHTML = '<span class="cover-title"></span>';
  el.querySelector('.cover-title').textContent = book.title;
};

// Render the list: title and price in AUD for each book
const renderBooks = (books) => {
  const list = document.getElementById('book-list');
  list.innerHTML = '';
  books.forEach((book, index) => {
    const item = document.createElement('li');
    item.className = 'book';
    item.style.animationDelay = index * 90 + 'ms';
    item.tabIndex = 0;
    item.innerHTML = '<div class="cover"></div><h3 class="title"></h3><p class="price"></p>';
    fillCover(item.querySelector('.cover'), book);
    item.querySelector('.title').textContent = book.title;
    item.querySelector('.price').textContent = book.price + ' AUD';
    item.addEventListener('click', () => getBookById(book.id));
    item.addEventListener('keydown', (e) => { if (e.key === 'Enter') getBookById(book.id); });
    list.appendChild(item);
  });
};

// On button click: GET /api/books
const getBooks = () => {
  const button = document.getElementById('get-books');
  const list = document.getElementById('book-list');
  button.classList.add('loading');
  list.innerHTML = '<li class="skeleton"></li>'.repeat(5);
  fetch('/api/books')
    .then((response) => response.json())
    .then((result) => {
      if (result.statusCode === 200) renderBooks(result.data);
    })
    .catch(() => {
      list.innerHTML = '<li class="error">Could not load books. Is the server running?</li>';
    })
    .finally(() => button.classList.remove('loading'));
};

// On click of a book: GET /api/books/:id and show only that book's details
const getBookById = (id) => {
  fetch('/api/books/' + id)
    .then((response) => response.json())
    .then((result) => {
      if (result.statusCode !== 200) return;
      const book = result.data;
      fillCover(document.getElementById('details-cover'), book);
      document.getElementById('d-title').textContent = book.title;
      document.getElementById('d-author').textContent = book.author;
      document.getElementById('d-year').textContent = book.year;
      document.getElementById('d-genre').textContent = book.genre;
      document.getElementById('d-summary').textContent = book.summary;
      document.getElementById('d-price').textContent = book.price;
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
  document.getElementById('get-books').addEventListener('click', getBooks);
  document.getElementById('close-details').addEventListener('click', closeDrawer);
  document.getElementById('backdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
});
