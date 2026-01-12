// Konfigurasi API
const API_BASE_URL = 'http://localhost/library-system/api';

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Styling untuk notifikasi
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '1rem 1.5rem';
    notification.style.borderRadius = '5px';
    notification.style.backgroundColor = type === 'success' ? '#d4edda' : 
                                       type === 'error' ? '#f8d7da' : '#cce5ff';
    notification.style.color = type === 'success' ? '#155724' : 
                              type === 'error' ? '#721c24' : '#004085';
    notification.style.border = type === 'success' ? '1px solid #c3e6cb' : 
                               type === 'error' ? '1px solid #f5c6cb' : '1px solid #b8daff';
    notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
    notification.style.zIndex = '1000';
    notification.style.display = 'flex';
    notification.style.justifyContent = 'space-between';
    notification.style.alignItems = 'center';
    notification.style.minWidth = '300px';
    notification.style.maxWidth = '400px';
    
    document.body.appendChild(notification);
    
    // Hapus notifikasi setelah 5 detik
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Fungsi untuk mengambil data dari API
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Error fetching ${endpoint}:`, error);
        showNotification(`Gagal mengambil data: ${error.message}`, 'error');
        return [];
    }
}

// Fungsi untuk mengirim data ke API (POST)
async function postData(endpoint, data) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! Status: ${response.status}. ${errorText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error(`Error posting to ${endpoint}:`, error);
        showNotification(`Gagal menyimpan data: ${error.message}`, 'error');
        throw error;
    }
}

// Fungsi untuk update data (PUT)
async function putData(endpoint, data) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! Status: ${response.status}. ${errorText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error(`Error updating ${endpoint}:`, error);
        showNotification(`Gagal mengupdate data: ${error.message}`, 'error');
        throw error;
    }
}

// Fungsi untuk delete data (DELETE)
async function deleteData(endpoint, data) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! Status: ${response.status}. ${errorText}`);
        }
        
        return await response.json();
    } catch (error) {
        console.error(`Error deleting from ${endpoint}:`, error);
        showNotification(`Gagal menghapus data: ${error.message}`, 'error');
        throw error;
    }
}

// Fungsi untuk memuat statistik dashboard
async function loadStats() {
    try {
        const stats = await fetchData('stats.php');
        const container = document.getElementById('statsContainer');
        
        if (!container) return;
        
        container.innerHTML = `
            <div class="stat-card">
                <div class="stat-icon books">
                    <i class="fas fa-book"></i>
                </div>
                <div class="stat-info">
                    <h3>Total Buku</h3>
                    <div class="count">${stats.totalBooks || 0}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon books">
                    <i class="fas fa-book-open"></i>
                </div>
                <div class="stat-info">
                    <h3>Buku Tersedia</h3>
                    <div class="count">${stats.availableBooks || 0}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon members">
                    <i class="fas fa-users"></i>
                </div>
                <div class="stat-info">
                    <h3>Total Anggota</h3>
                    <div class="count">${stats.totalMembers || 0}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon loans">
                    <i class="fas fa-exchange-alt"></i>
                </div>
                <div class="stat-info">
                    <h3>Peminjaman Aktif</h3>
                    <div class="count">${stats.activeLoans || 0}</div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// ========== FUNGSI MEMUAT DATA ==========

// Fungsi untuk memuat daftar buku dengan CRUD buttons
async function loadBooks() {
    try {
        const books = await fetchData('books.php');
        const table = document.getElementById('booksTable');
        
        if (!table) return;
        
        if (books.length === 0) {
            table.innerHTML = `<tr><td colspan="9" style="text-align: center;">Tidak ada data buku</td></tr>`;
            return;
        }
        
        table.innerHTML = books.map(book => `
            <tr>
                <td>${book.id}</td>
                <td><strong>${book.title}</strong></td>
                <td>${book.author}</td>
                <td>${book.isbn || '-'}</td>
                <td>${book.year_published || '-'}</td>
                <td>${book.category_name || '-'}</td>
                <td>${book.available_copies} / ${book.total_copies}</td>
                <td>
                    <button class="btn btn-primary btn-sm" onclick="showBookDetail(${book.id})" title="Detail">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-success btn-sm" onclick="showLoanBookForm(${book.id})" ${book.available_copies === 0 ? 'disabled' : ''} title="Pinjam">
                        <i class="fas fa-handshake"></i>
                    </button>
                </td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="showEditBookForm(${book.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteBook(${book.id}, '${book.title}')" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading books:', error);
    }
}

