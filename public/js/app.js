const API_URL = 'http://localhost:3000/api';

// Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const page = btn.getAttribute('data-page');
        switchPage(page);
    });
});

function switchPage(page) {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
    
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    document.getElementById(`page-${page}`).classList.add('active');
    
    loadPageData(page);
}

function loadPageData(page) {
    switch(page) {
        case 'sinhvien':
            loadSinhVien();
            break;
        case 'khoa':
            loadKhoa();
            break;
        case 'monhoc':
            loadMonHoc();
            break;
        case 'ctdaotao':
            loadCTDaoTao();
            break;
        case 'dangky':
            loadDangKy();
            break;
    }
}

function showLoading() {
    document.getElementById('loading').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

function hideForm(formId) {
    document.getElementById(formId).style.display = 'none';
}

function showNotification(message, type = 'success') {
    const color = type === 'success' ? '#48bb78' : '#f56565';
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${color};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: bold;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ==================== KHOA ====================
async function loadKhoa() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/khoa`);
        const data = await response.json();
        displayKhoa(data);
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải dữ liệu khoa', 'error');
    } finally {
        hideLoading();
    }
}

function displayKhoa(data) {
    const tbody = document.getElementById('tbody-khoa');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = `
            <tr>
                <td>${item.mskhoa}</td>
                <td>${item.tenkhoa}</td>
                <td>
                    <button class="btn-edit" onclick="editKhoa('${item.mskhoa}')">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteKhoa('${item.mskhoa}')">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function showAddKhoaForm() {
    document.getElementById('form-khoa-title').textContent = 'Thêm Khoa Mới';
    document.getElementById('khoa-id').value = '';
    document.getElementById('khoa-mskhoa').value = '';
    document.getElementById('khoa-mskhoa').disabled = false;
    document.getElementById('khoa-tenkhoa').value = '';
    document.getElementById('form-khoa').style.display = 'block';
}

async function editKhoa(mskhoa) {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/khoa/${mskhoa}`);
        const data = await response.json();
        
        document.getElementById('form-khoa-title').textContent = 'Sửa Thông Tin Khoa';
        document.getElementById('khoa-id').value = data.mskhoa;
        document.getElementById('khoa-mskhoa').value = data.mskhoa;
        document.getElementById('khoa-mskhoa').disabled = true;
        document.getElementById('khoa-tenkhoa').value = data.tenkhoa;
        document.getElementById('form-khoa').style.display = 'block';
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải thông tin khoa', 'error');
    } finally {
        hideLoading();
    }
}

async function deleteKhoa(mskhoa) {
    if (!confirm('Bạn có chắc muốn xóa khoa này?')) return;
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/khoa/${mskhoa}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
            showNotification('Xóa khoa thành công');
            loadKhoa();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi xóa khoa', 'error');
    } finally {
        hideLoading();
    }
}

document.getElementById('khoa-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mskhoa = document.getElementById('khoa-mskhoa').value;
    const tenkhoa = document.getElementById('khoa-tenkhoa').value;
    const isEdit = document.getElementById('khoa-id').value !== '';
    
    showLoading();
    try {
        const url = isEdit ? `${API_URL}/khoa/${mskhoa}` : `${API_URL}/khoa`;
        const method = isEdit ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mskhoa, tenkhoa })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message);
            hideForm('form-khoa');
            loadKhoa();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi lưu thông tin khoa', 'error');
    } finally {
        hideLoading();
    }
});

async function searchKhoa() {
    const keyword = document.getElementById('search-khoa').value.trim();
    if (!keyword) {
        loadKhoa();
        return;
    }
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/khoa/search/${keyword}`);
        const data = await response.json();
        displayKhoa(data);
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tìm kiếm', 'error');
    } finally {
        hideLoading();
    }
}

