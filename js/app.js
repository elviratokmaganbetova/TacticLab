import { CONFIG } from './config.js';
// Using the correct ES module import for PIXI
import * as PIXI from 'https://cdn.jsdelivr.net/npm/pixi.js@7.3.1/+esm';
import { Chart, LinearScale, CategoryScale, PointElement, LineElement, BarElement, LineController, BarController, RadarController, RadialLinearScale, Tooltip, Legend } from 'https://cdn.jsdelivr.net/npm/chart.js@4.3.0/+esm';

// Register the required Chart.js components
Chart.register(
    LinearScale,
    CategoryScale,
    PointElement,
    LineElement, 
    BarElement,
    RadarController,
    RadialLinearScale,
    LineController,
    BarController,
    Tooltip,
    Legend
);

document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initTacticalBoard();
    initMatchSimulation();
    initAnalysisCharts();
    initDevelopmentCharts();
    loadTeamData();
    initEventListeners();
    
    // Показать уведомление о готовности приложения
    showNotification('Приложение загружено и готово к работе', 'success');
});

// Функция для инициализации навигации между экранами
function initNavigation() {
    const navButtons = document.querySelectorAll('.nav-button');
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Убираем активный класс у всех кнопок и экранов
            navButtons.forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));
            
            // Добавляем активный класс к нажатой кнопке
            button.classList.add('active');
            
            // Показываем соответствующий экран
            const screenId = button.getAttribute('data-screen') + '-screen';
            document.getElementById(screenId).classList.add('active');
            
            // Если это экран тактики, обновляем тактическую доску
            if (button.getAttribute('data-screen') === 'tactics') {
                const formationSelect = document.getElementById('formation-select');
                if (formationSelect) {
                    updateFormation(tacticalBoardApp, formationSelect.value);
                }
            }
        });
    });
    
    // Обработчик для кнопки начала сценария
    document.getElementById('start-scenario').addEventListener('click', () => {
        // Переключаемся на экран команды
        document.querySelector('.nav-button[data-screen="team"]').click();
        showNotification('Сценарий "Турнирный Путь" запущен!', 'success');
    });
}

// Глобальная переменная для хранения экземпляра приложения тактической доски
let tacticalBoardApp = null;

// Функция для инициализации тактической доски
function initTacticalBoard() {
    const pitch = document.querySelector('.pitch');
    if (!pitch) return;
    
    // Создаем экземпляр PIXI.Application для тактической доски
    const app = new PIXI.Application({
        width: pitch.clientWidth,
        height: pitch.clientHeight,
        backgroundColor: 0x85b874,
        resolution: window.devicePixelRatio || 1,
        antialias: true
    });
    
    // Сохраняем экземпляр в глобальную переменную
    tacticalBoardApp = app;
    
    pitch.appendChild(app.view);
    
    // Добавляем разметку поля
    drawPitchMarkings(app);
    
    // Добавляем игроков на поле согласно выбранной схеме
    const formationSelect = document.getElementById('formation-select');
    
    if (formationSelect) {
        formationSelect.addEventListener('change', () => {
            updateFormation(app, formationSelect.value);
        });
        
        // Инициализируем с текущей выбранной схемой
        updateFormation(app, formationSelect.value);
    }
    
    // Добавляем обработчики для пресетов формаций
    const formationPresets = document.querySelectorAll('.preset');
    formationPresets.forEach(preset => {
        preset.addEventListener('click', () => {
            const formationVariant = preset.getAttribute('data-formation');
            applyFormationVariant(app, formationVariant);
            
            // Выделяем активный пресет
            formationPresets.forEach(p => p.classList.remove('active'));
            preset.classList.add('active');
        });
    });
    
    // Инициализация вкладок настроек
    initTabs('settings-tabs', 'tab-button', 'tab-content');
    
    // Инициализация кнопок "Сохранить схему" и "Загрузить схему"
    const saveSchemeButton = document.querySelector('.secondary-button:nth-of-type(1)');
    const loadSchemeButton = document.querySelector('.secondary-button:nth-of-type(2)');
    
    if (saveSchemeButton) {
        saveSchemeButton.addEventListener('click', () => {
            saveCurrentFormation();
        });
    }
    
    if (loadSchemeButton) {
        loadSchemeButton.addEventListener('click', () => {
            loadSavedFormation(app);
        });
    }
}

// Функция для сохранения текущей схемы
function saveCurrentFormation() {
    // Получаем текущую схему
    const formationSelect = document.getElementById('formation-select');
    const currentFormation = formationSelect ? formationSelect.value : '4-4-2';
    
    // Получаем позиции всех игроков на поле
    const playerPositions = [];
    
    if (tacticalBoardApp) {
        const players = tacticalBoardApp.stage.children.filter(child => child.name && child.name.startsWith('player'));
        players.forEach(player => {
            const playerNumber = player.name.split('-')[1];
            playerPositions.push({
                number: playerNumber,
                x: player.x / tacticalBoardApp.screen.width, // Сохраняем позицию как пропорцию размера поля
                y: player.y / tacticalBoardApp.screen.height
            });
        });
    }
    
    // Создаем объект для сохранения
    const savedFormation = {
        name: currentFormation,
        positions: playerPositions,
        timestamp: new Date().toISOString()
    };
    
    // Сохраняем в localStorage
    try {
        let savedFormations = JSON.parse(localStorage.getItem('savedFormations')) || [];
        savedFormations.push(savedFormation);
        localStorage.setItem('savedFormations', JSON.stringify(savedFormations));
        showNotification('Схема успешно сохранена', 'success');
    } catch (e) {
        console.error('Ошибка при сохранении схемы:', e);
        showNotification('Ошибка при сохранении схемы', 'danger');
    }
}

// Функция для загрузки сохраненной схемы
function loadSavedFormation(app) {
    try {
        const savedFormations = JSON.parse(localStorage.getItem('savedFormations')) || [];
        
        if (savedFormations.length === 0) {
            showNotification('Нет сохраненных схем', 'warning');
            return;
        }
        
        // Получаем последнюю сохраненную схему
        const lastFormation = savedFormations[savedFormations.length - 1];
        
        // Обновляем селект с формацией
        const formationSelect = document.getElementById('formation-select');
        if (formationSelect) {
            formationSelect.value = lastFormation.name;
        }
        
        // Очищаем поле от игроков
        const existingPlayers = app.stage.children.filter(child => child.name && child.name.startsWith('player'));
        existingPlayers.forEach(player => app.stage.removeChild(player));
        
        // Добавляем вратаря
        addPlayer(app, app.screen.width * 0.1, app.screen.height / 2, 1, 'ВР', 0xff0000);
        
        // Восстанавливаем позиции игроков
        lastFormation.positions.forEach(pos => {
            const playerNumber = parseInt(pos.number);
            if (playerNumber !== 1) { // Пропускаем вратаря, он уже добавлен
                // Определяем цвет в зависимости от роли игрока (приблизительно)
                let color = 0x0000ff; // По умолчанию синий (защитники)
                if (playerNumber >= 6 && playerNumber <= 8) color = 0x00ff00; // Зеленый для полузащитников
                if (playerNumber >= 9) color = 0xff9900; // Оранжевый для нападающих
                
                // Определяем позицию
                let position = 'ЦЗ';
                if (playerNumber >= 6 && playerNumber <= 8) position = 'ЦП';
                if (playerNumber >= 9) position = 'ЦН';
                
                // Восстанавливаем позицию из пропорций
                const x = pos.x * app.screen.width;
                const y = pos.y * app.screen.height;
                
                addPlayer(app, x, y, playerNumber, position, color);
            }
        });
        
        showNotification('Схема успешно загружена', 'success');
    } catch (e) {
        console.error('Ошибка при загрузке схемы:', e);
        showNotification('Ошибка при загрузке схемы', 'danger');
    }
}

// Функция для применения варианта формации
function applyFormationVariant(app, variant) {
    // Получаем основную схему из селекта
    const formationSelect = document.getElementById('formation-select');
    const baseFormation = formationSelect.value;
    
    // Очищаем поле от текущих игроков
    const existingPlayers = app.stage.children.filter(child => child.name && child.name.startsWith('player'));
    existingPlayers.forEach(player => app.stage.removeChild(player));
    
    // Применяем вариант схемы
    let playerPositions = [];
    
    switch (variant) {
        case '4-4-2-classic':
            // Классическая 4-4-2 с прямыми линиями
            playerPositions = getClassic442Positions(app.screen.width, app.screen.height);
            updateFormationDescription('Классическая 4-4-2 с равномерно распределенными игроками, обеспечивающая хорошее прикрытие всех зон поля.', '4-4-2-classic');
            break;
        case '4-4-2-diamond':
            // 4-4-2 с ромбом в центре
            playerPositions = getDiamond442Positions(app.screen.width, app.screen.height);
            updateFormationDescription('4-4-2 с ромбом в полузащите, где опорный полузащитник играет глубже, а плеймейкер выдвинут вперед.', '4-4-2-diamond');
            break;
        case '4-4-2-flat':
            // Плоская 4-4-2
            playerPositions = getFlat442Positions(app.screen.width, app.screen.height);
            updateFormationDescription('Плоская 4-4-2 с акцентом на фланговую игру и компактной средней линией без явных опорников и атакующих полузащитников.', '4-4-2-flat');
            break;
        default:
            // Если вариант не распознан, используем стандартную функцию обновления
            updateFormation(app, baseFormation);
            return;
    }
    
    // Добавляем вратаря
    addPlayer(app, app.screen.width * 0.1, app.screen.height / 2, 1, 'ВР', 0xff0000);
    
    // Добавляем полевых игроков
    let playerNumber = 2; // Начинаем с номера 2, т.к. 1 - вратарь
    playerPositions.forEach(pos => {
        addPlayer(app, pos.x, pos.y, playerNumber, pos.position, pos.color);
        playerNumber++;
    });
}

// Обновление описания формации с визуализацией
function updateFormationDescription(description, formationVariant) {
    const descriptionElement = document.querySelector('.formation-description');
    if (descriptionElement) {
        // Добавляем SVG визуализацию формации вместе с описанием
        const svgContent = getFormationSVG(formationVariant);
        
        descriptionElement.innerHTML = `
            <div class="formation-visualization">
                ${svgContent}
            </div>
            <p>${description}</p>
            <ul>
                <li><strong>Сильные стороны:</strong> Сбалансированность, прикрытие всех зон поля</li>
                <li><strong>Слабые стороны:</strong> Может уступать в центре поля против 3-х центральных полузащитников</li>
            </ul>
        `;
    }
}

