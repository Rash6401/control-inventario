// Sistema de Inventario de Librería - JavaScript

// Datos en memoria (simulando base de datos)
let inventory = [];
let movements = [];
let sales = [];
let nextBookId = 1;
let nextSaleId = 1;

// Inicializar datos de ejemplo
function initSampleData() {
    inventory = [
        { id: 1, title: "Cien Años de Soledad", author: "Gabriel García Márquez", stock: 15, price: 25.99 },
        { id: 2, title: "El Principito", author: "Antoine de Saint-Exupéry", stock: 30, price: 12.50 },
        { id: 3, title: "Don Quijote de la Mancha", author: "Miguel de Cervantes", stock: 8, price: 35.00 },
        { id: 4, title: "1984", author: "George Orwell", stock: 20, price: 18.99 },
        { id: 5, title: "Orgullo y Prejuicio", author: "Jane Austen", stock: 12, price: 22.00 }
    ];
    nextBookId = 6;
    
    movements = [
        { date: "2024-01-15", type: "entrada", bookId: 1, quantity: 10, reason: "Compra a proveedor" },
        { date: "2024-01-16", type: "salida", bookId: 2, quantity: 5, reason: "Venta directa" },
        { date: "2024-01-17", type: "entrada", bookId: 3, quantity: 5, reason: "Restock" }
    ];
    
    sales = [
        { id: 1, date: "2024-01-16", customer: "Juan Pérez", books: [{bookId: 2, quantity: 2}], total: 25.00 },
        { id: 2, date: "2024-01-17", customer: "María González", books: [{bookId: 1, quantity: 1}], total: 25.99 }
    ];
    nextSaleId = 3;
}

// Guardar en localStorage
function saveToLocalStorage() {
    localStorage.setItem('inventory', JSON.stringify(inventory));
    localStorage.setItem('movements', JSON.stringify(movements));
    localStorage.setItem('sales', JSON.stringify(sales));
    localStorage.setItem('nextBookId', nextBookId);
    localStorage.setItem('nextSaleId', nextSaleId);
}

// Cargar desde localStorage
function loadFromLocalStorage() {
    const savedInventory = localStorage.getItem('inventory');
    if (savedInventory) {
        inventory = JSON.parse(savedInventory);
        movements = JSON.parse(localStorage.getItem('movements') || '[]');
        sales = JSON.parse(localStorage.getItem('sales') || '[]');
        nextBookId = parseInt(localStorage.getItem('nextBookId') || '1');
        nextSaleId = parseInt(localStorage.getItem('nextSaleId') || '1');
    } else {
        initSampleData();
        saveToLocalStorage();
    }
}