// ==================== MÔN HỌC ====================
async function loadMonHoc() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/monhoc`);
        const data = await response.json();
        displayMonHoc(data);
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải dữ liệu môn học', 'error');
    } finally {
        hideLoading();
    }
}

function displayMonHoc(data) {
    const tbody = document.getElementById('tbody-monhoc');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = `
            <tr>
                <td>${item.msmh}</td>
                <td>${item.tenmh}</td>
                <td>
                    <button class="btn-edit" onclick="editMonHoc('${item.msmh}')">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteMonHoc('${item.msmh}')">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function showAddMonHocForm() {
    document.getElementById('form-monhoc-title').textContent = 'Thêm Môn Học Mới';
    document.getElementById('mh-id').value = '';
    document.getElementById('mh-msmh').value = '';
    document.getElementById('mh-msmh').disabled = false;
    document.getElementById('mh-tenmh').value = '';
    document.getElementById('form-monhoc').style.display = 'block';
}

async function editMonHoc(msmh) {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/monhoc/${msmh}`);
        const data = await response.json();
        
        document.getElementById('form-monhoc-title').textContent = 'Sửa Thông Tin Môn Học';
        document.getElementById('mh-id').value = data.msmh;
        document.getElementById('mh-msmh').value = data.msmh;
        document.getElementById('mh-msmh').disabled = true;
        document.getElementById('mh-tenmh').value = data.tenmh;
        document.getElementById('form-monhoc').style.display = 'block';
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải thông tin môn học', 'error');
    } finally {
        hideLoading();
    }
}

async function deleteMonHoc(msmh) {
    if (!confirm('Bạn có chắc muốn xóa môn học này?')) return;
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/monhoc/${msmh}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
            showNotification('Xóa môn học thành công');
            loadMonHoc();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi xóa môn học', 'error');
    } finally {
        hideLoading();
    }
}

document.getElementById('monhoc-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const msmh = document.getElementById('mh-msmh').value;
    const tenmh = document.getElementById('mh-tenmh').value;
    const isEdit = document.getElementById('mh-id').value !== '';
    
    showLoading();
    try {
        const url = isEdit ? `${API_URL}/monhoc/${msmh}` : `${API_URL}/monhoc`;
        const method = isEdit ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ msmh, tenmh })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message);
            hideForm('form-monhoc');
            loadMonHoc();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi lưu thông tin môn học', 'error');
    } finally {
        hideLoading();
    }
});

async function searchMonHoc() {
    const keyword = document.getElementById('search-monhoc').value.trim();
    if (!keyword) {
        loadMonHoc();
        return;
    }
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/monhoc/search/${keyword}`);
        const data = await response.json();
        displayMonHoc(data);
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tìm kiếm', 'error');
    } finally {
        hideLoading();
    }
}

// ==================== SINH VIÊN ====================
async function loadSinhVien() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/sinhvien`);
        const data = await response.json();
        displaySinhVien(data);
        await loadKhoaDropdown();
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải dữ liệu sinh viên', 'error');
    } finally {
        hideLoading();
    }
}

function displaySinhVien(data) {
    const tbody = document.getElementById('tbody-sinhvien');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = `
            <tr>
                <td>${item.mssv}</td>
                <td>${item.hoten}</td>
                <td>${item.tenkhoa || ''}</td>
                <td>${item.khoahoc || ''}</td>
                <td>
                    <button class="btn-edit" onclick="editSinhVien('${item.mssv}')">✏️ Sửa</button>
                    <button class="btn-delete" onclick="deleteSinhVien('${item.mssv}')">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

async function loadKhoaDropdown() {
    try {
        const response = await fetch(`${API_URL}/khoa`);
        const data = await response.json();
        
        const selects = ['sv-mskhoa', 'ct-mskhoa'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">-- Chọn khoa --</option>';
                data.forEach(item => {
                    select.innerHTML += `<option value="${item.mskhoa}">${item.tenkhoa}</option>`;
                });
            }
        });
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

function showAddSinhVienForm() {
    document.getElementById('form-sinhvien-title').textContent = 'Thêm Sinh Viên Mới';
    document.getElementById('sv-id').value = '';
    document.getElementById('sv-mssv').value = '';
    document.getElementById('sv-mssv').disabled = false;
    document.getElementById('sv-hoten').value = '';
    document.getElementById('sv-mskhoa').value = '';
    document.getElementById('sv-khoahoc').value = '';
    document.getElementById('form-sinhvien').style.display = 'block';
}

