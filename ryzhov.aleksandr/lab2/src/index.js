function getHEX() {
  return "#" + Math.floor(Math.random() * 0x1000000).toString(16).toUpperCase().padStart(6, "0");
}

let button= document.querySelector('#button');

button.addEventListener("click",
  function() {button.style.backgroundColor = getHEX();});