// Renderizar inventario
function renderInventory() {
    const tbody = document.getElementById('inventory-body');
    tbody.innerHTML = '';
    inventory.forEach(book => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-100';
        row.innerHTML = `
            <td class="border border-gray-300 px-4 py-2">${book.title}</td>
            <td class="border border-gray-300 px-4 py-2">${book.author}</td>
            <td class="border border-gray-300 px-4 py-2">${book.stock}</td>
            <td class="border border-gray-300 px-4 py-2">$${book.price.toFixed(2)}</td>
            <td class="border border-gray-300 px-4 py-2">
                <button onclick="editBook(${book.id})" class="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 text-sm">Editar</button>
                <button onclick="deleteBook(${book.id})" class="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 text-sm">Eliminar</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    updateBookSelects();
}

// Renderizar movimientos
function renderMovements() {
    const tbody = document.getElementById('movements-body');
    tbody.innerHTML = '';
    movements.forEach(movement => {
        const book = inventory.find(b => b.id === movement.bookId);
        const bookTitle = book ? book.title : 'Desconocido';
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-100';
        row.innerHTML = `
            <td class="border border-gray-300 px-4 py-2">${movement.date}</td>
            <td class="border border-gray-300 px-4 py-2">
                <span class="${movement.type === 'entrada' ? 'text-green-600' : 'text-red-600'} font-bold">
                    ${movement.type === 'entrada' ? 'Entrada' : 'Salida'}
                </span>
            </td>
            <td class="border border-gray-300 px-4 py-2">${bookTitle}</td>
            <td class="border border-gray-300 px-4 py-2">${movement.quantity}</td>
            <td class="border border-gray-300 px-4 py-2">${movement.reason}</td>
        `;
        tbody.appendChild(row);
    });
}

// Renderizar ventas
function renderSales() {
    const tbody = document.getElementById('sales-body');
    tbody.innerHTML = '';
    sales.forEach(sale => {
        const booksDetails = sale.books.map(b => {
            const book = inventory.find(inv => inv.id === b.bookId);
            return book ? `${book.title} (x${b.quantity})` : 'Desconocido';
        }).join(', ');
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-100';
        row.innerHTML = `
            <td class="border border-gray-300 px-4 py-2">${sale.date}</td>
            <td class="border border-gray-300 px-4 py-2">${sale.customer}</td>
            <td class="border border-gray-300 px-4 py-2">${booksDetails}</td>
            <td class="border border-gray-300 px-4 py-2 font-bold">$${sale.total.toFixed(2)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Renderizar catálogo en línea
function renderOnlineCatalog() {
    const container = document.getElementById('online-catalog');
    container.innerHTML = '';
    inventory.forEach(book => {
        const card = document.createElement('div');
        card.className = 'bg-white border border-gray-200 rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow';
        card.innerHTML = `
            <h3 class="text-lg font-bold text-gray-800 mb-2">${book.title}</h3>
            <p class="text-gray-600 mb-2">${book.author}</p>
            <p class="text-blue-600 font-bold text-xl mb-2">$${book.price.toFixed(2)}</p>
            <p class="text-gray-500 text-sm mb-3">Stock disponible: ${book.stock}</p>
            <button onclick="addToOnlineCart(${book.id})" class="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors">
                Agregar al Carrito
            </button>
        `;
        container.appendChild(card);
    });
}

// Actualizar selects de libros en formularios
function updateBookSelects() {
    const selects = ['movement-book'];
    selects.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            select.innerHTML = inventory.map(book => 
                `<option value="${book.id}">${book.title}</option>`
            ).join('');
        }
    });
}

// Funciones para libros
function editBook(id) {
    const book = inventory.find(b => b.id === id);
    if (book) {
        document.getElementById('book-id').value = book.id;
        document.getElementById('book-title').value = book.title;
        document.getElementById('book-author').value = book.author;
        document.getElementById('book-stock').value = book.stock;
        document.getElementById('book-price').value = book.price;
        document.getElementById('book-modal').classList.remove('hidden');
    }
}

function deleteBook(id) {
    if (confirm('¿Estás seguro de eliminar este libro?')) {
        inventory = inventory.filter(b => b.id !== id);
        saveToLocalStorage();
        renderInventory();
    }
}

// Funciones para ventas en línea
let onlineCart = [];

function addToOnlineCart(bookId) {
    const book = inventory.find(b => b.id === bookId);
    if (book && book.stock > 0) {
        const existingItem = onlineCart.find(item => item.bookId === bookId);
        if (existingItem) {
            if (existingItem.quantity < book.stock) {
                existingItem.quantity++;
            } else {
                alert('No hay más stock disponible');
            }
        } else {
            onlineCart.push({ bookId, quantity: 1 });
        }
        updateCartDisplay();
        alert(`${book.title} agregado al carrito`);
    } else {
        alert('Libro no disponible');
    }
}

function updateCartDisplay() {
    console.log('Carrito:', onlineCart);
}

// Manejo de pestañas
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        const tabName = this.id.replace('tab-', 'content-');
        document.querySelectorAll('.content').forEach(c => c.classList.add('hidden'));
        document.getElementById(tabName).classList.remove('hidden');
        
        if (tabName === 'content-online') {
            renderOnlineCatalog();
        }
    });
});