async function editSinhVien(mssv) {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/sinhvien/${mssv}`);
        const data = await response.json();
        
        document.getElementById('form-sinhvien-title').textContent = 'Sửa Thông Tin Sinh Viên';
        document.getElementById('sv-id').value = data.mssv;
        document.getElementById('sv-mssv').value = data.mssv;
        document.getElementById('sv-mssv').disabled = true;
        document.getElementById('sv-hoten').value = data.hoten;
        document.getElementById('sv-mskhoa').value = data.mskhoa;
        document.getElementById('sv-khoahoc').value = data.khoahoc;
        document.getElementById('form-sinhvien').style.display = 'block';
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải thông tin sinh viên', 'error');
    } finally {
        hideLoading();
    }
}

async function deleteSinhVien(mssv) {
    if (!confirm('Bạn có chắc muốn xóa sinh viên này?')) return;
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/sinhvien/${mssv}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
            showNotification('Xóa sinh viên thành công');
            loadSinhVien();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi xóa sinh viên', 'error');
    } finally {
        hideLoading();
    }
}

document.getElementById('sinhvien-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mssv = document.getElementById('sv-mssv').value;
    const hoten = document.getElementById('sv-hoten').value;
    const mskhoa = document.getElementById('sv-mskhoa').value;
    const khoahoc = document.getElementById('sv-khoahoc').value;
    const isEdit = document.getElementById('sv-id').value !== '';
    
    showLoading();
    try {
        const url = isEdit ? `${API_URL}/sinhvien/${mssv}` : `${API_URL}/sinhvien`;
        const method = isEdit ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mssv, hoten, mskhoa, khoahoc })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message);
            hideForm('form-sinhvien');
            loadSinhVien();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi lưu thông tin sinh viên', 'error');
    } finally {
        hideLoading();
    }
});

async function searchSinhVien() {
    const keyword = document.getElementById('search-sinhvien').value.trim();
    if (!keyword) {
        loadSinhVien();
        return;
    }
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/sinhvien/search/${keyword}`);
        const data = await response.json();
        displaySinhVien(data);
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tìm kiếm', 'error');
    } finally {
        hideLoading();
    }
}

// ==================== CHƯƠNG TRÌNH ĐÀO TẠO ====================
async function loadCTDaoTao() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/ctdaotao`);
        const data = await response.json();
        displayCTDaoTao(data);
        await loadKhoaDropdown();
        await loadMonHocDropdown();
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải dữ liệu chương trình đào tạo', 'error');
    } finally {
        hideLoading();
    }
}

function displayCTDaoTao(data) {
    const tbody = document.getElementById('tbody-ctdaotao');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = `
            <tr>
                <td>${item.mskhoa}</td>
                <td>${item.tenkhoa || ''}</td>
                <td>${item.khoahoc}</td>
                <td>${item.msmh}</td>
                <td>${item.tenmh || ''}</td>
                <td>
                    <button class="btn-delete" onclick="deleteCTDaoTao('${item.mskhoa}', '${item.khoahoc}', '${item.msmh}')">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

async function loadMonHocDropdown() {
    try {
        const response = await fetch(`${API_URL}/monhoc`);
        const data = await response.json();
        
        const selects = ['ct-msmh', 'dk-msmon'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">-- Chọn môn học --</option>';
                data.forEach(item => {
                    select.innerHTML += `<option value="${item.msmh}">${item.tenmh}</option>`;
                });
            }
        });
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

function showAddCTDaoTaoForm() {
    document.getElementById('ct-mskhoa').value = '';
    document.getElementById('ct-khoahoc').value = '';
    document.getElementById('ct-msmh').value = '';
    document.getElementById('form-ctdaotao').style.display = 'block';
}

