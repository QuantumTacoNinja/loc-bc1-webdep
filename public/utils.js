function getToken() {
  return document.cookie.split(';').find(c => c.includes('connect.sid'));
}

function configureWebhook() {
  document.getElementById('webhook-config').innerHTML = 'Webhook at /webhook'; 
}

function simulateExternal() {
  fetch('/external-sim').then(res => res.json()).then(console.log);
}