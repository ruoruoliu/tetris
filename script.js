const nextDiv = document.getElementById('next');
const nextBlocks = []
for (let i=0; i < 16; i++) {
    let newDiv = document.createElement('div');
    newDiv.classList.add('block');
    nextDiv.appendChild(newDiv);
    nextBlocks.push(newDiv);
}

const sceneDiv = document.getElementById('scene');
const sceneBlocks = [];
for (let i=0; i < 200; i++) {
    let newDiv = document.createElement('div');
    newDiv.classList.add('block');
    sceneDiv.appendChild(newDiv);
    sceneBlocks.push(newDiv);
}

// gameStatus 包括play, pause, end, ready
let gameStatus = "ready";

document.getElementById("playButton").addEventListener('click', function() {
    gameStatus = "play";
    document.getElementById("end").style.display = 'none';
    GameLoop();
})

document.getElementById("pauseButton").addEventListener('click', function() {
    gameStatus = "pause";
})

let timeFramer = 0;
const rowNum = 20, colNum = 10;
function GameLoop() {
    timeFramer++;
    if (timeFramer % 10 === 0) {
        let randomIndex = Math.floor(Math.random() * 200);
        for (let row = 0; row < rowNum; row++) {
            for (let col = 0; col < colNum; col++) {
                let index = row * colNum + col;
                if (index === randomIndex) {
                    sceneBlocks[index].style.background = `yellow`;
                }
            }
        } 
        console.log('do it!');
    }
    if (timeFramer > 100) {
        gameStatus = "end";
    }
    if (gameStatus === "pause") {
        return;
    }
    if (gameStatus === "end") {
        document.getElementById("playButton").textContent = 'replay';
        timeFramer = 0;
        document.getElementById('end').style.display = 'block';
        return;
    }
    requestAnimationFrame(GameLoop);
}