document.getElementById('ctdaotao-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mskhoa = document.getElementById('ct-mskhoa').value;
    const khoahoc = document.getElementById('ct-khoahoc').value;
    const msmh = document.getElementById('ct-msmh').value;
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/ctdaotao`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mskhoa, khoahoc, msmh })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message);
            hideForm('form-ctdaotao');
            loadCTDaoTao();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi lưu chương trình đào tạo', 'error');
    } finally {
        hideLoading();
    }
});

async function deleteCTDaoTao(mskhoa, khoahoc, msmh) {
    if (!confirm('Bạn có chắc muốn xóa môn học này khỏi chương trình đào tạo?')) return;
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/ctdaotao/${mskhoa}/${khoahoc}/${msmh}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
            showNotification('Xóa thành công');
            loadCTDaoTao();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi xóa', 'error');
    } finally {
        hideLoading();
    }
}

// ==================== ĐĂNG KÝ ====================
async function loadDangKy() {
    showLoading();
    try {
        const response = await fetch(`${API_URL}/dangky`);
        const data = await response.json();
        displayDangKy(data);
        await loadSinhVienDropdown();
        await loadMonHocDropdown();
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi tải dữ liệu đăng ký', 'error');
    } finally {
        hideLoading();
    }
}

function displayDangKy(data) {
    const tbody = document.getElementById('tbody-dangky');
    tbody.innerHTML = '';
    
    data.forEach(item => {
        const row = `
            <tr>
                <td>${item.mssv}</td>
                <td>${item.hoten || ''}</td>
                <td>${item.msmon}</td>
                <td>${item.tenmh || ''}</td>
                <td>${item.diemthi !== null ? item.diemthi : 'Chưa có'}</td>
                <td>
                    <button class="btn-edit" onclick="editDangKy('${item.mssv}', '${item.msmon}', ${item.diemthi})">✏️ Nhập điểm</button>
                    <button class="btn-delete" onclick="deleteDangKy('${item.mssv}', '${item.msmon}')">🗑️ Xóa</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

async function loadSinhVienDropdown() {
    try {
        const response = await fetch(`${API_URL}/sinhvien`);
        const data = await response.json();
        
        const select = document.getElementById('dk-mssv');
        select.innerHTML = '<option value="">-- Chọn sinh viên --</option>';
        data.forEach(item => {
            select.innerHTML += `<option value="${item.mssv}">${item.mssv} - ${item.hoten}</option>`;
        });
    } catch (error) {
        console.error('Lỗi:', error);
    }
}

function showAddDangKyForm() {
    document.getElementById('form-dangky-title').textContent = 'Đăng Ký Môn Học';
    document.getElementById('dk-mode').value = 'add';
    document.getElementById('dk-mssv').value = '';
    document.getElementById('dk-mssv').disabled = false;
    document.getElementById('dk-msmon').value = '';
    document.getElementById('dk-msmon').disabled = false;
    document.getElementById('dk-diemthi').value = '';
    document.getElementById('form-dangky').style.display = 'block';
}

function editDangKy(mssv, msmon, diemthi) {
    document.getElementById('form-dangky-title').textContent = 'Cập Nhật Điểm Thi';
    document.getElementById('dk-mode').value = 'edit';
    document.getElementById('dk-mssv').value = mssv;
    document.getElementById('dk-mssv').disabled = true;
    document.getElementById('dk-msmon').value = msmon;
    document.getElementById('dk-msmon').disabled = true;
    document.getElementById('dk-diemthi').value = diemthi !== null ? diemthi : '';
    document.getElementById('form-dangky').style.display = 'block';
}

document.getElementById('dangky-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mssv = document.getElementById('dk-mssv').value;
    const msmon = document.getElementById('dk-msmon').value;
    const diemthi = document.getElementById('dk-diemthi').value;
    const mode = document.getElementById('dk-mode').value;
    
    showLoading();
    try {
        let url, method;
        if (mode === 'edit') {
            url = `${API_URL}/dangky/${mssv}/${msmon}`;
            method = 'PUT';
        } else {
            url = `${API_URL}/dangky`;
            method = 'POST';
        }
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mssv, msmon, diemthi: diemthi || null })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message);
            hideForm('form-dangky');
            loadDangKy();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi lưu thông tin', 'error');
    } finally {
        hideLoading();
    }
});

async function deleteDangKy(mssv, msmon) {
    if (!confirm('Bạn có chắc muốn xóa đăng ký này?')) return;
    
    showLoading();
    try {
        const response = await fetch(`${API_URL}/dangky/${mssv}/${msmon}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
            showNotification('Xóa đăng ký thành công');
            loadDangKy();
        } else {
            showNotification(result.error || 'Có lỗi xảy ra', 'error');
        }
    } catch (error) {
        console.error('Lỗi:', error);
        showNotification('Lỗi khi xóa đăng ký', 'error');
    } finally {
        hideLoading();
    }
}

// Load initial data
loadSinhVien();
