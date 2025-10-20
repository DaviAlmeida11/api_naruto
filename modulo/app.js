// Obter todos os personagens
fetch('https://naruto-br-api.site/characters')
  .then(response => response.json())
  .then(data => console.log(data));