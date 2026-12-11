import {isFormValid, post} from './common.js';

const form = document.querySelector('#login-form');

async function sendLogin(event) {
  event.preventDefault();
  if (!isFormValid(form)) {
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  const response = await post('/login', data);
  if (response.ok) {
    location.href = 'index.html';
  } else {
    document.querySelector('#error-dialog').showModal();
  }
}

form.addEventListener('submit', sendLogin);