// Fungsi untuk memuat daftar anggota dengan CRUD buttons - DIPERBAIKI
async function loadMembers() {
    try {
        const members = await fetchData('members.php');
        const table = document.getElementById('membersTable');
        
        if (!table) return;
        
        if (members.length === 0) {
            table.innerHTML = `<tr><td colspan="8" style="text-align: center;">Tidak ada data anggota</td></tr>`;
            return;
        }
        
        table.innerHTML = members.map(member => `
            <tr>
                <td>${member.id}</td>
                <td><strong>${member.member_code}</strong></td>
                <td>${member.full_name}</td>
                <td>${member.email || '-'}</td>
                <td>${member.phone || '-'}</td>
                <td>${member.address ? member.address.substring(0, 30) + (member.address.length > 30 ? '...' : '') : '-'}</td>
                <td><span class="status ${member.status}">${member.status}</span></td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="showEditMemberForm(${member.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteMember(${member.id}, '${member.full_name}')" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading members:', error);
    }
}

// Fungsi untuk memuat daftar kategori dengan CRUD buttons
async function loadCategories() {
    try {
        const categories = await fetchData('categories.php');
        const table = document.getElementById('categoriesTable');
        
        if (!table) return;
        
        if (categories.length === 0) {
            table.innerHTML = `<tr><td colspan="4" style="text-align: center;">Tidak ada data kategori</td></tr>`;
            return;
        }
        
        table.innerHTML = categories.map(category => `
            <tr>
                <td>${category.id}</td>
                <td><strong>${category.name}</strong></td>
                <td>${category.description || '-'}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="showEditCategoryForm(${category.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteCategory(${category.id}, '${category.name}')" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Fungsi untuk memuat daftar peminjaman
async function loadLoans() {
    try {
        const loans = await fetchData('loans.php');
        const table = document.getElementById('loansTable');
        
        if (!table) return;
        
        if (loans.length === 0) {
            table.innerHTML = `<tr><td colspan="7" style="text-align: center;">Tidak ada data peminjaman</td></tr>`;
            return;
        }
        
        table.innerHTML = loans.map(loan => `
            <tr>
                <td>${loan.id}</td>
                <td>${loan.book_title}</td>
                <td>${loan.member_name}</td>
                <td>${formatDate(loan.loan_date)}</td>
                <td>${formatDate(loan.due_date)}</td>
                <td><span class="status ${loan.status}">${loan.status}</span></td>
                <td>
                    ${loan.status === 'borrowed' ? `
                        <button class="btn btn-success btn-sm" onclick="returnBook(${loan.id})" title="Kembalikan">
                            <i class="fas fa-undo"></i> Kembalikan
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading loans:', error);
    }
}

// Fungsi untuk memuat daftar ulasan dengan CRUD buttons
async function loadReviews() {
    try {
        const reviews = await fetchData('reviews.php');
        const table = document.getElementById('reviewsTable');
        
        if (!table) return;
        
        if (reviews.length === 0) {
            table.innerHTML = `<tr><td colspan="7" style="text-align: center;">Tidak ada data ulasan</td></tr>`;
            return;
        }
        
        table.innerHTML = reviews.map(review => `
            <tr>
                <td>${review.id}</td>
                <td>${review.book_title}</td>
                <td>${review.reviewer_name}</td>
                <td>
                    ${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}
                    <span style="margin-left: 5px; color: #f8961e;">(${review.rating}/5)</span>
                </td>
                <td>${review.comment ? review.comment.substring(0, 50) + (review.comment.length > 50 ? '...' : '') : '-'}</td>
                <td>${formatDate(review.review_date)}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="showEditReviewForm(${review.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteReview(${review.id})" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

// Fungsi untuk format tanggal
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID');
}

// ========== FUNGSI CRUD ANGGOTA ==========

// Fungsi untuk menampilkan form tambah anggota
function showAddMemberForm() {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>Tambah Anggota Baru</h2>
        <form id="addMemberForm">
            <div class="form-group">
                <label>Kode Anggota:</label>
                <input type="text" id="newMemberCode" class="form-control" required placeholder="Contoh: M001">
            </div>
            
            <div class="form-group">
                <label>Nama Lengkap:</label>
                <input type="text" id="newFullName" class="form-control" required placeholder="Nama lengkap anggota">
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label>Email:</label>
                    <input type="email" id="newEmail" class="form-control" placeholder="email@contoh.com">
                </div>
                
                <div class="form-group">
                    <label>Telepon:</label>
                    <input type="text" id="newPhone" class="form-control" placeholder="081234567890">
                </div>
            </div>
            
            <div class="form-group">
                <label>Alamat:</label>
                <textarea id="newAddress" class="form-control" rows="3" placeholder="Alamat lengkap"></textarea>
            </div>
            
            <div class="form-group">
                <label>Status:</label>
                <select id="newStatus" class="form-control">
                    <option value="active">Aktif</option>
                    <option value="inactive">Tidak Aktif</option>
                </select>
            </div>
            
            <div class="form-group" style="margin-top: 2rem;">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Simpan Anggota
                </button>
                <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                    <i class="fas fa-times"></i> Batal
                </button>
            </div>
        </form>
    `;
    
    document.getElementById('addMemberForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const memberData = {
            member_code: document.getElementById('newMemberCode').value,
            full_name: document.getElementById('newFullName').value,
            email: document.getElementById('newEmail').value || null,
            phone: document.getElementById('newPhone').value || null,
            address: document.getElementById('newAddress').value || null,
            status: document.getElementById('newStatus').value
        };
        
        try {
            const result = await postData('members.php', memberData);
            showNotification('Anggota berhasil ditambahkan', 'success');
            closeModal();
            loadMembers();
            loadStats();
        } catch (error) {
            // Error sudah ditangani di postData
        }
    });
    
    openModal();
}

// Fungsi untuk menampilkan form edit anggota
async function showEditMemberForm(memberId) {
    try {
        const members = await fetchData(`members.php?id=${memberId}`);
        const member = members[0];
        
        if (!member) {
            showNotification('Anggota tidak ditemukan', 'error');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Edit Anggota</h2>
            <form id="editMemberForm">
                <input type="hidden" id="editMemberId" value="${member.id}">
                
                <div class="form-group">
                    <label>Kode Anggota:</label>
                    <input type="text" id="editMemberCode" class="form-control" value="${member.member_code}" required>
                </div>
                
                <div class="form-group">
                    <label>Nama Lengkap:</label>
                    <input type="text" id="editFullName" class="form-control" value="${member.full_name}" required>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Email:</label>
                        <input type="email" id="editEmail" class="form-control" value="${member.email || ''}">
                    </div>
                    
                    <div class="form-group">
                        <label>Telepon:</label>
                        <input type="text" id="editPhone" class="form-control" value="${member.phone || ''}">
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Alamat:</label>
                    <textarea id="editAddress" class="form-control" rows="3">${member.address || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label>Status:</label>
                    <select id="editStatus" class="form-control">
                        <option value="active" ${member.status === 'active' ? 'selected' : ''}>Aktif</option>
                        <option value="inactive" ${member.status === 'inactive' ? 'selected' : ''}>Tidak Aktif</option>
                    </select>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Anggota
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        document.getElementById('editMemberForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const memberData = {
                id: parseInt(document.getElementById('editMemberId').value),
                member_code: document.getElementById('editMemberCode').value,
                full_name: document.getElementById('editFullName').value,
                email: document.getElementById('editEmail').value || null,
                phone: document.getElementById('editPhone').value || null,
                address: document.getElementById('editAddress').value || null,
                status: document.getElementById('editStatus').value
            };
            
            try {
                const result = await putData('members.php', memberData);
                showNotification('Anggota berhasil diupdate', 'success');
                closeModal();
                loadMembers();
                loadStats();
            } catch (error) {
                // Error sudah ditangani di putData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing edit member form:', error);
    }
}

// Fungsi untuk menghapus anggota
async function deleteMember(memberId, memberName) {
    if (confirm(`Apakah Anda yakin ingin menghapus anggota "${memberName}"?`)) {
        try {
            const result = await deleteData('members.php', { id: memberId });
            if (result.error) {
                showNotification(result.error, 'error');
            } else {
                showNotification('Anggota berhasil dihapus', 'success');
                loadMembers();
                loadStats();
            }
        } catch (error) {
            // Error sudah ditangani di deleteData
        }
    }
}

// ========== FUNGSI LAINNYA ==========

// Fungsi untuk membuka modal
function openModal() {
    document.getElementById('modal').style.display = 'block';
}

// Fungsi untuk menutup modal
function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

// Fungsi untuk mengganti tab
function switchTab(tabName) {
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
    
    // Update active tab pane
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
        if (pane.id === tabName) {
            pane.classList.add('active');
        }
    });
    
    // Load data berdasarkan tab
    switch(tabName) {
        case 'books':
            loadBooks();
            break;
        case 'loans':
            loadLoans();
            break;
        case 'members':
            loadMembers();
            break;
        case 'categories':
            loadCategories();
            break;
        case 'reviews':
            loadReviews();
            break;
    }
}

// Inisialisasi aplikasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    // Load dashboard stats
    loadStats();
    
    // Load initial tab data
    switchTab('books');
    
    // Setup tab click handlers
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
    
    // Setup button click handlers - DIPERBAIKI
    document.getElementById('addBookBtn')?.addEventListener('click', showAddBookForm);
    document.getElementById('addMemberBtn')?.addEventListener('click', showAddMemberForm);
    document.getElementById('addCategoryBtn')?.addEventListener('click', showAddCategoryForm);
    document.getElementById('addLoanBtn')?.addEventListener('click', () => {
        showLoanBookForm();
    });
    document.getElementById('addReviewBtn')?.addEventListener('click', showAddReviewForm);
    
    // Setup modal close handlers
    document.querySelector('.close')?.addEventListener('click', closeModal);
    document.getElementById('modal')?.addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });
    
    // Tampilkan notifikasi selamat datang
    setTimeout(() => {
        showNotification('Sistem Perpustakaan Digital siap digunakan', 'success');
    }, 1000);
});

// ========== FUNGSI CRUD BUKU ==========

// Fungsi untuk menampilkan form edit buku
async function showEditBookForm(bookId) {
    try {
        const books = await fetchData(`books.php?id=${bookId}`);
        const book = books[0];
        const categories = await fetchData('categories.php');
        
        if (!book) {
            showNotification('Buku tidak ditemukan', 'error');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Edit Buku</h2>
            <form id="editBookForm">
                <input type="hidden" id="editBookId" value="${book.id}">
                
                <div class="form-group">
                    <label>Judul Buku:</label>
                    <input type="text" id="editTitle" class="form-control" value="${book.title}" required>
                </div>
                
                <div class="form-group">
                    <label>Penulis:</label>
                    <input type="text" id="editAuthor" class="form-control" value="${book.author}" required>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>ISBN:</label>
                        <input type="text" id="editIsbn" class="form-control" value="${book.isbn || ''}">
                    </div>
                    
                    <div class="form-group">
                        <label>Tahun Terbit:</label>
                        <input type="number" id="editYearPublished" class="form-control" value="${book.year_published || ''}" min="1900" max="2024">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Kategori:</label>
                        <select id="editCategoryId" class="form-control">
                            <option value="">Pilih Kategori</option>
                            ${categories.map(category => `
                                <option value="${category.id}" ${category.id == book.category_id ? 'selected' : ''}>${category.name}</option>
                            `).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Jumlah Copy:</label>
                        <input type="number" id="editTotalCopies" class="form-control" value="${book.total_copies}" min="1" required>
                    </div>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Buku
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        document.getElementById('editBookForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const bookData = {
                id: parseInt(document.getElementById('editBookId').value),
                title: document.getElementById('editTitle').value,
                author: document.getElementById('editAuthor').value,
                isbn: document.getElementById('editIsbn').value || null,
                year_published: document.getElementById('editYearPublished').value || null,
                category_id: document.getElementById('editCategoryId').value || null,
                total_copies: parseInt(document.getElementById('editTotalCopies').value)
            };
            
            try {
                const result = await putData('books.php', bookData);
                showNotification('Buku berhasil diupdate', 'success');
                closeModal();
                loadBooks();
                loadStats();
            } catch (error) {
                // Error sudah ditangani di putData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing edit book form:', error);
    }
}

// Fungsi untuk menghapus buku
async function deleteBook(bookId, bookTitle) {
    if (confirm(`Apakah Anda yakin ingin menghapus buku "${bookTitle}"?`)) {
        try {
            const result = await deleteData('books.php', { id: bookId });
            if (result.error) {
                showNotification(result.error, 'error');
            } else {
                showNotification('Buku berhasil dihapus', 'success');
                loadBooks();
                loadStats();
            }
        } catch (error) {
            // Error sudah ditangani di deleteData
        }
    }
}

// Fungsi untuk menampilkan detail buku
async function showBookDetail(bookId) {
    try {
        const books = await fetchData(`books.php?id=${bookId}`);
        const book = books[0];
        
        if (!book) {
            showNotification('Buku tidak ditemukan', 'error');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Detail Buku</h2>
            <div class="book-detail">
                <div class="form-group">
                    <label>Judul:</label>
                    <p><strong>${book.title}</strong></p>
                </div>
                <div class="form-group">
                    <label>Penulis:</label>
                    <p>${book.author}</p>
                </div>
                <div class="form-group">
                    <label>ISBN:</label>
                    <p>${book.isbn || '-'}</p>
                </div>
                <div class="form-group">
                    <label>Tahun Terbit:</label>
                    <p>${book.year_published || '-'}</p>
                </div>
                <div class="form-group">
                    <label>Kategori:</label>
                    <p>${book.category_name || '-'}</p>
                </div>
                <div class="form-group">
                    <label>Stok:</label>
                    <p>${book.available_copies} tersedia dari ${book.total_copies} total</p>
                </div>
            </div>
        `;
        
        openModal();
    } catch (error) {
        console.error('Error showing book detail:', error);
    }
}

// Fungsi untuk menampilkan form tambah buku
async function showAddBookForm() {
    try {
        await loadCategories();
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Tambah Buku Baru</h2>
            <form id="bookForm">
                <div class="form-group">
                    <label>Judul Buku:</label>
                    <input type="text" id="title" class="form-control" required>
                </div>
                
                <div class="form-group">
                    <label>Penulis:</label>
                    <input type="text" id="author" class="form-control" required>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>ISBN:</label>
                        <input type="text" id="isbn" class="form-control">
                    </div>
                    
                    <div class="form-group">
                        <label>Tahun Terbit:</label>
                        <input type="number" id="yearPublished" class="form-control" min="1900" max="2024">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Kategori:</label>
                        <select id="categoryId" class="form-control">
                            <option value="">Pilih Kategori</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Jumlah Copy:</label>
                        <input type="number" id="totalCopies" class="form-control" value="1" min="1" required>
                    </div>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Simpan Buku
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        // Populate categories dropdown
        const categories = await fetchData('categories.php');
        const categorySelect = document.getElementById('categoryId');
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });
        
        document.getElementById('bookForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const bookData = {
                title: document.getElementById('title').value,
                author: document.getElementById('author').value,
                isbn: document.getElementById('isbn').value || null,
                year_published: document.getElementById('yearPublished').value || null,
                category_id: document.getElementById('categoryId').value || null,
                total_copies: parseInt(document.getElementById('totalCopies').value)
            };
            
            try {
                const result = await postData('books.php', bookData);
                showNotification('Buku berhasil ditambahkan', 'success');
                closeModal();
                loadBooks();
                loadStats();
            } catch (error) {
                // Error sudah ditangani di postData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing add book form:', error);
    }
}

// ========== FUNGSI CRUD KATEGORI ==========

// Fungsi untuk menampilkan form edit kategori
async function showEditCategoryForm(categoryId) {
    try {
        const categories = await fetchData(`categories.php?id=${categoryId}`);
        const category = categories[0];
        
        if (!category) {
            showNotification('Kategori tidak ditemukan', 'error');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Edit Kategori</h2>
            <form id="editCategoryForm">
                <input type="hidden" id="editCategoryId" value="${category.id}">
                
                <div class="form-group">
                    <label>Nama Kategori:</label>
                    <input type="text" id="editCategoryName" class="form-control" value="${category.name}" required>
                </div>
                
                <div class="form-group">
                    <label>Deskripsi:</label>
                    <textarea id="editCategoryDescription" class="form-control" rows="3">${category.description || ''}</textarea>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Kategori
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        document.getElementById('editCategoryForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const categoryData = {
                id: parseInt(document.getElementById('editCategoryId').value),
                name: document.getElementById('editCategoryName').value,
                description: document.getElementById('editCategoryDescription').value || null
            };
            
            try {
                const result = await putData('categories.php', categoryData);
                showNotification('Kategori berhasil diupdate', 'success');
                closeModal();
                loadCategories();
            } catch (error) {
                // Error sudah ditangani di putData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing edit category form:', error);
    }
}

// Fungsi untuk menghapus kategori
async function deleteCategory(categoryId, categoryName) {
    if (confirm(`Apakah Anda yakin ingin menghapus kategori "${categoryName}"?`)) {
        try {
            const result = await deleteData('categories.php', { id: categoryId });
            if (result.error) {
                showNotification(result.error, 'error');
            } else {
                showNotification('Kategori berhasil dihapus', 'success');
                loadCategories();
            }
        } catch (error) {
            // Error sudah ditangani di deleteData
        }
    }
}

// Fungsi untuk menampilkan form tambah kategori
function showAddCategoryForm() {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>Tambah Kategori Baru</h2>
        <form id="addCategoryForm">
            <div class="form-group">
                <label>Nama Kategori:</label>
                <input type="text" id="newCategoryName" class="form-control" required>
            </div>
            
            <div class="form-group">
                <label>Deskripsi:</label>
                <textarea id="newCategoryDescription" class="form-control" rows="3"></textarea>
            </div>
            
            <div class="form-group" style="margin-top: 2rem;">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Simpan Kategori
                </button>
                <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                    <i class="fas fa-times"></i> Batal
                </button>
            </div>
        </form>
    `;
    
    document.getElementById('addCategoryForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const categoryData = {
            name: document.getElementById('newCategoryName').value,
            description: document.getElementById('newCategoryDescription').value || null
        };
        
        try {
            const result = await postData('categories.php', categoryData);
            showNotification('Kategori berhasil ditambahkan', 'success');
            closeModal();
            loadCategories();
            loadStats();
        } catch (error) {
            // Error sudah ditangani di postData
        }
    });
    
    openModal();
}

// ========== FUNGSI PEMINJAMAN ==========

// Fungsi untuk menampilkan form peminjaman buku
async function showLoanBookForm(bookId = null) {
    try {
        const [books, members] = await Promise.all([
            bookId ? fetchData(`books.php?id=${bookId}`) : Promise.resolve([]),
            fetchData('members.php')
        ]);
        
        const book = books[0];
        const allBooks = bookId ? [] : await fetchData('books.php');
        
        const today = new Date().toISOString().split('T')[0];
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);
        const dueDateStr = dueDate.toISOString().split('T')[0];
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Peminjaman Buku</h2>
            <form id="loanForm">
                <div class="form-group">
                    <label>Buku:</label>
                    ${bookId ? `
                        <input type="text" class="form-control" value="${book.title}" readonly>
                        <input type="hidden" id="bookId" value="${book.id}">
                    ` : `
                        <select id="bookId" class="form-control" required>
                            <option value="">Pilih Buku</option>
                            ${allBooks.filter(b => b.available_copies > 0).map(b => `
                                <option value="${b.id}">${b.title} (Tersedia: ${b.available_copies})</option>
                            `).join('')}
                        </select>
                    `}
                </div>
                
                <div class="form-group">
                    <label>Anggota:</label>
                    <select id="memberId" class="form-control" required>
                        <option value="">Pilih Anggota</option>
                        ${members.filter(m => m.status === 'active').map(member => `
                            <option value="${member.id}">${member.member_code} - ${member.full_name}</option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label>Tanggal Pinjam:</label>
                        <input type="date" id="loanDate" class="form-control" value="${today}" required>
                    </div>
                    
                    <div class="form-group">
                        <label>Tanggal Jatuh Tempo:</label>
                        <input type="date" id="dueDate" class="form-control" value="${dueDateStr}" required>
                    </div>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Simpan Peminjaman
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        document.getElementById('loanForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const loanData = {
                book_id: parseInt(document.getElementById('bookId').value),
                member_id: parseInt(document.getElementById('memberId').value),
                loan_date: document.getElementById('loanDate').value,
                due_date: document.getElementById('dueDate').value
            };
            
            try {
                const result = await postData('loans.php', loanData);
                showNotification('Peminjaman berhasil dicatat', 'success');
                closeModal();
                loadBooks();
                loadLoans();
                loadStats();
            } catch (error) {
                // Error sudah ditangani di postData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing loan form:', error);
    }
}

// Fungsi untuk menampilkan form pengembalian buku
async function returnBook(loanId) {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h2>Pengembalian Buku</h2>
        <form id="returnForm">
            <div class="form-group">
                <label>ID Peminjaman:</label>
                <input type="text" class="form-control" value="${loanId}" readonly>
                <input type="hidden" id="loanId" value="${loanId}">
            </div>
            
            <div class="form-group">
                <label>Tanggal Pengembalian:</label>
                <input type="date" id="returnDate" class="form-control" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            
            <div class="form-group">
                <label>Denda (jika ada):</label>
                <input type="number" id="finePaid" class="form-control" value="0" min="0" step="1000">
            </div>
            
            <div class="form-group">
                <label>Catatan:</label>
                <textarea id="notes" class="form-control" rows="3" placeholder="Catatan pengembalian..."></textarea>
            </div>
            
            <div class="form-group" style="margin-top: 2rem;">
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-save"></i> Simpan Pengembalian
                </button>
                <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                    <i class="fas fa-times"></i> Batal
                </button>
            </div>
        </form>
    `;
    
    document.getElementById('returnForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const returnData = {
            loan_id: parseInt(document.getElementById('loanId').value),
            return_date: document.getElementById('returnDate').value,
            fine_paid: parseFloat(document.getElementById('finePaid').value) || 0,
            notes: document.getElementById('notes').value
        };
        
        try {
            const result = await postData('returns.php', returnData);
            showNotification('Pengembalian berhasil dicatat', 'success');
            closeModal();
            loadBooks();
            loadLoans();
            loadStats();
        } catch (error) {
            // Error sudah ditangani di postData
        }
    });
    
    openModal();
}

// ========== FUNGSI CRUD ULASAN ==========

// Fungsi untuk menampilkan form tambah ulasan
async function showAddReviewForm() {
    try {
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Tambah Ulasan Buku</h2>
            <form id="reviewForm">
                <div class="form-group">
                    <label>Buku:</label>
                    <select id="reviewBookId" class="form-control" required>
                        <option value="">Pilih Buku</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Nama Penilai:</label>
                    <input type="text" id="reviewerName" class="form-control" required>
                </div>
                
                <div class="form-group">
                    <label>Rating (1-5):</label>
                    <select id="rating" class="form-control" required>
                        <option value="">Pilih Rating</option>
                        <option value="1">1 - Sangat Buruk</option>
                        <option value="2">2 - Buruk</option>
                        <option value="3">3 - Cukup</option>
                        <option value="4">4 - Baik</option>
                        <option value="5">5 - Sangat Baik</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Komentar:</label>
                    <textarea id="comment" class="form-control" rows="4" required></textarea>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Simpan Ulasan
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        // Populate books dropdown
        const books = await fetchData('books.php');
        const bookSelect = document.getElementById('reviewBookId');
        books.forEach(book => {
            const option = document.createElement('option');
            option.value = book.id;
            option.textContent = book.title;
            bookSelect.appendChild(option);
        });
        
        document.getElementById('reviewForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const reviewData = {
                book_id: parseInt(document.getElementById('reviewBookId').value),
                reviewer_name: document.getElementById('reviewerName').value,
                rating: parseInt(document.getElementById('rating').value),
                comment: document.getElementById('comment').value
            };
            
            try {
                const result = await postData('reviews.php', reviewData);
                showNotification('Ulasan berhasil ditambahkan', 'success');
                closeModal();
                loadReviews();
            } catch (error) {
                // Error sudah ditangani di postData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing add review form:', error);
    }
}

// Fungsi untuk menampilkan form edit ulasan
async function showEditReviewForm(reviewId) {
    try {
        const reviews = await fetchData(`reviews.php?id=${reviewId}`);
        const review = reviews[0];
        const books = await fetchData('books.php');
        
        if (!review) {
            showNotification('Ulasan tidak ditemukan', 'error');
            return;
        }
        
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2>Edit Ulasan</h2>
            <form id="editReviewForm">
                <input type="hidden" id="editReviewId" value="${review.id}">
                
                <div class="form-group">
                    <label>Buku:</label>
                    <select id="editReviewBookId" class="form-control" disabled>
                        ${books.map(book => `
                            <option value="${book.id}" ${book.id == review.book_id ? 'selected' : ''}>${book.title}</option>
                        `).join('')}
                    </select>
                    <small class="text-muted">Buku tidak dapat diubah</small>
                </div>
                
                <div class="form-group">
                    <label>Nama Penilai:</label>
                    <input type="text" id="editReviewerName" class="form-control" value="${review.reviewer_name}" required>
                </div>
                
                <div class="form-group">
                    <label>Rating (1-5):</label>
                    <select id="editRating" class="form-control" required>
                        <option value="1" ${review.rating == 1 ? 'selected' : ''}>1 - Sangat Buruk</option>
                        <option value="2" ${review.rating == 2 ? 'selected' : ''}>2 - Buruk</option>
                        <option value="3" ${review.rating == 3 ? 'selected' : ''}>3 - Cukup</option>
                        <option value="4" ${review.rating == 4 ? 'selected' : ''}>4 - Baik</option>
                        <option value="5" ${review.rating == 5 ? 'selected' : ''}>5 - Sangat Baik</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Komentar:</label>
                    <textarea id="editComment" class="form-control" rows="4" required>${review.comment || ''}</textarea>
                </div>
                
                <div class="form-group" style="margin-top: 2rem;">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> Update Ulasan
                    </button>
                    <button type="button" class="btn btn-danger" onclick="closeModal()" style="margin-left: 10px;">
                        <i class="fas fa-times"></i> Batal
                    </button>
                </div>
            </form>
        `;
        
        document.getElementById('editReviewForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const reviewData = {
                id: parseInt(document.getElementById('editReviewId').value),
                reviewer_name: document.getElementById('editReviewerName').value,
                rating: parseInt(document.getElementById('editRating').value),
                comment: document.getElementById('editComment').value || null
            };
            
            try {
                const result = await putData('reviews.php', reviewData);
                showNotification('Ulasan berhasil diupdate', 'success');
                closeModal();
                loadReviews();
            } catch (error) {
                // Error sudah ditangani di putData
            }
        });
        
        openModal();
    } catch (error) {
        console.error('Error showing edit review form:', error);
    }
}

// Fungsi untuk menghapus ulasan
async function deleteReview(reviewId) {
    if (confirm('Apakah Anda yakin ingin menghapus ulasan ini?')) {
        try {
            const result = await deleteData('reviews.php', { id: reviewId });
            if (result.error) {
                showNotification(result.error, 'error');
            } else {
                showNotification('Ulasan berhasil dihapus', 'success');
                loadReviews();
            }
        } catch (error) {
            // Error sudah ditangani di deleteData
        }
    }
}