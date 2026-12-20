/* le grille de jeu reste constante 15*15  et fuel commance a 50 */
const GRID_SIZE = 15;
const START_FUEL = 50;

let grid = []; 
let fuel = START_FUEL;
let score = 0;
let gameOver = false;

/* le positionnement et fonctionnement de la voiture */
let tank = { x: 7, y: 7, dir: 0 }; 

function initGame() {
    grid = [];
    fuel = START_FUEL;
    score = 0;
    gameOver = false;
    tank = { x: 7, y: 7, dir: 0 };

    /* pour Générer espace de jeu */ 
    for (let y = 0; y < GRID_SIZE; y++) {
        let row = [];
        for (let x = 0; x < GRID_SIZE; x++) {
            let randomTile = Math.floor(Math.random() * 4); // 0, 1, 2, ou 3
            row.push(randomTile);
        }
        grid.push(row);
    }

    /* Assurer que la case de départ est vide */
    grid[tank.y][tank.x] = 0;

    /* Positionner les 20 trésors (random)*/
    let treasuresPlaced = 0;
    while (treasuresPlaced < 20) {
        let rx = Math.floor(Math.random() * GRID_SIZE);
        let ry = Math.floor(Math.random() * GRID_SIZE);
        
        /*assurer que les trésors et les numeros affichenet pas dans la meme case  */
        if (!(rx === tank.x && ry === tank.y) && grid[ry][rx] !== 4) {
            grid[ry][rx] = 4;     /* 4 représente un trésor*/
            treasuresPlaced++;
        }
    }

    updateUI();
}

   //* MISE À JOUR DE L'Affichage (dessin de ls grille ) */
function updateUI() {
    document.getElementById("score-display").textContent = score;
    document.getElementById("fuel-display").textContent = fuel + "/" + START_FUEL;

    const mazeContainer = document.getElementById("maze-container");
    mazeContainer.innerHTML = ""; // Vider la grille pour la redessiner

    /* Dessin des tuiles  dans la grille */
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            let tileDiv = document.createElement("div");
            tileDiv.classList.add("tile");

            let cellValue = grid[y][x];

            /* Attribuer les classes CSS selon la valeur */
            if (cellValue === 1) tileDiv.classList.add("block-1");
            if (cellValue === 2) tileDiv.classList.add("block-2");
            if (cellValue === 3) tileDiv.classList.add("block-3");
            if (cellValue === 4) tileDiv.classList.add("treasure");
            
            /* Afficher le chiffre de résistance si c'est un bloc */ 
            if (cellValue > 0 && cellValue < 4) {
                tileDiv.textContent = cellValue;
            }

            /* Gestion de l'image du vehicule */
            if (x === tank.x && y === tank.y) {
                /* On s'assure qu'aucun chiffre de résistance n'est affiché par-dessus de vehicule */
                tileDiv.textContent = ""; 
                tileDiv.classList.add("tank");
                /* Application de la rotation via CSS (la rotation de vehicule)*/
                tileDiv.style.transform = `rotate(${tank.dir * 90}deg)`;
            }

            mazeContainer.appendChild(tileDiv);
        }
    }

    checkGameOver();
}

/* Verification de la fin de partie */
function checkGameOver() {
    if (fuel <= 0 && !gameOver) {
        gameOver = true;

        setTimeout(() => alert("Panne d'essence ! Votre score final est de : " + score), 50);
    }
}

/* Modification des coordonnées selon la direction */
function getNextPosition() {
    let nextX = tank.x;
    let nextY = tank.y;
    if (tank.dir === 0) nextY--;    // Avance vers le Haut
    if (tank.dir === 1) nextX++;    // Avance vers la Droite
    if (tank.dir === 2) nextY++;    // Avance vers le Bas
    if (tank.dir === 3) nextX--;    // Avance vers la Gauche
    return { x: nextX, y: nextY };
}

/* BOUTONS D'ACTION */
/* Action : Tourner à gauche */
document.getElementById("btn-turn-left").addEventListener("click", () => {
    if (gameOver) return;
    /* (0 + 3) % 4 donne 3. C'est l'équivalent de faire -1 mais en restant positif pour les directions */
    tank.dir = (tank.dir + 3) % 4; 
    updateUI();
});
/* Action : Tourner à droite */
document.getElementById("btn-turn-right").addEventListener("click", () => {
    if (gameOver) return;
    tank.dir = (tank.dir + 1) % 4;
    updateUI();
});
/* Action : Avencer */
document.getElementById("btn-forward").addEventListener("click", () => {
    if (gameOver || fuel <= 0) return;

    let nextPos = getNextPosition();
    
    /* Vérifier les bordures du labyrinthe */
    if (nextPos.x >= 0 && nextPos.x < GRID_SIZE && nextPos.y >= 0 && nextPos.y < GRID_SIZE) {
        let targetCell = grid[nextPos.y][nextPos.x];
        
        /* Impossible de traverser les blocs de durabilité (1, 2, 3)*/
        if (targetCell === 0 || targetCell === 4) {
            fuel--; /* Avancer consomme 1 d'essence */
            
            if (targetCell === 4) {
                score += 1000;
                grid[nextPos.y][nextPos.x] = 0; /* Le trésor est ramassé */
            } else {
                score -= 15; /* Avancer sur une case vide enlève 15 points */ 
            }

            tank.x = nextPos.x;
            tank.y = nextPos.y;
        }
    }
    updateUI();
});

document.getElementById("btn-shoot").addEventListener("click", () => {
    if (gameOver || fuel <= 0) return;
    
    fuel--; // Tirer consomme 1 d'essence
    let targetPos = getNextPosition();

    // Vérifier les bordures du labyrinthe
    if (targetPos.x >= 0 && targetPos.x < GRID_SIZE && targetPos.y >= 0 && targetPos.y < GRID_SIZE) {
        let targetCell = grid[targetPos.y][targetPos.x];
        
        // Si c'est un bloc, on réduit sa résistance
        if (targetCell > 0 && targetCell < 4) {
            grid[targetPos.y][targetPos.x]--;
            score -= 10; // Tirer sur un bloc enlève 10 points
        }
    }
    updateUI();
});
/* Action : Réinitialiser (Recommencer) */
document.getElementById("btn-reset").addEventListener("click", () => {
    initGame();
});

/* DÉMARRAGE */
initGame();

