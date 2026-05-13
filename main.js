// Do your work here...
const books = [];
const RENDER_EVENT = 'render-books';
const STORAGE_KEY = 'BOOKSHELF_APPS';

function generateId() {
  return +new Date(); 
}

function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year: Number(year),
    isComplete
  };
}

function findBook(bookId) {
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function makeBookElement(bookObject) {
  const statusButtonText = bookObject.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';

  const bookContainer = document.createElement('div');
  bookContainer.setAttribute('data-bookid', bookObject.id);
  bookContainer.setAttribute('data-testid', 'bookItem');

  bookContainer.innerHTML = `
    <h3 data-testid="bookItemTitle">${bookObject.title}</h3>
    <p data-testid="bookItemAuthor">Penulis: ${bookObject.author}</p>
    <p data-testid="bookItemYear">Tahun: ${bookObject.year}</p>
    <div>
      <button data-testid="bookItemIsCompleteButton">${statusButtonText}</button>
      <button data-testid="bookItemDeleteButton">Hapus Buku</button>
      <button data-testid="bookItemEditButton">Edit Buku</button>
    </div>
  `;

  const isCompleteButton = bookContainer.querySelector('[data-testid="bookItemIsCompleteButton"]');
  const deleteButton = bookContainer.querySelector('[data-testid="bookItemDeleteButton"]');

  isCompleteButton.addEventListener('click', function () {
    toggleBookStatus(bookObject.id);
  });

  deleteButton.addEventListener('click', function () {
    deleteBook(bookObject.id);
  });

  return bookContainer;
}

function addBook() {
  const titleInput = document.getElementById('bookFormTitle').value;
  const authorInput = document.getElementById('bookFormAuthor').value;
  const yearInput = Number(document.getElementById('bookFormYear').value);
  const isCompleteInput = document.getElementById('bookFormIsComplete').checked;

  const generatedID = generateId();
  const bookObject = generateBookObject(generatedID, titleInput, authorInput, yearInput, isCompleteInput);
  books.push(bookObject);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
  
  document.getElementById('bookForm').reset();
}

function toggleBookStatus(bookId) {
  const bookTarget = findBook(bookId);
  
  if (bookTarget == null) return;
  
  bookTarget.isComplete = !bookTarget.isComplete;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function deleteBook(bookId) {
  const bookTargetIndex = findBookIndex(bookId);
  
  if (bookTargetIndex === -1) return;
  
  books.splice(bookTargetIndex, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

document.addEventListener('DOMContentLoaded', function () {
  const bookForm = document.getElementById('bookForm');

  bookForm.addEventListener('submit', function (event) {
    event.preventDefault(); 
    addBook();
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

document.addEventListener(RENDER_EVENT, function () {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');

  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';

  for (const bookItem of books) {
    const bookElement = makeBookElement(bookItem);
    
    if (!bookItem.isComplete) {
      incompleteBookList.append(bookElement);
    } else {
      completeBookList.append(bookElement);
    }
  }
});

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
  }
}

function isStorageExist() {
  if (typeof (Storage) === 'undefined') {
    alert('Browser kamu tidak mendukung local storage');
    return false;
  }
  return true;
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);
  
  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }
  
  document.dispatchEvent(new Event(RENDER_EVENT));
}