// Функция для получения SVG визуализации формации
function getFormationSVG(formationVariant) {
    const svgMap = {
        '4-4-2-classic': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="70" r="10" fill="#0000ff" />
                <circle cx="60" cy="120" r="10" fill="#0000ff" />
                <circle cx="60" cy="180" r="10" fill="#0000ff" />
                <circle cx="60" cy="230" r="10" fill="#0000ff" />
                <!-- Полузащитники -->
                <circle cx="110" cy="70" r="10" fill="#00ff00" />
                <circle cx="110" cy="120" r="10" fill="#00ff00" />
                <circle cx="110" cy="180" r="10" fill="#00ff00" />
                <circle cx="110" cy="230" r="10" fill="#00ff00" />
                <!-- Нападающие -->
                <circle cx="160" cy="120" r="10" fill="#ff9900" />
                <circle cx="160" cy="180" r="10" fill="#ff9900" />
            </svg>
        `,
        '4-4-2-diamond': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="70" r="10" fill="#0000ff" />
                <circle cx="60" cy="120" r="10" fill="#0000ff" />
                <circle cx="60" cy="180" r="10" fill="#0000ff" />
                <circle cx="60" cy="230" r="10" fill="#0000ff" />
                <!-- Полузащитники (ромб) -->
                <circle cx="100" cy="150" r="10" fill="#00ff00" /> <!-- Опорник -->
                <circle cx="120" cy="100" r="10" fill="#00ff00" /> <!-- Левый -->
                <circle cx="120" cy="200" r="10" fill="#00ff00" /> <!-- Правый -->
                <circle cx="140" cy="150" r="10" fill="#00ff00" /> <!-- Плеймейкер -->
                <!-- Нападающие -->
                <circle cx="160" cy="120" r="10" fill="#ff9900" />
                <circle cx="160" cy="180" r="10" fill="#ff9900" />
            </svg>
        `,
        '4-4-2-flat': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="70" r="10" fill="#0000ff" />
                <circle cx="60" cy="120" r="10" fill="#0000ff" />
                <circle cx="60" cy="180" r="10" fill="#0000ff" />
                <circle cx="60" cy="230" r="10" fill="#0000ff" />
                <!-- Полузащитники (плоская линия) -->
                <circle cx="120" cy="60" r="10" fill="#00ff00" />
                <circle cx="120" cy="120" r="10" fill="#00ff00" />
                <circle cx="120" cy="180" r="10" fill="#00ff00" />
                <circle cx="120" cy="240" r="10" fill="#00ff00" />
                <!-- Нападающие -->
                <circle cx="160" cy="120" r="10" fill="#ff9900" />
                <circle cx="160" cy="180" r="10" fill="#ff9900" />
            </svg>
        `,
        '4-3-3': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="70" r="10" fill="#0000ff" />
                <circle cx="60" cy="120" r="10" fill="#0000ff" />
                <circle cx="60" cy="180" r="10" fill="#0000ff" />
                <circle cx="60" cy="230" r="10" fill="#0000ff" />
                <!-- Полузащитники -->
                <circle cx="120" cy="100" r="10" fill="#00ff00" />
                <circle cx="120" cy="150" r="10" fill="#00ff00" />
                <circle cx="120" cy="200" r="10" fill="#00ff00" />
                <!-- Нападающие -->
                <circle cx="160" cy="75" r="10" fill="#ff9900" />
                <circle cx="160" cy="150" r="10" fill="#ff9900" />
                <circle cx="160" cy="225" r="10" fill="#ff9900" />
            </svg>
        `,
        '3-5-2': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="90" r="10" fill="#0000ff" />
                <circle cx="60" cy="150" r="10" fill="#0000ff" />
                <circle cx="60" cy="210" r="10" fill="#0000ff" />
                <!-- Полузащитники -->
                <circle cx="90" cy="50" r="10" fill="#00ff00" /> <!-- Левый вингбек -->
                <circle cx="120" cy="90" r="10" fill="#00ff00" />
                <circle cx="120" cy="150" r="10" fill="#00ff00" />
                <circle cx="120" cy="210" r="10" fill="#00ff00" />
                <circle cx="90" cy="250" r="10" fill="#00ff00" /> <!-- Правый вингбек -->
                <!-- Нападающие -->
                <circle cx="160" cy="120" r="10" fill="#ff9900" />
                <circle cx="160" cy="180" r="10" fill="#ff9900" />
            </svg>
        `,
        '4-2-3-1': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="70" r="10" fill="#0000ff" />
                <circle cx="60" cy="120" r="10" fill="#0000ff" />
                <circle cx="60" cy="180" r="10" fill="#0000ff" />
                <circle cx="60" cy="230" r="10" fill="#0000ff" />
                <!-- Опорные полузащитники -->
                <circle cx="100" cy="120" r="10" fill="#00ff00" />
                <circle cx="100" cy="180" r="10" fill="#00ff00" />
                <!-- Атакующие полузащитники -->
                <circle cx="130" cy="75" r="10" fill="#00ff00" />
                <circle cx="130" cy="150" r="10" fill="#00ff00" />
                <circle cx="130" cy="225" r="10" fill="#00ff00" />
                <!-- Нападающий -->
                <circle cx="160" cy="150" r="10" fill="#ff9900" />
            </svg>
        `,
        '5-3-2': `
            <svg width="200" height="300" viewBox="0 0 200 300" class="formation-svg">
                <rect x="0" y="0" width="200" height="300" fill="#85b874" />
                <!-- Вратарь -->
                <circle cx="20" cy="150" r="10" fill="#ff0000" />
                <!-- Защитники -->
                <circle cx="60" cy="50" r="10" fill="#0000ff" />
                <circle cx="60" cy="100" r="10" fill="#0000ff" />
                <circle cx="60" cy="150" r="10" fill="#0000ff" />
                <circle cx="60" cy="200" r="10" fill="#0000ff" />
                <circle cx="60" cy="250" r="10" fill="#0000ff" />
                <!-- Полузащитники -->
                <circle cx="120" cy="90" r="10" fill="#00ff00" />
                <circle cx="120" cy="150" r="10" fill="#00ff00" />
                <circle cx="120" cy="210" r="10" fill="#00ff00" />
                <!-- Нападающие -->
                <circle cx="160" cy="120" r="10" fill="#ff9900" />
                <circle cx="160" cy="180" r="10" fill="#ff9900" />
            </svg>
        `
    };
    
    return svgMap[formationVariant] || svgMap['4-4-2-classic'];
}

function updateFormation(app, formation) {
    // Очищаем поле от игроков (кроме разметки)
    const existingPlayers = app.stage.children.filter(child => child.name && child.name.startsWith('player'));
    existingPlayers.forEach(player => app.stage.removeChild(player));
    
    // Добавляем вратаря
    addPlayer(app, app.screen.width * 0.1, app.screen.height / 2, 1, 'ВР', 0xff0000);
    
    // Расставляем игроков в зависимости от схемы
    let positions = [];
    let formationVariant = '';
    
    switch(formation) {
        case '4-4-2':
            positions = getClassic442Positions(app.screen.width, app.screen.height);
            formationVariant = '4-4-2-classic';
            break;
        case '4-3-3':
            positions = get433Positions(app.screen.width, app.screen.height);
            formationVariant = '4-3-3';
            break;
        case '3-5-2':
            positions = get352Positions(app.screen.width, app.screen.height);
            formationVariant = '3-5-2';
            break;
        case '4-2-3-1':
            positions = get4231Positions(app.screen.width, app.screen.height);
            formationVariant = '4-2-3-1';
            break;
        case '5-3-2':
            positions = get532Positions(app.screen.width, app.screen.height);
            formationVariant = '5-3-2';
            break;
        default:
            positions = getClassic442Positions(app.screen.width, app.screen.height);
            formationVariant = '4-4-2-classic';
    }
    
    // Добавляем полевых игроков
    let playerNumber = 2; // Начинаем с номера 2, т.к. 1 - вратарь
    positions.forEach(pos => {
        addPlayer(app, pos.x, pos.y, playerNumber, pos.position, pos.color);
        playerNumber++;
    });
    
    // Обновляем описание формации с визуализацией
    updateFormationDescription(`Схема ${formation} с равномерно распределенными игроками, обеспечивающая баланс между атакой и обороной.`, formationVariant);
}

// Функция для добавления игрока на поле
function addPlayer(app, x, y, number, position, color) {
    // Создаем игрока (круг)
    const player = new PIXI.Graphics();
    player.beginFill(color);
    player.drawCircle(0, 0, 15);
    player.endFill();
    
    // Добавляем номер игрока
    const playerNumber = new PIXI.Text(number.toString(), {
        fontFamily: 'Arial',
        fontSize: 12,
        fill: 0xffffff,
        align: 'center'
    });
    playerNumber.anchor.set(0.5);
    player.addChild(playerNumber);
    
    // Добавляем позицию игрока
    const playerPosition = new PIXI.Text(position, {
        fontFamily: 'Arial',
        fontSize: 10,
        fill: 0xffffff,
        align: 'center'
    });
    playerPosition.anchor.set(0.5);
    playerPosition.y = 20;
    player.addChild(playerPosition);
    
    // Устанавливаем позицию игрока
    player.x = x;
    player.y = y;
    
    // Даем имя для идентификации
    player.name = `player-${number}`;
    
    // Делаем игрока интерактивным (для перетаскивания)
    player.interactive = true;
    player.buttonMode = true;
    
    // Обработчики для перемещения
    player.on('pointerdown', onDragStart)
          .on('pointerup', onDragEnd)
          .on('pointerupoutside', onDragEnd)
          .on('pointermove', onDragMove);
    
    // Добавляем игрока на поле
    app.stage.addChild(player);
    
    return player;
}

// Функции для обработки перетаскивания
function onDragStart(event) {
    this.dragging = true;
    this.data = event.data;
    this.alpha = 0.7;
    this.dragStartPos = this.data.getLocalPosition(this.parent);
    this.dragStartPos.x = this.x;
    this.dragStartPos.y = this.y;
}

function onDragEnd() {
    this.alpha = 1;
    this.dragging = false;
    this.data = null;
}

function onDragMove() {
    if (this.dragging) {
        const newPosition = this.data.getLocalPosition(this.parent);
        this.x = newPosition.x;
        this.y = newPosition.y;
    }
}

