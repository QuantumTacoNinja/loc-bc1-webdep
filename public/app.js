
const _ = window._;  


function checkPwned() {
  fetch('/status')
    .then(res => res.json())
    .then(data => {
      if (data.pwned) {
        document.getElementById('pwned-indicator').style.display = 'block';
      }
    });
}

document.getElementById('login').onclick = () => {
  fetch('/login', { method: 'POST', body: JSON.stringify({ username: 'user1', password: 'pass' }), headers: { 'Content-Type': 'application/json' } })
    .then(res => res.json())
    .then(data => {
      if (data.role === 'admin') document.getElementById('admin-panel').style.display = 'block';  
      loadOrders();
      configureWebhook();
      simulateExternal();
      checkPwned();  
    });
};


checkPwned();  

function loadOrders() {
  fetch(`/api/order?id=1`, { headers: { 'Authorization': 'Bearer ' + getToken() } })  
    .then(res => res.json()).then(data => document.getElementById('content').innerHTML = JSON.stringify(data));
}

function adminConfig() {
  fetch('/admin/config').then(res => res.json()).then(console.log);  
}