// Manejo de modales
document.getElementById('add-book').addEventListener('click', function() {
    document.getElementById('book-id').value = '';
    document.getElementById('book-form').reset();
    document.getElementById('book-modal').classList.remove('hidden');
});

document.getElementById('cancel-book').addEventListener('click', function() {
    document.getElementById('book-modal').classList.add('hidden');
});

document.getElementById('add-movement').addEventListener('click', function() {
    document.getElementById('movement-form').reset();
    updateBookSelects();
    document.getElementById('movement-modal').classList.remove('hidden');
});

document.getElementById('cancel-movement').addEventListener('click', function() {
    document.getElementById('movement-modal').classList.add('hidden');
});

document.getElementById('add-sale').addEventListener('click', function() {
    document.getElementById('sale-form').reset();
    document.getElementById('sale-modal').classList.remove('hidden');
});

document.getElementById('cancel-sale').addEventListener('click', function() {
    document.getElementById('sale-modal').classList.add('hidden');
});

// Formularios
document.getElementById('book-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('book-id').value;
    const title = document.getElementById('book-title').value;
    const author = document.getElementById('book-author').value;
    const stock = parseInt(document.getElementById('book-stock').value);
    const price = parseFloat(document.getElementById('book-price').value);
    
    if (id) {
        const book = inventory.find(b => b.id === parseInt(id));
        book.title = title;
        book.author = author;
        book.stock = stock;
        book.price = price;
    } else {
        inventory.push({ id: nextBookId++, title, author, stock, price });
    }
    
    saveToLocalStorage();
    renderInventory();
    document.getElementById('book-modal').classList.add('hidden');
});

document.getElementById('movement-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const type = document.getElementById('movement-type').value;
    const bookId = parseInt(document.getElementById('movement-book').value);
    const quantity = parseInt(document.getElementById('movement-quantity').value);
    const reason = document.getElementById('movement-reason').value;
    
    const book = inventory.find(b => b.id === bookId);
    if (book) {
        if (type === 'entrada') {
            book.stock += quantity;
        } else {
            if (book.stock >= quantity) {
                book.stock -= quantity;
            } else {
                alert('No hay suficiente stock');
                return;
            }
        }
        
        movements.push({
            date: new Date().toISOString().split('T')[0],
            type,
            bookId,
            quantity,
            reason
        });
        
        saveToLocalStorage();
        renderInventory();
        renderMovements();
        document.getElementById('movement-modal').classList.add('hidden');
    }
});

document.getElementById('sale-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const customer = document.getElementById('sale-customer').value;
    const booksInput = document.getElementById('sale-books').value;
    
    const books = [];
    let total = 0;
    
    try {
        const bookEntries = booksInput.split(',');
        for (const entry of bookEntries) {
            const [bookIdStr, qtyStr] = entry.trim().split(':');
            const bookId = parseInt(bookIdStr);
            const quantity = parseInt(qtyStr);
            
            const book = inventory.find(b => b.id === bookId);
            if (book && book.stock >= quantity) {
                book.stock -= quantity;
                total += book.price * quantity;
                books.push({ bookId, quantity });
                
                movements.push({
                    date: new Date().toISOString().split('T')[0],
                    type: 'salida',
                    bookId,
                    quantity,
                    reason: `Venta: ${customer}`
                });
            } else {
                alert(`Stock insuficiente para el libro ID ${bookId}`);
                return;
            }
        }
        
        sales.push({
            id: nextSaleId++,
            date: new Date().toISOString().split('T')[0],
            customer,
            books,
            total
        });
        
        saveToLocalStorage();
        renderInventory();
        renderMovements();
        renderSales();
        document.getElementById('sale-modal').classList.add('hidden');
    } catch (error) {
        alert('Formato inválido. Use el formato: ID:Cantidad,ID:Cantidad');
    }
});

// Cerrar modales al hacer clic fuera
window.addEventListener('click', function(e) {
    document.querySelectorAll('.modal').forEach(modal => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
});

// Inicializar
loadFromLocalStorage();
renderInventory();
renderMovements();
renderSales();