// Позиции для различных схем
function getClassic442Positions(width, height) {
    return [
        // Защитники
        {x: width * 0.25, y: height * 0.2, position: 'ЛЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.4, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.6, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.8, position: 'ПЗ', color: 0x0000ff},
        // Полузащитники
        {x: width * 0.5, y: height * 0.2, position: 'ЛП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.4, position: 'ЦП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.6, position: 'ЦП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.8, position: 'ПП', color: 0x00ff00},
        // Нападающие
        {x: width * 0.75, y: height * 0.35, position: 'ЦН', color: 0xff9900},
        {x: width * 0.75, y: height * 0.65, position: 'ЦН', color: 0xff9900}
    ];
}

function getDiamond442Positions(width, height) {
    return [
        // Защитники
        {x: width * 0.25, y: height * 0.2, position: 'ЛЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.4, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.6, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.8, position: 'ПЗ', color: 0x0000ff},
        // Полузащитники (ромб)
        {x: width * 0.45, y: height * 0.5, position: 'ОП', color: 0x00ff00}, // Опорник
        {x: width * 0.5, y: height * 0.2, position: 'ЛП', color: 0x00ff00}, // Левый
        {x: width * 0.5, y: height * 0.8, position: 'ПП', color: 0x00ff00}, // Правый
        {x: width * 0.55, y: height * 0.5, position: 'АП', color: 0x00ff00}, // Плеймейкер
        // Нападающие
        {x: width * 0.75, y: height * 0.35, position: 'ЦН', color: 0xff9900},
        {x: width * 0.75, y: height * 0.65, position: 'ЦН', color: 0xff9900}
    ];
}

function getFlat442Positions(width, height) {
    return [
        // Защитники
        {x: width * 0.25, y: height * 0.2, position: 'ЛЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.4, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.6, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.8, position: 'ПЗ', color: 0x0000ff},
        // Полузащитники (плоская линия)
        {x: width * 0.5, y: height * 0.15, position: 'ЛП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.38, position: 'ЦП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.62, position: 'ЦП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.85, position: 'ПП', color: 0x00ff00},
        // Нападающие
        {x: width * 0.75, y: height * 0.35, position: 'ЦН', color: 0xff9900},
        {x: width * 0.75, y: height * 0.65, position: 'ЦН', color: 0xff9900}
    ];
}

function get433Positions(width, height) {
    // Аналогично get442Positions, но с другой расстановкой
    return [
        // Вратарь
        {x: width * 0.1, y: height * 0.5},
        // Защитники
        {x: width * 0.2, y: height * 0.2},
        {x: width * 0.2, y: height * 0.4},
        {x: width * 0.2, y: height * 0.6},
        {x: width * 0.2, y: height * 0.8},
        // Полузащитники
        {x: width * 0.5, y: height * 0.3},
        {x: width * 0.5, y: height * 0.5},
        {x: width * 0.5, y: height * 0.7},
        // Нападающие
        {x: width * 0.8, y: height * 0.2},
        {x: width * 0.8, y: height * 0.5},
        {x: width * 0.8, y: height * 0.8}
    ];
}

function get352Positions(width, height, isHome) {
    // Аналогично get442Positions, но с другой расстановкой
    const startX = isHome ? width * 0.2 : width * 0.8;
    const endX = isHome ? width * 0.8 : width * 0.2;
    const direction = isHome ? 1 : -1;
    
    return [
        // Вратарь
        {x: isHome ? width * 0.1 : width * 0.9, y: height * 0.5},
        // Защитники
        {x: startX, y: height * 0.3},
        {x: startX, y: height * 0.5},
        {x: startX, y: height * 0.7},
        // Полузащитники
        {x: startX + (endX - startX) * 0.3 * direction, y: height * 0.15},
        {x: startX + (endX - startX) * 0.4 * direction, y: height * 0.3},
        {x: startX + (endX - startX) * 0.4 * direction, y: height * 0.5},
        {x: startX + (endX - startX) * 0.4 * direction, y: height * 0.7},
        {x: startX + (endX - startX) * 0.3 * direction, y: height * 0.85},
        // Нападающие
        {x: startX + (endX - startX) * 0.7 * direction, y: height * 0.35},
        {x: startX + (endX - startX) * 0.7 * direction, y: height * 0.65}
    ];
}

function get4231Positions(width, height) {
    return [
        // Защитники
        {x: width * 0.25, y: height * 0.2, position: 'ЛЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.4, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.6, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.8, position: 'ПЗ', color: 0x0000ff},
        // Опорные полузащитники
        {x: width * 0.45, y: height * 0.4, position: 'ОП', color: 0x00ff00},
        {x: width * 0.45, y: height * 0.6, position: 'ОП', color: 0x00ff00},
        // Атакующие полузащитники
        {x: width * 0.6, y: height * 0.2, position: 'ЛАП', color: 0x00ff00},
        {x: width * 0.6, y: height * 0.5, position: 'ЦАП', color: 0x00ff00},
        {x: width * 0.6, y: height * 0.8, position: 'ПАП', color: 0x00ff00},
        // Нападающий
        {x: width * 0.75, y: height * 0.5, position: 'ЦН', color: 0xff9900}
    ];
}

function get532Positions(width, height) {
    return [
        // Защитники
        {x: width * 0.25, y: height * 0.15, position: 'ЛВБ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.35, position: 'ЛЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.5, position: 'ЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.65, position: 'ПЦЗ', color: 0x0000ff},
        {x: width * 0.25, y: height * 0.85, position: 'ПВБ', color: 0x0000ff},
        // Полузащитники
        {x: width * 0.5, y: height * 0.3, position: 'ЛП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.5, position: 'ЦП', color: 0x00ff00},
        {x: width * 0.5, y: height * 0.7, position: 'ПП', color: 0x00ff00},
        // Нападающие
        {x: width * 0.75, y: height * 0.35, position: 'ЛН', color: 0xff9900},
        {x: width * 0.75, y: height * 0.65, position: 'ПН', color: 0xff9900}
    ];
}

// Функция для отрисовки разметки футбольного поля
function drawPitchMarkings(app) {
    // Основной прямоугольник поля
    const pitchOutline = new PIXI.Graphics();
    pitchOutline.lineStyle(2, 0xffffff, 1);
    pitchOutline.drawRect(10, 10, app.screen.width - 20, app.screen.height - 20);
    pitchOutline.name = 'pitch-outline';
    app.stage.addChild(pitchOutline);
    
    // Средняя линия
    const middleLine = new PIXI.Graphics();
    middleLine.lineStyle(2, 0xffffff, 1);
    middleLine.moveTo(app.screen.width / 2, 10);
    middleLine.lineTo(app.screen.width / 2, app.screen.height - 10);
    middleLine.name = 'middle-line';
    app.stage.addChild(middleLine);
    
    // Центральный круг
    const centerCircle = new PIXI.Graphics();
    centerCircle.lineStyle(2, 0xffffff, 1);
    centerCircle.drawCircle(app.screen.width / 2, app.screen.height / 2, 50);
    centerCircle.name = 'center-circle';
    app.stage.addChild(centerCircle);
    
    // Центральная точка
    const centerPoint = new PIXI.Graphics();
    centerPoint.beginFill(0xffffff);
    centerPoint.drawCircle(app.screen.width / 2, app.screen.height / 2, 3);
    centerPoint.name = 'center-point';
    app.stage.addChild(centerPoint);
    
    // Штрафная площадь (левая)
    const leftPenaltyArea = new PIXI.Graphics();
    leftPenaltyArea.lineStyle(2, 0xffffff, 1);
    const penaltyAreaWidth = 120;
    const penaltyAreaHeight = 240;
    leftPenaltyArea.drawRect(10, (app.screen.height - penaltyAreaHeight) / 2, penaltyAreaWidth, penaltyAreaHeight);
    leftPenaltyArea.name = 'left-penalty-area';
    app.stage.addChild(leftPenaltyArea);
    
    // Штрафная площадь (правая)
    const rightPenaltyArea = new PIXI.Graphics();
    rightPenaltyArea.lineStyle(2, 0xffffff, 1);
    rightPenaltyArea.drawRect(app.screen.width - 10 - penaltyAreaWidth, (app.screen.height - penaltyAreaHeight) / 2, penaltyAreaWidth, penaltyAreaHeight);
    rightPenaltyArea.name = 'right-penalty-area';
    app.stage.addChild(rightPenaltyArea);
    
    // Вратарская площадь (левая)
    const leftGoalArea = new PIXI.Graphics();
    leftGoalArea.lineStyle(2, 0xffffff, 1);
    const goalAreaWidth = 50;
    const goalAreaHeight = 120;
    leftGoalArea.drawRect(10, (app.screen.height - goalAreaHeight) / 2, goalAreaWidth, goalAreaHeight);
    leftGoalArea.name = 'left-goal-area';
    app.stage.addChild(leftGoalArea);
    
    // Вратарская площадь (правая)
    const rightGoalArea = new PIXI.Graphics();
    rightGoalArea.lineStyle(2, 0xffffff, 1);
    rightGoalArea.drawRect(app.screen.width - 10 - goalAreaWidth, (app.screen.height - goalAreaHeight) / 2, goalAreaWidth, goalAreaHeight);
    rightGoalArea.name = 'right-goal-area';
    app.stage.addChild(rightGoalArea);
    
    // Точка пенальти (левая)
    const leftPenaltyPoint = new PIXI.Graphics();
    leftPenaltyPoint.beginFill(0xffffff);
    leftPenaltyPoint.drawCircle(10 + penaltyAreaWidth + 30, app.screen.height / 2, 3);
    leftPenaltyPoint.name = 'left-penalty-point';
    app.stage.addChild(leftPenaltyPoint);
    
    // Точка пенальти (правая)
    const rightPenaltyPoint = new PIXI.Graphics();
    rightPenaltyPoint.beginFill(0xffffff);
    rightPenaltyPoint.drawCircle(app.screen.width - 10 - penaltyAreaWidth - 30, app.screen.height / 2, 3);
    rightPenaltyPoint.name = 'right-penalty-point';
    app.stage.addChild(rightPenaltyPoint);
}

// Функция для добавления мяча на поле
function addBall(app) {
    const ball = new PIXI.Graphics();
    ball.beginFill(0xffffff);
    ball.drawCircle(0, 0, 5);
    ball.endFill();
    
    // Добавляем черные пятна на мяч для реализма
    ball.lineStyle(1, 0x000000);
    ball.arc(0, 0, 3, 0, Math.PI * 0.5);
    ball.arc(0, 0, 3, Math.PI, Math.PI * 1.5);
    
    // Устанавливаем позицию мяча в центре поля
    ball.x = app.screen.width / 2;
    ball.y = app.screen.height / 2;
    
    ball.name = 'ball';
    app.stage.addChild(ball);
    
    return ball;
}

// Функция для инициализации симуляции матча
function initMatchSimulation() {
    const matchScreen = document.getElementById('match-screen');
    if (!matchScreen) return;
    
    // Инициализация вкладок матча
    initTabs('control-tabs', 'tab-button', 'tab-content');
    
    // Инициализация поля для визуализации матча
    const pitchView = matchScreen.querySelector('.pitch-view');
    if (!pitchView) return;
    
    // Создаем экземпляр PIXI.Application для визуализации матча
    const app = new PIXI.Application({
        width: pitchView.clientWidth,
        height: pitchView.clientHeight,
        backgroundColor: 0x85b874,
        resolution: window.devicePixelRatio || 1,
        antialias: true
    });
    
    pitchView.appendChild(app.view);
    
    // Добавляем разметку поля
    drawPitchMarkings(app);
    
    // Добавляем мяч
    addBall(app);
    
    // Добавляем команды на поле
    setupTeams(app);
    
    // Инициализация элементов управления матчем
    initMatchControls(app);
}

// Функция для инициализации графиков анализа
function initAnalysisCharts() {
    if (!document.getElementById('analysis-screen')) return;
    
    // Инициализация вкладок анализа
    initTabs('analysis-tabs', 'tab-button', 'tab-content');
    
    // Загружаем данные матча и инициализируем графики
    const matchSelect = document.getElementById('match-select');
    if (matchSelect) {
        loadMatchData(matchSelect.value);
        
        // Обработчик изменения выбранного матча
        matchSelect.addEventListener('change', () => {
            loadMatchData(matchSelect.value);
        });
    }
}

// Функция для загрузки данных матча
function loadMatchData(matchId) {
    import('./data/matches.js')
        .then(module => {
            const matches = module.MATCHES;
            const matchData = matches.find(match => match.id === matchId);
            
            if (matchData) {
                updateMatchSummary(matchData);
                renderPossessionChart(matchData);
                renderShotsTimeline(matchData);
                renderPlayerRatings(matchData);
                renderTacticalAnalysis(matchData);
                initHeatmap(matchData);
                initPassMap(matchData);
                initShotMap(matchData);
            } else {
                showNotification('Ошибка: данные матча не найдены', 'warning');
            }
        })
        .catch(error => {
            console.error('Ошибка при загрузке данных матча:', error);
            showNotification('Ошибка при загрузке данных матча', 'danger');
        });
}

// Функция для обновления сводки матча
function updateMatchSummary(matchData) {
    // Обновляем заголовок
    const matchInfo = document.querySelector('.match-info h3');
    if (matchInfo) {
        matchInfo.textContent = `${matchData.homeTeam} ${matchData.result.homeGoals}:${matchData.result.awayGoals} ${matchData.awayTeam}`;
    }
    
    // Обновляем дату
    const matchDate = document.querySelector('.match-info p');
    if (matchDate) {
        matchDate.textContent = `Товарищеский матч • ${matchData.date}`;
    }
    
    // Обновляем голы
    const goalsContainer = document.querySelector('.match-goals');
    if (goalsContainer) {
        let goalsHTML = '<h4>Забитые голы</h4>';
        
        // Голы домашней команды
        matchData.homeScorers.forEach(scorer => {
            goalsHTML += `
                <div class="goal">
                    <span class="time">${scorer.time}'</span>
                    <span class="player">${scorer.player}</span>
                    <span class="assist">${scorer.assist ? `(А. ${scorer.assist})` : ''}</span>
                </div>
            `;
        });
        
        // Голы гостевой команды (если наша команда - гости)
        if (matchData.awayTeam === CONFIG.game.teamName) {
            matchData.awayScorers.forEach(scorer => {
                goalsHTML += `
                    <div class="goal">
                        <span class="time">${scorer.time}'</span>
                        <span class="player">${scorer.player}</span>
                        <span class="assist">${scorer.assist ? `(А. ${scorer.assist})` : ''}</span>
                    </div>
                `;
            });
        }
        
        goalsContainer.innerHTML = goalsHTML;
    }
    
    // Обновляем ключевые события
    const eventsContainer = document.querySelector('.match-key-events');
    if (eventsContainer) {
        let eventsHTML = '<h4>Ключевые события</h4><ul>';
        
        matchData.keyEvents.forEach(event => {
            let eventText = '';
            
            switch(event.type) {
                case 'yellowCard':
                    eventText = `Желтая карточка: ${event.player}`;
                    break;
                case 'redCard':
                    eventText = `Красная карточка: ${event.player}`;
                    break;
                case 'substitution':
                    eventText = `Замена: ${event.playerOut} → ${event.playerIn}`;
                    break;
                case 'tacticalChange':
                    eventText = `Тактическое изменение: ${event.change}`;
                    break;
                default:
                    eventText = event.description || 'Событие';
            }
            
            eventsHTML += `<li><span class="time">${event.time}'</span> ${eventText}</li>`;
        });
        
        eventsHTML += '</ul>';
        eventsContainer.innerHTML = eventsHTML;
    }
    
    // Обновляем статистику
    updateMatchStats(matchData);
}

// Функция для обновления статистики матча
function updateMatchStats(matchData) {
    const stats = matchData.stats;
    
    // Обновляем основные статистические данные
    const statsRows = document.querySelectorAll('.stats-comparison .stat-row');
    
    if (statsRows.length > 0) {
        // Атакующие действия
        statsRows[0].querySelector('.team1-value').textContent = stats.shots.home;
        statsRows[0].querySelector('.team2-value').textContent = stats.shots.away;
        
        statsRows[1].querySelector('.team1-value').textContent = stats.shotsOnTarget.home;
        statsRows[1].querySelector('.team2-value').textContent = stats.shotsOnTarget.away;
        
        statsRows[2].querySelector('.team1-value').textContent = stats.corners.home;
        statsRows[2].querySelector('.team2-value').textContent = stats.corners.away;
        
        statsRows[3].querySelector('.team1-value').textContent = stats.offsides.home;
        statsRows[3].querySelector('.team2-value').textContent = stats.offsides.away;
        
        // Владение и передачи
        statsRows[4].querySelector('.team1-value').textContent = stats.possession.home + '%';
        statsRows[4].querySelector('.team2-value').textContent = stats.possession.away + '%';
        
        statsRows[5].querySelector('.team1-value').textContent = stats.passes.home;
        statsRows[5].querySelector('.team2-value').textContent = stats.passes.away;
        
        statsRows[6].querySelector('.team1-value').textContent = stats.passAccuracy.home + '%';
        statsRows[6].querySelector('.team2-value').textContent = stats.passAccuracy.away + '%';
        
        // Оборонительные действия
        statsRows[8].querySelector('.team1-value').textContent = stats.tackles.home;
        statsRows[8].querySelector('.team2-value').textContent = stats.tackles.away;
        
        statsRows[9].querySelector('.team1-value').textContent = stats.interceptions.home;
        statsRows[9].querySelector('.team2-value').textContent = stats.interceptions.away;
        
        statsRows[10].querySelector('.team1-value').textContent = stats.duelWon.home;
        statsRows[10].querySelector('.team2-value').textContent = stats.duelWon.away;
        
        statsRows[11].querySelector('.team1-value').textContent = stats.yellowCards.home;
        statsRows[11].querySelector('.team2-value').textContent = stats.yellowCards.away;
    }
}

// Функция для рендеринга графика владения мячом
function renderPossessionChart(matchData) {
    const possessionCanvas = document.getElementById('possession-chart');
    if (!possessionCanvas) return;
    
    // Создаем новый график, если уже существует - уничтожаем
    if (window.possessionChart) {
        window.possessionChart.destroy();
    }
    
    // Данные из матча
    const possessionData = matchData.timeline.possession;
    
    window.possessionChart = new Chart(possessionCanvas, {
        type: 'line',
        data: {
            labels: possessionData.map(item => item.time),
            datasets: [
                {
                    label: matchData.homeTeam,
                    data: possessionData.map(item => item.home),
                    borderColor: '#3a7e4f',
                    backgroundColor: 'rgba(58, 126, 79, 0.1)',
                    fill: true,
                    tension: 0.3
                },
                {
                    label: matchData.awayTeam,
                    data: possessionData.map(item => item.away),
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    fill: true,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Владение мячом (%)'
                    }
                }
            },
            plugins: {
                tooltip: {
                    mode: 'index',
                    intersect: false
                },
                legend: {
                    position: 'top'
                }
            }
        }
    });
}

// Функция для рендеринга графика ударов
function renderShotsTimeline(matchData) {
    const shotsCanvas = document.getElementById('shots-timeline-chart');
    if (!shotsCanvas) return;
    
    // Создаем новый график, если уже существует - уничтожаем
    if (window.shotsChart) {
        window.shotsChart.destroy();
    }
    
    // Данные из матча
    const shotsData = matchData.timeline.shots;
    
    window.shotsChart = new Chart(shotsCanvas, {
        type: 'bar',
        data: {
            labels: shotsData.map(item => item.time),
            datasets: [
                {
                    label: matchData.homeTeam,
                    data: shotsData.map(item => item.home),
                    backgroundColor: 'rgba(58, 126, 79, 0.7)'
                },
                {
                    label: matchData.awayTeam,
                    data: shotsData.map(item => item.away),
                    backgroundColor: 'rgba(231, 76, 60, 0.7)'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Количество ударов'
                    }
                }
            },
            plugins: {
                tooltip: {
                    mode: 'index',
                    intersect: false
                },
                legend: {
                    position: 'top'
                }
            }
        }
    });
}

// Функция для рендеринга оценок игроков
function renderPlayerRatings(matchData) {
    const ratingsTable = document.querySelector('.ratings-table tbody');
    if (!ratingsTable) return;
    
    // Очищаем таблицу
    ratingsTable.innerHTML = '';
    
    // Заполняем данными игроков
    matchData.playerRatings.forEach(player => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${player.id}</td>
            <td class="player-name">${player.name}</td>
            <td>${player.position}</td>
            <td class="rating">${player.rating.toFixed(1)}</td>
            <td>${player.minutes}</td>
            <td>${player.goals}</td>
            <td>${player.assists}</td>
            <td>${player.shots}</td>
            <td>${player.passAccuracy}%</td>
            <td>${player.duelsWon}/${player.duelsTotal}</td>
            <td>${player.tackles}</td>
        `;
        
        ratingsTable.appendChild(row);
    });
}

// Функция для рендеринга тактического анализа
function renderTacticalAnalysis(matchData) {
    // Обновляем эффективность формаций
    updateFormationEfficiency(matchData);
    
    // Обновляем таблицу тактических изменений
    updateTacticalChanges(matchData);
}

// Функция для обновления эффективности формаций
function updateFormationEfficiency(matchData) {
    const formationItems = document.querySelectorAll('.formation-item');
    
    if (!formationItems.length || !matchData.formationEfficiency) return;
    
    for (let i = 0; i < Math.min(formationItems.length, matchData.formationEfficiency.length); i++) {
        const formationData = matchData.formationEfficiency[i];
        const formationItem = formationItems[i];
        
        // Обновляем название формации и период
        const formationName = formationItem.querySelector('.formation-name');
        if (formationName) {
            formationName.textContent = `${formationData.formation} (${formationData.period})`;
        }
        
        // Обновляем статистику
        const statItems = formationItem.querySelectorAll('.stat-item');
        if (statItems.length >= 4) {
            // Владение
            statItems[0].querySelector('.stat-value').textContent = formationData.stats.possession + '%';
            
            // Удары
            statItems[1].querySelector('.stat-value').textContent = formationData.stats.shots;
            
            // Голы
            statItems[2].querySelector('.stat-value').textContent = formationData.stats.goals;
            
            // xG
            statItems[3].querySelector('.stat-value').textContent = formationData.stats.xG.toFixed(1);
        }
    }
}

// Функция для обновления таблицы тактических изменений
function updateTacticalChanges(matchData) {
    const changesTable = document.querySelector('.changes-table tbody');
    
    if (!changesTable || !matchData.tacticalChanges) return;
    
    // Очищаем таблицу
    changesTable.innerHTML = '';
    
    // Заполняем данными
    matchData.tacticalChanges.forEach(change => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${change.time}'</td>
            <td>${change.change}</td>
            <td>${change.matchState}</td>
            <td>${change.effect}</td>
        `;
        
        changesTable.appendChild(row);
    });
}

// Функция для инициализации тепловой карты
function initHeatmap(matchData) {
    const heatmapContainer = document.querySelector('.pitch-heatmap');
    if (!heatmapContainer) return;
    
    // Очищаем контейнер
    heatmapContainer.innerHTML = '';
    
    // Создаем PIXI приложение для тепловой карты
    const app = new PIXI.Application({
        width: heatmapContainer.clientWidth,
        height: heatmapContainer.clientHeight,
        backgroundColor: 0x85b874,
        resolution: window.devicePixelRatio || 1,
        antialias: true
    });
    
    heatmapContainer.appendChild(app.view);
    
    // Добавляем разметку поля
    drawPitchMarkings(app);
    
    // Рисуем тепловую карту
    drawHeatmap(app, matchData);
    
    // Обработчики для селектора игрока и периода
    const playerSelect = document.getElementById('player-heatmap-select');
    const periodButtons = document.querySelectorAll('.heatmap-controls .period-button');
    
    if (playerSelect) {
        playerSelect.addEventListener('change', () => {
            drawHeatmap(app, matchData, playerSelect.value);
        });
    }
    
    if (periodButtons.length) {
        periodButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Снимаем активный класс со всех кнопок
                periodButtons.forEach(btn => btn.classList.remove('active'));
                // Добавляем активный класс на нажатую кнопку
                button.classList.add('active');
                
                // Перерисовываем тепловую карту
                drawHeatmap(app, matchData, playerSelect ? playerSelect.value : 'team', button.getAttribute('data-period'));
            });
        });
    }
}

// Функция для отрисовки тепловой карты
function drawHeatmap(app, matchData, playerFilter = 'team', period = 'full') {
    // Очищаем предыдущую тепловую карту
    const existingHeatmap = app.stage.getChildByName('heatmap');
    if (existingHeatmap) {
        app.stage.removeChild(existingHeatmap);
    }
    
    // Создаем графический объект для тепловой карты
    const heatmap = new PIXI.Graphics();
    heatmap.name = 'heatmap';
    
    // Имитация данных активности для разных зон поля
    // В реальном приложении здесь должны использоваться данные из матча
    const zones = [
        {x: 0.2, y: 0.2, value: 0.7},
        {x: 0.2, y: 0.5, value: 0.9},
        {x: 0.2, y: 0.8, value: 0.6},
        {x: 0.5, y: 0.2, value: 0.8},
        {x: 0.5, y: 0.5, value: 1.0},
        {x: 0.5, y: 0.8, value: 0.7},
        {x: 0.8, y: 0.2, value: 0.5},
        {x: 0.8, y: 0.5, value: 0.6},
        {x: 0.8, y: 0.8, value: 0.4}
    ];
    
    // Отрисовка зон активности
    zones.forEach(zone => {
        // Вычисляем цвет в зависимости от значения
        const color = getHeatColor(zone.value);
        
        // Рисуем круг с полупрозрачностью
        heatmap.beginFill(color, 0.7);
        heatmap.drawCircle(
            zone.x * app.screen.width,
            zone.y * app.screen.height,
            70 * zone.value // Размер круга зависит от активности
        );
        heatmap.endFill();
    });
    
    // Добавляем тепловую карту на сцену
    app.stage.addChild(heatmap);
    
    // Обновляем анализ тепловой карты
    updateHeatmapAnalysis(playerFilter, period);
}

// Функция для определения цвета в зависимости от интенсивности активности
function getHeatColor(value) {
    // Интерполяция от зеленого (мало активности) до красного (высокая активность)
    const r = Math.round(255 * value);
    const g = Math.round(255 * (1 - value));
    const b = 0;
    
    return (r << 16) | (g << 8) | b;
}

// Функция для обновления анализа тепловой карты
function updateHeatmapAnalysis(playerFilter, period) {
    const analysisContainer = document.querySelector('.heatmap-analysis');
    if (!analysisContainer) return;
    
    let title = 'Анализ активности';
    let description = '';
    let strengths = '';
    let weaknesses = '';
    let recommendation = '';
    
    // Формируем разный текст в зависимости от фильтров
    switch(playerFilter) {
        case 'team':
            title = 'Анализ активности команды';
            description = 'Команда показала высокую активность в центральной зоне поля с акцентом на правый фланг. Это согласуется с тактической установкой на использование быстрых фланговых атак.';
            strengths = 'Правый фланг и центральная зона';
            weaknesses = 'Левый фланг в последней трети поля';
            recommendation = 'Увеличить активность на левом фланге для более сбалансированной атаки';
            break;
        case 'defense':
            title = 'Анализ активности линии защиты';
            description = 'Защитники команды показали хорошее позиционирование, но часто смещались к правому флангу, оставляя свободные зоны на левом фланге.';
            strengths = 'Компактность и взаимодействие в центре';
            weaknesses = 'Прикрытие на левом фланге';
            recommendation = 'Работать над баланс оборонительных действий и прикрытием всех зон';
            break;
        case 'midfield':
            title = 'Анализ активности полузащиты';
            description = 'Полузащитники продемонстрировали высокую активность в центральной зоне с хорошим контролем мяча. Однако, была ограниченная активность в атакующей трети.';
            strengths = 'Контроль центральной зоны';
            weaknesses = 'Вертикальные проникающие передачи';
            recommendation = 'Увеличить подключения в атаку и выходы на ударные позиции';
            break;
        case 'attack':
            title = 'Анализ активности нападения';
            description = 'Атакующие игроки были активны по всей ширине поля, но чаще действовали в зоне правого фланга. Отмечается ограниченная активность в центральных зонах перед штрафной.';
            strengths = 'Фланговые атаки, особенно по правому флангу';
            weaknesses = 'Позиционные атаки через центр';
            recommendation = 'Работать над вариативностью атак, особенно через центральную зону';
            break;
    }
    
    // Корректируем описание в зависимости от периода
    if (period !== 'full') {
        const periodText = period === 'first' ? 'первом тайме' : 'втором тайме';
        description = `В ${periodText} ` + description.toLowerCase();
    }
    
    // Обновляем контент
    analysisContainer.innerHTML = `
        <h4>${title}</h4>
        <p>${description}</p>
        <ul>
            <li><strong>Сильная зона:</strong> ${strengths}</li>
            <li><strong>Слабая зона:</strong> ${weaknesses}</li>
            <li><strong>Рекомендация:</strong> ${recommendation}</li>
        </ul>
    `;
}

// Функция для инициализации карты передач
function initPassMap(matchData) {
    const passMapContainer = document.querySelector('.pitch-pass-map');
    if (!passMapContainer) return;
    
    // Очищаем контейнер
    passMapContainer.innerHTML = '';
    
    // Создаем PIXI приложение для карты передач
    const app = new PIXI.Application({
        width: passMapContainer.clientWidth,
        height: passMapContainer.clientHeight,
        backgroundColor: 0x85b874,
        resolution: window.devicePixelRatio || 1,
        antialias: true
    });
    
    passMapContainer.appendChild(app.view);
    
    // Добавляем разметку поля
    drawPitchMarkings(app);
    
    // Рисуем карту передач
    drawPassMap(app, matchData);
    
    // Обработчики для селекторов
    const typeSelect = document.getElementById('pass-map-type');
    const playerSelect = document.getElementById('pass-map-player');
    
    if (typeSelect) {
        typeSelect.addEventListener('change', () => {
            drawPassMap(app, matchData, typeSelect.value, playerSelect ? playerSelect.value : 'team');
        });
    }
    
    if (playerSelect) {
        playerSelect.addEventListener('change', () => {
            drawPassMap(app, matchData, typeSelect ? typeSelect.value : 'all', playerSelect.value);
        });
    }
    
    // Обновляем анализ передач
    updatePassMapAnalysis(matchData);
}

// Функция для отрисовки карты передач
function drawPassMap(app, matchData, passType = 'all', playerFilter = 'team') {
    // Очищаем предыдущую карту передач
    const existingPassMap = app.stage.getChildByName('pass-map');
    if (existingPassMap) {
        app.stage.removeChild(existingPassMap);
    }
    
    // Создаем графический объект для карты передач
    const passMap = new PIXI.Graphics();
    passMap.name = 'pass-map';
    
    // Имитация данных о передачах
    // В реальном приложении здесь должны использоваться данные из матча
    const passes = [
        {from: {x: 0.2, y: 0.2}, to: {x: 0.4, y: 0.3}, success: true, player: "Ерлан Сериков"},
        {from: {x: 0.4, y: 0.3}, to: {x: 0.6, y: 0.4}, success: true, player: "Дамир Ахметов"},
        {from: {x: 0.6, y: 0.4}, to: {x: 0.8, y: 0.5}, success: true, player: "Казбек Абдуллаев"},
        {from: {x: 0.3, y: 0.7}, to: {x: 0.5, y: 0.6}, success: true, player: "Марат Турсунов"},
        {from: {x: 0.5, y: 0.6}, to: {x: 0.7, y: 0.7}, success: false, player: "Тимур Нуржанов"},
        {from: {x: 0.7, y: 0.3}, to: {x: 0.9, y: 0.2}, success: true, player: "Казбек Абдуллаев"}
    ];
    
    // Фильтруем передачи в зависимости от типа
    let filteredPasses = passes;
    
    switch(passType) {
        case 'successful':
            filteredPasses = passes.filter(pass => pass.success);
            break;
        case 'unsuccessful':
            filteredPasses = passes.filter(pass => !pass.success);
            break;
        case 'forward':
            filteredPasses = passes.filter(pass => pass.to.x > pass.from.x);
            break;
        case 'final-third':
            filteredPasses = passes.filter(pass => pass.to.x > 0.7);
            break;
    }
    
    // Если выбран конкретный игрок, фильтруем по нему
    if (playerFilter !== 'team') {
        filteredPasses = filteredPasses.filter(pass => pass.player === playerFilter);
    }
    
    // Отрисовка передач
    filteredPasses.forEach(pass => {
        // Определяем цвет линии в зависимости от успешности передачи
        const color = pass.success ? 0x00ff00 : 0xff0000;
        
        // Рисуем линию передачи
        passMap.lineStyle(2, color, 0.7);
        passMap.moveTo(
            pass.from.x * app.screen.width,
            pass.from.y * app.screen.height
        );
        passMap.lineTo(
            pass.to.x * app.screen.width,
            pass.to.y * app.screen.height
        );
        
        // Рисуем маркер начальной точки
        passMap.beginFill(0xffffff);
        passMap.drawCircle(
            pass.from.x * app.screen.width,
            pass.from.y * app.screen.height,
            4
        );
        passMap.endFill();
        
        // Рисуем маркер конечной точки
        passMap.beginFill(pass.success ? 0x00ff00 : 0xff0000);
        passMap.drawCircle(
            pass.to.x * app.screen.width,
            pass.to.y * app.screen.height,
            4
        );
        passMap.endFill();
    });
    
    // Добавляем карту передач на сцену
    app.stage.addChild(passMap);
}

// Функция для обновления анализа передач
function updatePassMapAnalysis(matchData) {
    const stats = matchData.stats;
    
    // Обновляем статистику передач
    const passStatItems = document.querySelectorAll('.pass-stats .pass-stat-item');
    
    if (passStatItems.length >= 4) {
        // Всего передач
        passStatItems[0].querySelector('.stat-value').textContent = stats.passes.home;
        
        // Точность
        passStatItems[1].querySelector('.stat-value').textContent = stats.passAccuracy.home + '%';
        
        // В финальную треть (здесь можно использовать данные из матча, если они есть)
        const finalThirdPasses = Math.round(stats.passes.home * 0.11); // Примерно 11% от всех передач
        passStatItems[2].querySelector('.stat-value').textContent = finalThirdPasses;
        
        // Ключевые передачи
        const keyPasses = Math.round(stats.passes.home * 0.03); // Примерно 3% от всех передач
        passStatItems[3].querySelector('.stat-value').textContent = keyPasses;
    }
    
    // Обновляем связки игроков (это данные заглушки, в реальном приложении должны быть данные из матча)
    const connectionItems = document.querySelectorAll('.pass-connections .connection-item');
    
    if (connectionItems.length >= 3) {
        connectionItems[0].innerHTML = '<span class="players">Ахметов → Абдуллаев:</span><span class="count">24 передачи</span>';
        connectionItems[1].innerHTML = '<span class="players">Сериков → Нуржанов:</span><span class="count">19 передач</span>';
        connectionItems[2].innerHTML = '<span class="players">Нурланов → Касымов:</span><span class="count">17 передач</span>';
    }
}

// Функция для инициализации карты ударов
function initShotMap(matchData) {
    const shotMapContainer = document.querySelector('.pitch-shot-map');
    if (!shotMapContainer) return;
    
    // Очищаем контейнер
    shotMapContainer.innerHTML = '';
    
    // Создаем PIXI приложение для карты ударов
    const app = new PIXI.Application({
        width: shotMapContainer.clientWidth,
        height: shotMapContainer.clientHeight,
        backgroundColor: 0x85b874,
        resolution: window.devicePixelRatio || 1,
        antialias: true
    });
    
    shotMapContainer.appendChild(app.view);
    
    // Добавляем разметку поля
    drawPitchMarkings(app);
    
    // Рисуем карту ударов
    drawShotMap(app, matchData);
    
    // Обработчики для селекторов
    const typeSelect = document.getElementById('shot-map-type');
    const playerSelect = document.getElementById('shot-map-player');
    
    if (typeSelect) {
        typeSelect.addEventListener('change', () => {
            drawShotMap(app, matchData, typeSelect.value, playerSelect ? playerSelect.value : 'team');
        });
    }
    
    if (playerSelect) {
        playerSelect.addEventListener('change', () => {
            drawShotMap(app, matchData, typeSelect ? typeSelect.value : 'all', playerSelect.value);
        });
    }
    
    // Обновляем анализ ударов
    updateShotMapAnalysis(matchData);
}

// Функция для отрисовки карты ударов
function drawShotMap(app, matchData, shotType = 'all', playerFilter = 'team') {
    // Очищаем предыдущую карту ударов
    const existingShotMap = app.stage.getChildByName('shot-map');
    if (existingShotMap) {
        app.stage.removeChild(existingShotMap);
    }
    
    // Создаем графический объект для карты ударов
    const shotMap = new PIXI.Graphics();
    shotMap.name = 'shot-map';
    
    // Имитация данных об ударах
    // В реальном приложении здесь должны использоваться данные из матча
    const shots = [
        {x: 0.85, y: 0.3, result: 'goal', player: "Казбек Абдуллаев", xG: 0.3},
        {x: 0.82, y: 0.5, result: 'saved', player: "Дамир Ахметов", xG: 0.4},
        {x: 0.78, y: 0.4, result: 'missed', player: "Тимур Нуржанов", xG: 0.1},
        {x: 0.88, y: 0.6, result: 'blocked', player: "Казбек Абдуллаев", xG: 0.2},
        {x: 0.92, y: 0.5, result: 'goal', player: "Тимур Нуржанов", xG: 0.7},
        {x: 0.75, y: 0.2, result: 'post', player: "Аскар Жумабаев", xG: 0.3}
    ];
    
    // Фильтруем удары в зависимости от типа
    let filteredShots = shots;
    
    switch(shotType) {
        case 'on-target':
            filteredShots = shots.filter(shot => ['goal', 'saved'].includes(shot.result));
            break;
        case 'goals':
            filteredShots = shots.filter(shot => shot.result === 'goal');
            break;
        case 'blocked':
            filteredShots = shots.filter(shot => shot.result === 'blocked');
            break;
    }
    
    // Если выбран конкретный игрок, фильтруем по нему
    if (playerFilter !== 'team') {
        filteredShots = filteredShots.filter(shot => shot.player === playerFilter);
    }
    
    // Отрисовка ударов
    filteredShots.forEach(shot => {
        // Определяем цвет и размер маркера в зависимости от результата удара
        let color, size;
        
        switch(shot.result) {
            case 'goal':
                color = 0x00ff00; // Зеленый для голов
                size = 8;
                break;
            case 'saved':
                color = 0xffff00; // Желтый для ударов в створ
                size = 6;
                break;
            case 'missed':
                color = 0xff0000; // Красный для промахов
                size = 6;
                break;
            case 'blocked':
                color = 0xffa500; // Оранжевый для блокированных ударов
                size = 5;
                break;
            case 'post':
                color = 0x0000ff; // Синий для ударов в штангу/перекладину
                size = 7;
                break;
            default:
                color = 0xffffff; // Белый по умолчанию
                size = 5;
        }
        
        // Рисуем маркер удара
        shotMap.beginFill(color);
        shotMap.drawCircle(
            shot.x * app.screen.width,
            shot.y * app.screen.height,
            size
        );
        shotMap.endFill();
        
        // Для голов добавляем дополнительную окантовку
        if (shot.result === 'goal') {
            shotMap.lineStyle(2, 0xffffff);
            shotMap.drawCircle(
                shot.x * app.screen.width,
                shot.y * app.screen.height,
                size + 2
            );
        }
    });
    
    // Добавляем карту ударов на сцену
    app.stage.addChild(shotMap);
}

// Функция для обновления анализа ударов
function updateShotMapAnalysis(matchData) {
    const stats = matchData.stats;
    
    // Обновляем статистику ударов
    const shotStatItems = document.querySelectorAll('.shot-stats .shot-stat-item');
    
    if (shotStatItems.length >= 4) {
        // Всего ударов
        shotStatItems[0].querySelector('.stat-value').textContent = stats.shots.home;
        
        // В створ
        shotStatItems[1].querySelector('.stat-value').textContent = stats.shotsOnTarget.home;
        
        // Голы
        const goals = matchData.homeScorers.length;
        shotStatItems[2].querySelector('.stat-value').textContent = goals;
        
        // Конверсия
        const conversion = ((goals / stats.shots.home) * 100).toFixed(1);
        shotStatItems[3].querySelector('.stat-value').textContent = conversion + '%';
    }
    
    // Обновляем анализ xG
    const xgItems = document.querySelectorAll('.xg-analysis .xg-item');
    
    if (xgItems.length >= 4) {
        // Используем оценочные данные, если нет реальных
        xgItems[0].querySelector('.xg-value').textContent = '2.3';
        xgItems[1].querySelector('.xg-value').textContent = matchData.result.homeGoals;
        xgItems[2].querySelector('.xg-value').textContent = '0.8';
        xgItems[3].querySelector('.xg-value').textContent = matchData.result.awayGoals;
    }
}

// Функция для экспорта отчета матча
function exportMatchReport() {
    // Получаем ID текущего матча
    const matchSelect = document.getElementById('match-select');
    const matchId = matchSelect ? matchSelect.value : 'match1';

    // Получаем данные матча
    import('./data/matches.js')
        .then(module => {
            const matches = module.MATCHES;
            const matchData = matches.find(match => match.id === matchId);

            if (matchData) {
                // Создаем содержимое отчета
                generateMatchReportDocx(matchData);
            } else {
                showNotification('Ошибка: матч не найден', 'warning');
            }
        })
        .catch(error => {
            console.error('Ошибка при загрузке данных матча:', error);
            showNotification('Ошибка при экспорте отчета', 'danger');
        });
}

// Функция для генерации отчета матча в формате docx
function generateMatchReportDocx(matchData) {
    // Здесь в реальном приложении должна быть логика генерации DOCX файла
    // Для этого можно использовать библиотеки docx или docx-templates
    
    // Пример использования библиотеки docx (в реальном приложении):
    // import { Document, Packer, Paragraph, TextRun } from 'docx';
    // const doc = new Document();
    // doc.addSection({ ... });
    // Packer.toBlob(doc).then(blob => { ... });
    
    // Сейчас мы просто сгенерируем текстовый отчет как пример
    const reportContent = `
        Отчет о матче: ${matchData.homeTeam} ${matchData.result.homeGoals}:${matchData.result.awayGoals} ${matchData.awayTeam}
        Дата: ${matchData.date}
        
        Голы:
        ${matchData.homeScorers.map(scorer => `${scorer.time}' ${scorer.player} ${scorer.assist ? `(Ассист: ${scorer.assist})` : ''}`).join('\n')}
        
        Статистика:
        Владение мячом: ${matchData.stats.possession.home}% - ${matchData.stats.possession.away}%
        Удары: ${matchData.stats.shots.home} - ${matchData.stats.shots.away}
        Удары в створ: ${matchData.stats.shotsOnTarget.home} - ${matchData.stats.shotsOnTarget.away}
        Угловые: ${matchData.stats.corners.home} - ${matchData.stats.corners.away}
        
        Тактика: ${matchData.stats.formation.home}
    `;
    
    // Создаем blob с отчетом
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    // Создаем ссылку для скачивания
    const a = document.createElement('a');
    a.href = url;
    a.download = `match-report-${matchData.id}.txt`;
    document.body.appendChild(a);
    a.click();
    
    // Чистим за собой
    setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }, 0);
    
    showNotification('Отчет успешно экспортирован (текстовый формат, в реальном приложении будет DOCX)', 'success');
}

// Функция для инициализации дополнительных обработчиков событий
function initEventListeners() {
    // Обработчик для кнопки экспорта отчета
    const exportReportButtons = document.querySelectorAll('.secondary-button');
    exportReportButtons.forEach(button => {
        if (button.textContent.includes('Экспорт отчета')) {
            button.addEventListener('click', exportMatchReport);
        }
    });
}

// Обновленная функция для отображения уведомлений (предотвращает рекурсию)
function showNotification(message, type = 'info') {
    // Проверяем, существует ли контейнер для уведомлений
    let notificationsContainer = document.getElementById('notifications');
    if (!notificationsContainer) {
        // Если контейнер не существует, создаем его
        notificationsContainer = document.createElement('div');
        notificationsContainer.id = 'notifications';
        notificationsContainer.className = 'notifications-container';
        document.body.appendChild(notificationsContainer);
    }
    
    // Создаем уведомление
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Добавляем уведомление в контейнер
    notificationsContainer.appendChild(notification);
    
    // Удаляем уведомление через некоторое время
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 500);
    }, 3000);
}

// Функция для инициализации вкладок
function initTabs(tabContainerClass, tabButtonClass, tabContentClass) {
    const tabButtons = document.querySelectorAll(`.${tabContainerClass} .${tabButtonClass}`);
    const tabContents = document.querySelectorAll(`.${tabContentClass}`);
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Убираем активный класс у всех вкладок и их содержимого
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Добавляем активный класс к нажатой вкладке
            button.classList.add('active');
            
            // Показываем соответствующее содержимое
            const tabId = button.getAttribute('data-tab');
            const activeContent = document.getElementById(`${tabId}-tab`);
            if (activeContent) {
                activeContent.classList.add('active');
            }
        });
    });
}

// Функция для загрузки данных команды
function loadTeamData() {
    import('./data/players.js')
        .then(module => {
            const players = module.PLAYERS;
            renderTeamSquad(players);
        })
        .catch(error => {
            console.error('Ошибка при загрузке данных игроков:', error);
            showNotification('Ошибка при загрузке данных команды', 'danger');
        });
}

// Функция для отображения состава команды
function renderTeamSquad(players) {
    const positionGroups = {
        'ВР': document.querySelector('.position-group:nth-child(1) .players-list'),
        'ЦЗ': document.querySelector('.position-group:nth-child(2) .players-list'),
        'ПЗ': document.querySelector('.position-group:nth-child(2) .players-list'),
        'ЦП': document.querySelector('.position-group:nth-child(3) .players-list'),
        'АП': document.querySelector('.position-group:nth-child(3) .players-list'),
        'ПФ': document.querySelector('.position-group:nth-child(3) .players-list'),
        'ЦН': document.querySelector('.position-group:nth-child(4) .players-list')
    };
    
    // Очищаем списки
    Object.values(positionGroups).forEach(group => {
        if (group) group.innerHTML = '';
    });
    
    // Заполняем списки игроками
    players.forEach(player => {
        const listItem = document.createElement('li');
        listItem.classList.add('player-item');
        listItem.innerHTML = `${player.id}. ${player.name} <span class="player-rating">${calculateOverallRating(player)}</span>`;
        
        // Добавляем в соответствующую группу
        const group = positionGroups[player.position];
        if (group) {
            group.appendChild(listItem);
        }
        
        // Добавляем обработчик для показа деталей игрока
        listItem.addEventListener('click', () => {
            showPlayerDetails(player);
        });
    });
}

// Функция для расчета общего рейтинга игрока
function calculateOverallRating(player) {
    // Простой расчет среднего значения всех атрибутов
    let sum = 0;
    let count = 0;
    
    // Суммируем физические атрибуты
    Object.values(player.attributes.physical).forEach(value => {
        sum += value;
        count++;
    });
    
    // Суммируем технические атрибуты
    Object.values(player.attributes.technical).forEach(value => {
        sum += value;
        count++;
    });
    
    // Суммируем ментальные атрибуты
    Object.values(player.attributes.mental).forEach(value => {
        sum += value;
        count++;
    });
    
    // Рассчитываем среднее значение
    return Math.round(sum / count);
}

// Функция для показа деталей игрока
function showPlayerDetails(player) {
    const playerCard = document.querySelector('.player-card');
    if (!playerCard) return;
    
    // Обновляем заголовок карточки
    playerCard.querySelector('.player-number').textContent = player.id;
    playerCard.querySelector('.player-name').textContent = player.name;
    playerCard.querySelector('.player-position').textContent = getFullPositionName(player.position);
    
    // Обновляем атрибуты
    updatePlayerAttributes(player, 'physical');
    updatePlayerAttributes(player, 'technical');
    updatePlayerAttributes(player, 'mental');
    
    // Обновляем потенциал
    const starsContainer = playerCard.querySelector('.stars');
    if (starsContainer) {
        starsContainer.textContent = getStarsString(player.potential);
    }
}

// Функция для получения полного названия позиции
function getFullPositionName(position) {
    const positionMap = {
        'ВР': 'Вратарь',
        'ЦЗ': 'Центральный защитник',
        'ПЗ': 'Правый защитник',
        'ЛЗ': 'Левый защитник',
        'ЦП': 'Центральный полузащитник',
        'АП': 'Атакующий полузащитник',
        'ПП': 'Правый полузащитник',
        'ЛП': 'Левый полузащитник',
        'ПФ': 'Правый форвард',
        'ЛФ': 'Левый форвард',
        'ЦН': 'Центральный нападающий'
    };
    
    return positionMap[position] || position;
}

// Функция для обновления атрибутов игрока в карточке
function updatePlayerAttributes(player, category) {
    const attributeGroup = document.querySelector(`.attribute-group:has(h4:contains("${category === 'physical' ? 'Физические' : category === 'technical' ? 'Технические' : 'Ментальные'}"))`);
    
    if (!attributeGroup) return;
    
    // Получаем атрибуты для данной категории
    const attributes = player.attributes[category];
    
    // Получаем все строки атрибутов
    const attributeRows = attributeGroup.querySelectorAll('.attribute');
    
    // Обновляем значения для каждого атрибута
    let i = 0;
    for (const [name, value] of Object.entries(attributes)) {
        if (i < attributeRows.length) {
            const row = attributeRows[i];
            row.querySelector('span:first-child').textContent = formatAttributeName(name);
            row.querySelector('.progress-bar div').style.width = `${value}%`;
            row.querySelector('span:last-child').textContent = value;
            i++;
        }
    }
}

// Функция для форматирования названия атрибута
function formatAttributeName(name) {
    const nameMap = {
        // Физические
        'acceleration': 'Ускорение',
        'speed': 'Скорость',
        'stamina': 'Выносливость',
        'strength': 'Сила',
        'agility': 'Ловкость',
        'jumping': 'Прыжок',
        
        // Технические
        'handling': 'Игра руками',
        'reflexes': 'Рефлексы',
        'diving': 'Прыжки',
        'kicking': 'Удары',
        'oneonones': 'Один на один',
        'positioning': 'Позиционирование',
        'tackling': 'Отбор',
        'marking': 'Опека',
        'heading': 'Игра головой',
        'passing': 'Пас',
        'technique': 'Техника',
        'vision': 'Видение поля',
        'dribbling': 'Дриблинг',
        'finishing': 'Завершение',
        
        // Ментальные
        'concentration': 'Концентрация',
        'decisions': 'Принятие решений',
        'composure': 'Хладнокровие',
        'leadership': 'Лидерство',
        'communication': 'Коммуникация',
        'aggression': 'Агрессия',
        'teamwork': 'Командная работа',
        'bravery': 'Храбрость',
        'creativity': 'Креативность',
        'workRate': 'Работоспособность',
        'determination': 'Решительность'
    };
    
    return nameMap[name] || name;
}

// Функция для получения строки звезд для отображения потенциала
function getStarsString(potential) {
    const filledStar = '★';
    const emptyStar = '☆';
    
    return filledStar.repeat(potential) + emptyStar.repeat(5 - potential);
}

// Функция для расстановки команд на поле
function setupTeams(app) {
    // Расставляем игроков домашней команды (Искра U16)
    const homeFormation = '4-4-2';
    const homePositions = getClassic442Positions(app.screen.width, app.screen.height, true);
    
    // Добавляем игроков домашней команды
    homePositions.forEach((pos, index) => {
        // Первый игрок - вратарь, учитываем это при нумерации
        const playerNumber = index + 1;
        const position = index === 0 ? 'ВР' : pos.position || 'ЦП';
        const color = 0x3a7e4f; // Зеленый цвет для домашней команды
        
        addPlayer(app, pos.x, pos.y, playerNumber, position, color);
    });
    
    // Расставляем игроков гостевой команды (Динамо U16)
    const awayFormation = '4-2-3-1';
    const awayPositions = get4231Positions(app.screen.width, app.screen.height);
    
    // Добавляем игроков гостевой команды, располагая их зеркально
    awayPositions.forEach((pos, index) => {
        const playerNumber = index + 1;
        const position = index === 0 ? 'ВР' : pos.position || 'ЦП';
        const color = 0x3973ad; // Синий цвет для гостевой команды
        
        // Зеркально отражаем позиции для гостевой команды
        const xPos = app.screen.width - pos.x;
        addPlayer(app, xPos, pos.y, playerNumber, position, color);
    });
}

// Функция для инициализации элементов управления матчем
function initMatchControls(app) {
    // Кнопки управления временем
    const playPauseButton = document.querySelector('.time-button.play-pause');
    const speedButtons = document.querySelectorAll('.time-button.speed');
    
    // Переменные для отслеживания состояния симуляции
    let isPlaying = false;
    let currentSpeed = CONFIG.match.defaultSpeed;
    let matchTime = 0;
    let matchInterval = null;
    
    // Обработчик для кнопки паузы/воспроизведения
    if (playPauseButton) {
        playPauseButton.addEventListener('click', () => {
            isPlaying = !isPlaying;
            
            if (isPlaying) {
                // Запускаем симуляцию
                playPauseButton.textContent = '⏸';
                startMatchSimulation();
            } else {
                // Останавливаем симуляцию
                playPauseButton.textContent = '▶';
                stopMatchSimulation();
            }
        });
    }
    
    // Обработчики для кнопок скорости
    if (speedButtons.length) {
        speedButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Снимаем активный класс со всех кнопок скорости
                speedButtons.forEach(btn => btn.classList.remove('active'));
                // Добавляем активный класс нажатой кнопке
                button.classList.add('active');
                
                // Устанавливаем новую скорость
                currentSpeed = parseInt(button.getAttribute('data-speed'));
                
                // Если симуляция запущена, перезапускаем ее с новой скоростью
                if (isPlaying) {
                    stopMatchSimulation();
                    startMatchSimulation();
                }
            });
        });
    }
    
    // Функция для запуска симуляции матча
    function startMatchSimulation() {
        if (matchInterval) clearInterval(matchInterval);
        
        // Устанавливаем интервал обновления в зависимости от скорости
        const updateInterval = 1000 / currentSpeed;
        
        matchInterval = setInterval(() => {
            // Увеличиваем время матча
            matchTime += 1;
            
            // Обновляем отображение времени
            updateMatchTime(matchTime);
            
            // Обновляем позиции игроков и мяча
            updateMatchVisualization(app, matchTime);
            
            // Генерируем события матча
            generateMatchEvents(matchTime);
            
            // Проверяем, не закончился ли матч
            if (matchTime >= 90) {
                stopMatchSimulation();
                matchTime = 90;
                updateMatchTime(matchTime);
                showNotification('Матч завершен!', 'info');
            }
        }, updateInterval);
    }
    
    // Функция для остановки симуляции матча
    function stopMatchSimulation() {
        if (matchInterval) {
            clearInterval(matchInterval);
            matchInterval = null;
        }
    }
    
    // Функция для обновления отображения времени матча
    function updateMatchTime(time) {
        const timeDisplay = document.querySelector('.current-time');
        if (timeDisplay) {
            const minutes = Math.floor(time);
            const seconds = Math.floor((time - minutes) * 60);
            timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    // Функция для обновления визуализации матча
    function updateMatchVisualization(app, time) {
        // Получаем мяч
        const ball = app.stage.getChildByName('ball');
        if (ball) {
            // Имитируем движение мяча (для примера - по синусоиде)
            ball.x = app.screen.width * (0.3 + 0.4 * Math.sin(time * 0.1));
            ball.y = app.screen.height * (0.5 + 0.3 * Math.cos(time * 0.1));
        }
        
        // Обновляем позиции игроков в зависимости от положения мяча
        updatePlayerPositions(app, ball);
    }
    
    // Функция для обновления позиций игроков
    function updatePlayerPositions(app, ball) {
        if (!ball) return;
        
        // Получаем всех игроков
        const players = app.stage.children.filter(child => child.name && child.name.startsWith('player'));
        
        // Обновляем позиции (для примера - небольшое случайное движение по направлению к мячу)
        players.forEach(player => {
            // Вычисляем вектор направления к мячу
            const dx = ball.x - player.x;
            const dy = ball.y - player.y;
            const length = Math.sqrt(dx * dx + dy * dy);
            
            // Нормализуем вектор и умножаем на малое значение для плавного движения
            const normalizedX = dx / length * 0.5;
            const normalizedY = dy / length * 0.5;
            
            // Добавляем случайность в движение
            const randomX = (Math.random() - 0.5) * 2;
            const randomY = (Math.random() - 0.5) * 2;
            
            // Обновляем позицию
            player.x += normalizedX + randomX;
            player.y += normalizedY + randomY;
        });
    }
    
    // Функция для генерации событий матча
    function generateMatchEvents(time) {
        // Генерируем события с определенной вероятностью
        // Например, каждую минуту есть шанс 10% на событие
        if (Math.random() < 0.1) {
            const events = [
                'Удар по воротам!',
                'Опасная атака!',
                'Перехват в центре поля',
                'Длинная передача на фланг',
                'Прессинг соперника',
                'Контратака',
                'Навес в штрафную'
            ];
            
            // Выбираем случайное событие
            const event = events[Math.floor(Math.random() * events.length)];
            
            // Логируем событие
            logMatchEvent(Math.floor(time), event);
        }
        
        // С очень малой вероятностью генерируем гол
        if (Math.random() < 0.01) {
            // Определяем, кто забил гол
            const team = Math.random() < 0.6 ? 'home' : 'away'; // 60% шанс гола для домашней команды
            
            // Выбираем случайного игрока
            const scorerNumber = Math.floor(Math.random() * 10) + 1; // номера игроков от 1 до 11
            
            // Обновляем счет
            updateScore(team);
            
            // Логируем гол
            const teamName = team === 'home' ? 'Искра U16' : 'Динамо U16';
            const message = `ГОЛ! ${teamName} забивает! Счет ${document.querySelector('.score1').textContent}:${document.querySelector('.score2').textContent}`;
            
            logMatchEvent(Math.floor(time), message, 'goal');
            
            // Показываем уведомление
            showNotification(message, 'success');
        }
    }
    
    // Функция для логирования событий матча
    function logMatchEvent(time, event, type = 'normal') {
        const logEntries = document.querySelector('.log-entries');
        if (!logEntries) return;
        
        // Создаем новую запись
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `<span class="time">${time.toString().padStart(2, '0')}:00</span><span class="event">${event}</span>`;
        
        // Добавляем в лог
        logEntries.prepend(entry);
        
        // Ограничиваем количество записей в логе
        const entries = logEntries.querySelectorAll('.log-entry');
        if (entries.length > 20) {
            logEntries.removeChild(entries[entries.length - 1]);
        }
    }
    
    // Функция для обновления счета
    function updateScore(team) {
        const score1 = document.querySelector('.score1');
        const score2 = document.querySelector('.score2');
        
        if (team === 'home' && score1) {
            score1.textContent = parseInt(score1.textContent) + 1;
        } else if (team === 'away' && score2) {
            score2.textContent = parseInt(score2.textContent) + 1;
        }
    }
    
    // Кнопка очистки лога
    const clearLogButton = document.querySelector('.clear-log');
    if (clearLogButton) {
        clearLogButton.addEventListener('click', () => {
            const logEntries = document.querySelector('.log-entries');
            if (logEntries) {
                logEntries.innerHTML = '';
            }
        });
    }
    
    // Инициализация вкладок матч-контроля
    initTabs('control-tabs', 'tab-button', 'tab-content');
}

function initDevelopmentCharts() {
    if (!document.getElementById('development-screen')) return;
    
    // Инициализация графиков навыков
    const skillsRadarChart = document.getElementById('skills-radar-chart');
    if (skillsRadarChart) {
        renderSkillsRadarChart(skillsRadarChart);
    }
    
    // Инициализация графика тактического прогресса
    const tacticalProgressChart = document.getElementById('tactical-progress-chart');
    if (tacticalProgressChart) {
        renderTacticalProgressChart(tacticalProgressChart);
    }
    
    // Инициализация фильтров игроков
    const filterButtons = document.querySelectorAll('.filter-button');
    if (filterButtons.length) {
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                filterPlayerCards(button.getAttribute('data-filter'));
            });
        });
    }
}

// Функция для рендеринга радарного графика навыков
function renderSkillsRadarChart(canvas) {
    // Создаем радарный график для визуализации прогресса навыков
    new Chart(canvas, {
        type: 'radar',
        data: {
            labels: ['Физические', 'Технические', 'Тактические', 'Ментальные', 'Командное взаимодействие'],
            datasets: [
                {
                    label: 'Текущий уровень',
                    data: [65, 70, 75, 68, 72],
                    backgroundColor: 'rgba(58, 126, 79, 0.2)',
                    borderColor: 'rgba(58, 126, 79, 1)',
                    pointBackgroundColor: 'rgba(58, 126, 79, 1)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgba(58, 126, 79, 1)'
                },
                {
                    label: 'Предыдущий месяц',
                    data: [60, 65, 70, 65, 68],
                    backgroundColor: 'rgba(231, 76, 60, 0.2)',
                    borderColor: 'rgba(231, 76, 60, 1)',
                    pointBackgroundColor: 'rgba(231, 76, 60, 1)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgba(231, 76, 60, 1)'
                }
            ]
        },
        options: {
            scales: {
                r: {
                    min: 0,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        showLabelBackdrop: false
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.raw;
                        }
                    }
                }
            }
        }
    });
}

// Функция для рендеринга графика тактического прогресса
function renderTacticalProgressChart(canvas) {
    // Создаем линейный график для визуализации тактического прогресса
    new Chart(canvas, {
        type: 'line',
        data: {
            labels: ['Матч 1', 'Матч 2', 'Матч 3', 'Матч 4', 'Матч 5'],
            datasets: [
                {
                    label: 'Тактическое понимание',
                    data: [60, 65, 70, 73, 75],
                    borderColor: 'rgba(58, 126, 79, 1)',
                    backgroundColor: 'rgba(58, 126, 79, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Принятие решений',
                    data: [55, 60, 64, 68, 72],
                    borderColor: 'rgba(52, 152, 219, 1)',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Позиционирование',
                    data: [65, 68, 70, 72, 74],
                    borderColor: 'rgba(243, 156, 18, 1)',
                    backgroundColor: 'rgba(243, 156, 18, 0.1)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            scales: {
                y: {
                    min: 50,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Рейтинг'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Матчи'
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top'
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            }
        }
    });
}

// Функция для фильтрации карточек игроков
function filterPlayerCards(filter) {
    const playerCards = document.querySelectorAll('.player-dev-card');
    
    playerCards.forEach(card => {
        // Здесь должна быть логика фильтрации в зависимости от переданного фильтра
        // Для примера просто показываем все карточки
        card.style.display = 'block';
    });
}