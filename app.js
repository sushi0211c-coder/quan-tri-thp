// Trang này chỉ là lớp vỏ để cài như app, không chứa dữ liệu. Chỉ tài khoản chủ mở được nội dung bên trong.
var APP = 'https://script.google.com/macros/s/AKfycbwSidROBp0iejVwgn50RBUUzjgncKE_zyivCUG-5fLhEM9CT4eEcefJqCCYj4QG1nnd/exec';
var $ = function (i) { return document.getElementById(i); }, f = $('app'), xong = false, lan = 0, hen = 0;
$('dn').href = 'https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(APP);

// Web app mở được thì bên trong luôn có 1 khung con; trang đăng nhập hoặc trang báo lỗi bị chặn thì không có.
function duoc() { try { return f.contentWindow.length > 0; } catch (e) { return false; } }
function mo() {
  var l = ++lan; xong = false; clearTimeout(hen);
  $('loi').hidden = true; $('cho').hidden = false;
  if (!navigator.onLine) return bao();
  f.onload = function () { if (l === lan) kiem(l, 0); };
  f.src = APP + '?t=' + Date.now();
  hen = setTimeout(function () { if (l === lan && !xong) { if (duoc()) hien(); else bao(); } }, 30000);
}
function kiem(l, n) {
  if (l !== lan || xong) return;
  if (duoc()) return hien();
  if (n < 6) setTimeout(function () { kiem(l, n + 1); }, 250); else bao();
}
function hien() { xong = true; clearTimeout(hen); $('cho').hidden = true; $('loi').hidden = true; }
function bao() {
  var mang = navigator.onLine; clearTimeout(hen);
  $('ld').textContent = mang ? 'Chưa mở được app' : 'Không có mạng';
  $('nd').textContent = mang ? 'Thường do Chrome chưa đăng nhập, hoặc đang để tài khoản Google khác làm tài khoản chính. Đăng nhập xong, quay lại đây.' : 'Kiểm tra wifi hoặc 4G rồi thử lại.';
  $('dn').hidden = !mang; $('cho').hidden = true; $('loi').hidden = false;
}
$('tl').onclick = mo;
// Vừa đăng nhập xong quay lại, hoặc vừa có mạng lại: tự mở. App đang mở sẵn thì không tải lại, để không mất phần đang nhập.
document.addEventListener('visibilitychange', function () { if (!document.hidden && !$('loi').hidden) mo(); });
addEventListener('online', function () { if (!xong) mo(); });
// Vuốt mép màn hình để trở lại: mỗi bước mở trong app là 1 mốc của trình duyệt, vuốt thì app lùi 1 bước. Hết bước thì máy mới ẩn app.
var TANG = (history.state && history.state.thpT) || 0, muon = 0, dangLui = false, khach = null;
function chinh(n) {
  muon = n; if (dangLui || n === TANG) return;
  if (n > TANG) { while (TANG < n) history.pushState({ thpT: ++TANG }, ''); return; }
  dangLui = true; history.go(n - TANG);
  setTimeout(function () { if (dangLui) { dangLui = false; TANG = (history.state && history.state.thpT) || 0; } }, 1500);
}
addEventListener('popstate', function (e) {
  var t = (e.state && e.state.thpT) || 0, tien = t > TANG; TANG = t;
  if (dangLui || tien) { dangLui = false; chinh(muon); return; }
  muon = t; if (khach) khach.w.postMessage({ thp: 1, viec: 'lui', n: t }, khach.o);
});
function trongKhung(w) { for (var i = 0; i < 8 && w; i++) { if (w === f.contentWindow) return true; if (w === w.parent) return false; w = w.parent; } return false; }
addEventListener('message', function (e) {
  var d = e.data; if (!d || d.thp !== 1 || d.viec !== 'tang' || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !trongKhung(e.source)) return;
  khach = { w: e.source, o: e.origin }; chinh(Math.max(0, Math.min(30, d.n | 0)));
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
mo();
