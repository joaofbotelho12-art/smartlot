document.addEventListener('DOMContentLoaded', () => {
    // Configurações dos jogos
    const GAMES = {
        lotofacil: {
            title: "Gerador Lotofácil",
            totalNumbers: 25,
            selectCount: 15,
            zeroIndexed: false, // 1 a 25
            gridClass: 'grid-lotofacil',
            accordionClass: ''
        },
        megasena: {
            title: "Gerador Mega-Sena",
            totalNumbers: 60,
            selectCount: 6,
            zeroIndexed: false, // 1 a 60
            gridClass: 'grid-megasena',
            accordionClass: 'megasena-numbers'
        },
        lotomania: {
            title: "Gerador Lotomania",
            totalNumbers: 100,
            selectCount: 50,
            zeroIndexed: true, // 00 a 99
            gridClass: 'grid-lotomania',
            accordionClass: 'lotomania-numbers'
        }
    };

    let currentGameId = 'lotofacil';
    let selectedNumbers = new Set();

    // DOM Elements
    const tabs = document.querySelectorAll('.tab');
    const mainTitle = document.getElementById('main-title');
    const grid = document.getElementById('number-grid');
    const selectionCount = document.getElementById('selection-count');
    const btnGenerateIA = document.getElementById('btn-generate-ia');
    const accordionContainer = document.getElementById('accordion');

    const days = [
        'Segunda-feira',
        'Terça-feira',
        'Quarta-feira',
        'Quinta-feira',
        'Sexta-feira',
        'Sábado'
    ];
    
    const chevronIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;

    // Gera números para o jogo atual
    function generateNumbers(gameId) {
        const game = GAMES[gameId];
        const numbers = new Set();
        
        while (numbers.size < game.selectCount) {
            let num;
            if (game.zeroIndexed) {
                num = Math.floor(Math.random() * game.totalNumbers);
            } else {
                num = Math.floor(Math.random() * game.totalNumbers) + 1;
            }
            numbers.add(num);
        }
        
        return Array.from(numbers)
            .sort((a, b) => a - b)
            .map(n => n.toString().padStart(2, '0'));
    }

    // Atualiza a visualização da grade
    function updateGrid() {
        const game = GAMES[currentGameId];
        grid.innerHTML = '';
        
        // Define a classe da grade para layout correto
        grid.className = `grid ${game.gridClass}`;
        
        const start = game.zeroIndexed ? 0 : 1;
        const end = game.zeroIndexed ? game.totalNumbers - 1 : game.totalNumbers;

        for (let i = start; i <= end; i++) {
            const numStr = i.toString().padStart(2, '0');
            const circle = document.createElement('div');
            
            const isSelected = selectedNumbers.has(i);
            circle.className = `number-circle ${isSelected ? 'selected' : 'unselected'}`;
            circle.textContent = numStr;
            
            circle.addEventListener('click', () => {
                if (selectedNumbers.has(i)) {
                    selectedNumbers.delete(i);
                } else {
                    if (selectedNumbers.size < game.selectCount) {
                        selectedNumbers.add(i);
                    }
                }
                updateGridCountOnly();
                // Apenas altera a classe deste círculo por performance, 
                // mas para manter consistência podemos atualizar tudo, ou apenas a classe do item
                circle.className = `number-circle ${selectedNumbers.has(i) ? 'selected' : 'unselected'}`;
            });
            grid.appendChild(circle);
        }
        updateGridCountOnly();
    }

    function updateGridCountOnly() {
        const game = GAMES[currentGameId];
        selectionCount.textContent = `${selectedNumbers.size} de ${game.selectCount} números selecionados`;
    }

    // Inicializa ou Reseta o Accordion
    function renderAccordion() {
        accordionContainer.innerHTML = '';
        
        days.forEach(day => {
            const item = document.createElement('div');
            item.className = 'accordion-item';
            
            const header = document.createElement('div');
            header.className = 'accordion-header';
            header.innerHTML = `<span>${day}</span> ${chevronIcon}`;
            
            const content = document.createElement('div');
            content.className = 'accordion-content';
            
            const numbersContainer = document.createElement('div');
            const game = GAMES[currentGameId];
            numbersContainer.className = `generated-numbers ${game.accordionClass}`;
            
            header.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Fechar todos
                document.querySelectorAll('.accordion-item').forEach(i => {
                    i.classList.remove('active');
                });
                
                // Abrir o atual se não estava ativo
                if (!isActive) {
                    item.classList.add('active');
                    
                    if (numbersContainer.innerHTML === '') {
                        const numbers = generateNumbers(currentGameId);
                        numbersContainer.innerHTML = numbers.map(n => 
                            `<div class="number-circle selected">${n}</div>`
                        ).join('');
                    }
                }
            });
            
            content.appendChild(numbersContainer);
            item.appendChild(header);
            item.appendChild(content);
            accordionContainer.appendChild(item);
        });
    }

    // Evento de troca de aba
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            if (tab.classList.contains('active')) return;

            // Remove active de todas as abas
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Atualiza estado do jogo
            currentGameId = tab.getAttribute('data-game');
            const game = GAMES[currentGameId];
            
            // Atualiza título principal
            mainTitle.textContent = game.title;
            
            // Reseta seleções
            selectedNumbers.clear();
            
            // Re-renderiza UI
            renderAccordion();
            updateGrid();
        });
    });

    // Botão "Gerar com IA"
    btnGenerateIA.addEventListener('click', () => {
        selectedNumbers.clear();
        
        const newNumbers = generateNumbers(currentGameId);
        newNumbers.forEach(n => selectedNumbers.add(parseInt(n, 10)));
        
        updateGrid();
    });

    // Inicialização da tela
    renderAccordion();
    updateGrid();
});
