let meusFilmesFavoritos = JSON.parse(localStorage.getItem('cinekaue_dados')) || [
    {
        titulo: "Interestelar",
        ano: 2014,
        poster: "https://br.web.img2.acsta.net/r_1280_720/img/e7/aa/e7aa3aafba98ec994c06794f81c50c00.jpg"
    },
    {
        titulo: "Clube da Luta",
        ano: 1999,
        poster: "https://br.web.img3.acsta.net/medias/nmedia/18/90/95/96/20122166.jpg"
    },
    {
        titulo: "O Poderoso Chefão",
        ano: 1972,
        poster: "https://www.cineplayers.com/sites/default/files/posters/2020/08/god.jpg"
    }
];

let backupFilmes = null; 

const atualizarStorage = () => {
    localStorage.setItem('cinekaue_dados', JSON.stringify(meusFilmesFavoritos));
};

const carregarFilmes = () => {
    const container = document.getElementById('filmes-container');
    container.innerHTML = "";

    meusFilmesFavoritos.map((filme, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.innerHTML = `
            <img src="${filme.poster}" alt="Poster de ${filme.titulo}">
            <div class="card-info">
                <h3>${filme.titulo}</h3>
                <p>${filme.ano}</p>
                <button class="btn-remover" onclick="removerFilme(${index})">Excluir</button>
            </div>
        `;
        container.appendChild(card);
    });
};

const removerFilme = (index) => {
    backupFilmes = [...meusFilmesFavoritos];

    meusFilmesFavoritos.splice(index, 1);
    atualizarStorage();
    carregarFilmes();
  
    console.log("Filme removido. Pressione Ctrl + Z para desfazer.");
};

const desfazerExclusao = () => {
    if (backupFilmes) {
        meusFilmesFavoritos = [...backupFilmes];
        backupFilmes = null; 
        atualizarStorage();
        carregarFilmes();
        alert("Exclusão desfeita com sucesso!");
    }
};

window.addEventListener('keydown', (evento) => {
    
    if (evento.ctrlKey && evento.key.toLowerCase() === 'z') {
        desfazerExclusao();
    }
});

const formulario = document.getElementById('filme-form');
formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const novoFilme = {
        titulo: document.getElementById('input-titulo').value,
        ano: document.getElementById('input-ano').value,
        poster: document.getElementById('input-poster').value
    };
    meusFilmesFavoritos.unshift(novoFilme);
    backupFilmes = null; 
    atualizarStorage();
    carregarFilmes();
    formulario.reset();
});

document.addEventListener('DOMContentLoaded', carregarFilmes);

const buscarFilmeNaWeb = async () => {
    const termo = document.getElementById('input-busca').value;
    const loading = document.getElementById('loading');
    
    if (!termo) return alert("Digite o nome de um filme!");

    try {
        loading.style.display = "block";
        
        const response = await fetch(`https://www.omdbapi.com/?s=${termo}&apikey=8bbcaac8`);
        const dados = await response.json();

        if (dados.Response === "True") {
            const filmeApi = dados.Search[0];
            
            let urlPoster = (filmeApi.Poster && filmeApi.Poster !== "N/A") 
                ? filmeApi.Poster 
                : "https://via.placeholder.com/300x450?text=Sem+Poster";

            const novoFilme = {
                titulo: filmeApi.Title,
                ano: filmeApi.Year,
                poster: urlPoster
            };

            meusFilmesFavoritos.unshift(novoFilme);
            atualizarStorage();
            carregarFilmes();
            document.getElementById('input-busca').value = ""; 
        } else {
            alert("Filme não encontrado!");
        }
    } catch (erro) {
        console.error("Erro na API:", erro);
        alert("Erro ao conectar com o servidor de filmes.");
    } finally {
        loading.style.display = "none";
    }
};

document.getElementById('btn-buscar').addEventListener('click', buscarFilmeNaWeb);
