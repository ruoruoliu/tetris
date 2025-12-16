const nextDiv = document.getElementById('next');
const nextBlocks = []
for (let i=0; i < 16; i++) {
    let newDiv = document.createElement('div');
    newDiv.classList.add('block');
    newDiv.textContent = i;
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

const index2Color = ['red', 'yellow', 'blue', 'green', 'purple', 'orange', 'cyan'];

let blockState = {
    index: 0,
    rotation: 0,
    x: 1,
    y: 4,
}

// 七种模块在next中的index
const nextBlockIndices = [
    [2, 6, 10, 14], // I
    [5, 6, 9, 10], // O
    [1, 5, 9, 10], // L
    [1, 2, 5, 9], // J
    [1, 5, 6, 9], // T
    [1, 5, 6, 10], // S
    [2, 5, 6, 9], // Z
]


let blockColors = Array.from({length: 20}, () => Array.from({length: 10}, () => 'white'));

// gameStatus 包括play, pause, end, ready
let gameStatus = "ready";
let nextBlockIndex = -1, blockIndex = -1;
let score = 0, best = 0;

document.getElementById("playButton").addEventListener('click', function() {
    if (gameStatus === "ready") {
        nextBlockIndex = Math.floor(Math.random() * 7);
        NewBlock();
    }
    if (gameStatus === "end") {
        blockColors = Array.from({length: 20}, () => Array.from({length: 10}, () => 'white'));
        document.getElementById("end").style.display = 'none';
        nextBlockIndex = Math.floor(Math.random() * 7);
        score = 0; // 重置分数
        document.getElementById("score").textContent = score;
        document.getElementById("best").textContent = best;
        NewBlock();
        UpdateScene(); // 立即刷新画面，清除上一局的残留
    }

    if (gameStatus != "play") {
        gameStatus = "play";
        document.getElementById("playButton").textContent = 'play';
        GameLoop();
    }
})

document.getElementById("pauseButton").addEventListener('click', function() {
    gameStatus = "pause";
})

window.addEventListener('keydown', (event) => {
    if (gameStatus === "play") {
        // 旋转
        if (event.code === 'ArrowUp') {
            event.preventDefault();

            blockState.rotation = (blockState.rotation + 1) % 4;
            // 如果旋转后出框了，就反方向移动一位
            if (!canMoveBlock(0, 0)) {
                if (canMoveBlock(0, 1)) {
                    blockState.y += 1;
                }
                else {
                    blockState.y -= 1;
                }
            }
            UpdateScene();
        }
        // 向左移动
        if (event.code === 'ArrowLeft') {
            event.preventDefault();

            if (canMoveBlock(0, -1)) {
                blockState.y -= 1;
                UpdateScene();
            }
            
        }
        // 向右移动
        if (event.code === 'ArrowRight') {
            event.preventDefault();

            if (canMoveBlock(0, 1)) {
                blockState.y += 1;
                UpdateScene();
            }
            
        }
        // 向下加速移动
        if (event.code === 'ArrowDown') {
            event.preventDefault();

            if (canMoveBlock(1, 0)) {
                blockState.x += 1;
                UpdateScene();
            }
            
        }
        // 向下落到底
        if (event.code === 'Space') {
            event.preventDefault();

            let moveX = 0;
            while ( canMoveBlock(moveX, 0) ) {
                moveX++;
            }
            blockState.x += moveX - 1;
            UpdateScene();
        }
    }
})

let timeFramer = 0;
const rowNum = 20, colNum = 10;

function NewBlock() {
    blockIndex = nextBlockIndex;
    blockState = {
        index: blockIndex,
        rotation: 0,
        x: 1,
        y: 4,
    };
    let newBlockIndices = GetBlockAllIndices(blockState);
    for (let [newX, newY] of newBlockIndices) {
        if (blockColors[newX][newY] != "white") {
            return false;
        }
    }
    nextBlockIndex = Math.floor(Math.random() * 7);
    for (let i=0; i < 16; i++) {
        if (nextBlockIndices[nextBlockIndex].includes(i)) {
            nextBlocks[i].style.background = index2Color[nextBlockIndex];
        }
        else {
            nextBlocks[i].style.background = 'white';
        } 
    }
    console.log(`NewBlock: ${blockIndex}, ${nextBlockIndex}`);
    return true;
} 

/**
 * 定义所有俄罗斯方块的初始形状（旋转状态 0）。
 * 每个数组包含 4 个 [deltaX, deltaY] 坐标对，表示相对于锚点 (0, 0) 的偏移量。
 */
const TETROMINOES = [
    // I 块 (直线)
    [
        [-1, 0], [0, 0], [1, 0], [2, 0]
    ],
    // O 块 (方形)
    [
        [0, 0], [-1, 0], [-1, 1], [0, 1]
    ],
    // L 块
    [
        [-1, 0], [0, 0], [1, 0], [1, 1]
    ],
    // J 块
    [
        [-1, 0], [0, 0], [1, 0], [-1, 1]
    ],
    // T 块
    [
        [-1, 0], [0, 0], [1, 0], [0, 1]
    ],
    // S 块
    [
        [-1, 0], [0, 0], [0, 1], [1, 1]
    ],
    // Z 块
    [
        [0, 0], [1, 0], [-1, 1], [0, 1]
    ],
];


function GetBlockAllIndices(bs) {
    let allIndices = [];
    for (let i=0; i < 4; i++) {
        let relativeDelta = TETROMINOES[bs.index][i];
        for (let j=0; j < bs.rotation; j++) {
            relativeDelta = [relativeDelta[1], -relativeDelta[0]];
        }
        let x = bs.x + relativeDelta[0];
        let y = bs.y + relativeDelta[1];
        allIndices.push([x, y]);
    } 
    return allIndices;
}


function canMoveBlock(moveX, moveY) {
    let blockIndices = GetBlockAllIndices(blockState);
    let cannotMoveIndex = (x, y) => {
        return x >= rowNum || y < 0 || y >= colNum || blockColors[x][y] != 'white';
    }
    for (let [x, y] of blockIndices) {
        let newX = x + moveX, newY = y + moveY;
        if (cannotMoveIndex(newX, newY)) {
            return false;
        }
    }
    return true;
}

function UpdateScene() {
    // 先对blockColors上色
    for (let row = 0; row < rowNum; row++) {
        for (let col = 0; col < colNum; col++) {
            let index = row * colNum + col;
            sceneBlocks[index].style.background = blockColors[row][col];
            sceneBlocks[index].style.border = 'none'; // 清除之前的 border
        }
    }
    // 画预期掉落block (Ghost Block)
    // 1. 计算能掉落多远
    let moveX = 0;
    while (canMoveBlock(moveX + 1, 0)) { // 注意这里要探测 +1 的位置
        moveX++;
    }
    
    // 2. 只有当能移动时才画 ghost
    if (moveX > 0) {
        let dropBlockState = {...blockState};
        dropBlockState.x += moveX;
        let dropBlockIndices = GetBlockAllIndices(dropBlockState);
        for (let [x, y] of dropBlockIndices) {
            let dropIndex = x * colNum + y;
            // 确保不覆盖已经存在的方块颜色（虽然 ghost 通常在空白处，但为了保险）
            if (blockColors[x][y] === 'white') {
                sceneBlocks[dropIndex].style.border = `1px dashed ${index2Color[blockState.index]}`;
            }
        }
    }

    // 画当前block
    let blockIndices = GetBlockAllIndices(blockState);
    for (let [x, y] of blockIndices) {
        let index = x * colNum + y;
        sceneBlocks[index].style.background = index2Color[blockState.index];
        sceneBlocks[index].style.border = 'none'; // 确保当前方块没有虚线边框
    }
}

function ClearLines() {
    let targetLine = rowNum - 1, curLine = rowNum - 1;
    let clearLineNum = 0;
    while (curLine >= 0) {
        if ( blockColors[curLine].every((element) => { return element != "white"; }) ) {
            // 这一行满了，不复制给 targetLine，直接跳过（相当于消除了）
            clearLineNum++;
        }
        else {
            // 这一行没满，把它“深拷贝”到 targetLine 的位置
            blockColors[targetLine] = [...blockColors[curLine]];
            targetLine--;
        }
        curLine--;
    }
    
    // 顶部剩下的行全部填充为白色（新生成的空行）
    while (targetLine >= 0) {
        blockColors[targetLine] = Array.from({length: colNum}, () => "white");
        targetLine--;
    }
    
    return clearLineNum;
}

function GameLoop() {
    timeFramer++;
    let canNewBlock = true;
    if (timeFramer % 50 === 0) {
        // 更新block的位置
        if (canMoveBlock(1, 0)) {
            blockState.x += 1; 
        }
        else {
            // 修改颜色
            let blockIndices = GetBlockAllIndices(blockState);
            for (let [x, y] of blockIndices) {
                blockColors[x][y] = index2Color[blockState.index];
            }
            score += ClearLines();
            document.getElementById("score").textContent = score;
            canNewBlock = NewBlock();
        }
        if (canNewBlock) {
            UpdateScene();
        }
    }
    // 触发失败条件
    if (!canNewBlock) {
        gameStatus = "end";
    }
    // 用户点击pause按钮暂停游戏
    if (gameStatus === "pause") {
        return;
    }
    // 游戏失败
    if (gameStatus === "end") {
        best = Math.max(best, score);
        document.getElementById("playButton").textContent = 'replay';
        timeFramer = 0;
        document.getElementById('end').style.display = 'block';
        return;
    }
    requestAnimationFrame(GameLoop);
}
