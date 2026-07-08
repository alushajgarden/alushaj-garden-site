// The admin password lives only in this tab's memory (a JS variable) —
// it is sent as a header on each admin request and is never saved to disk
// or localStorage by this page.
let adminPassword = null;

const loginScreen = document.getElementById('loginScreen');
const panel = document.getElementById('panel');
const loginMsg = document.getElementById('loginMsg');
const uploadMsg = document.getElementById('uploadMsg');

async function tryLogin(password) {
  loginMsg.textContent = '';
  try {
    const res = await fetch('/api/admin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    if (res.ok) {
      adminPassword = password;
      loginScreen.style.display = 'none';
      panel.style.display = 'block';
      loadAdminGallery();
    } else {
      loginMsg.textContent = 'Fjalëkalimi është i pasaktë.';
    }
  } catch (e) {
    loginMsg.textContent = 'Nuk mund të lidhemi me serverin.';
  }
}

document.getElementById('loginBtn').addEventListener('click', () => {
  const pw = document.getElementById('pw').value;
  if (!pw) return;
  tryLogin(pw);
});
document.getElementById('pw').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('loginBtn').click();
});

document.getElementById('uploadBtn').addEventListener('click', async () => {
  const fileInput = document.getElementById('photo');
  const caption = document.getElementById('caption').value;
  uploadMsg.className = 'msg';
  uploadMsg.textContent = '';

  if (!fileInput.files.length) {
    uploadMsg.className = 'msg error';
    uploadMsg.textContent = 'Zgjidh një foto së pari.';
    return;
  }

  const form = new FormData();
  form.append('photo', fileInput.files[0]);
  form.append('caption', caption);

  uploadMsg.textContent = 'Duke ngarkuar...';
  try {
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'x-admin-password': adminPassword },
      body: form
    });
    if (!res.ok) throw new Error();
    uploadMsg.className = 'msg ok';
    uploadMsg.textContent = 'Foto u shtua me sukses!';
    fileInput.value = '';
    document.getElementById('caption').value = '';
    loadAdminGallery();
  } catch (e) {
    uploadMsg.className = 'msg error';
    uploadMsg.textContent = 'Ngarkimi dështoi. Provo përsëri.';
  }
});

async function loadAdminGallery() {
  const grid = document.getElementById('adminGallery');
  grid.innerHTML = 'Duke ngarkuar...';
  const res = await fetch('/api/gallery');
  const items = await res.json();

  if (!items.length) {
    grid.innerHTML = '<p style="color:var(--ink-soft)">Nuk ka foto ende.</p>';
    return;
  }

  grid.innerHTML = items.map(item => `
    <div class="admin-thumb" data-id="${item.id}">
      <img src="/${item.path}" alt="">
      <div class="cap"><input type="text" value="${(item.caption || '').replace(/"/g, '&quot;')}" data-role="caption"></div>
      <div class="actions">
        <button class="save" data-role="save">Ruaj</button>
        <button class="del" data-role="del">Fshi</button>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('[data-role="save"]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const card = e.target.closest('.admin-thumb');
      const id = card.dataset.id;
      const caption = card.querySelector('[data-role="caption"]').value;
      await fetch(`/api/admin/gallery/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': adminPassword },
        body: JSON.stringify({ caption })
      });
      btn.textContent = 'U ruajt ✓';
      setTimeout(() => (btn.textContent = 'Ruaj'), 1500);
    });
  });

  grid.querySelectorAll('[data-role="del"]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const card = e.target.closest('.admin-thumb');
      const id = card.dataset.id;
      if (!confirm('Fshij këtë foto nga galeria?')) return;
      await fetch(`/api/admin/gallery/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': adminPassword }
      });
      loadAdminGallery();
    });
  });
}

// Show the login screen once the page has loaded
loginScreen.style.display = 'block';
