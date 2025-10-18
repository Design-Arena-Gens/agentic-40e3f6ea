// WebOS System
class WebOS {
    constructor() {
        this.windows = new Map();
        this.zIndexCounter = 100;
        this.activeWindow = null;
        this.init();
    }

    init() {
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);
        this.setupEventListeners();
        this.setupDragAndDrop();
    }

    updateTime() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
        const timeEl = document.getElementById('menu-time');
        if (timeEl) timeEl.textContent = timeStr;
    }

    setupEventListeners() {
        // Desktop icons
        document.querySelectorAll('.desktop-icon').forEach(icon => {
            icon.addEventListener('dblclick', () => {
                const app = icon.dataset.app;
                this.openApp(app);
            });
        });

        // Dock items
        document.querySelectorAll('.dock-item').forEach(item => {
            item.addEventListener('click', () => {
                const app = item.dataset.app;
                if (app) this.openApp(app);
            });
        });
    }

    openApp(appName) {
        // Check if app is already open
        if (this.windows.has(appName)) {
            const window = this.windows.get(appName);
            if (window.classList.contains('minimized')) {
                window.classList.remove('minimized');
            }
            this.focusWindow(window);
            return;
        }

        const template = document.getElementById(`${appName}-template`);
        if (!template) return;

        const windowEl = template.content.cloneNode(true).querySelector('.window');
        document.getElementById('desktop').appendChild(windowEl);

        // Center window
        const rect = windowEl.getBoundingClientRect();
        const centerX = (window.innerWidth - rect.width) / 2;
        const centerY = (window.innerHeight - rect.height) / 2;
        windowEl.style.left = `${Math.max(0, centerX)}px`;
        windowEl.style.top = `${Math.max(var(--menu-bar-height), centerY)}px`;
        windowEl.style.zIndex = ++this.zIndexCounter;

        this.windows.set(appName, windowEl);
        this.setupWindowControls(windowEl, appName);
        this.setupWindowDrag(windowEl);
        this.setupWindowResize(windowEl);
        this.initializeApp(appName, windowEl);
        this.focusWindow(windowEl);

        // Update dock
        const dockItem = document.querySelector(`.dock-item[data-app="${appName}"]`);
        if (dockItem) dockItem.classList.add('active');
    }

    setupWindowControls(windowEl, appName) {
        const controls = windowEl.querySelector('.window-controls');
        const closeBtn = controls.querySelector('.close');
        const minimizeBtn = controls.querySelector('.minimize');
        const maximizeBtn = controls.querySelector('.maximize');

        closeBtn.addEventListener('click', () => this.closeWindow(appName, windowEl));
        minimizeBtn.addEventListener('click', () => this.minimizeWindow(windowEl));
        maximizeBtn.addEventListener('click', () => this.maximizeWindow(windowEl));

        windowEl.addEventListener('mousedown', () => this.focusWindow(windowEl));
    }

    setupWindowDrag(windowEl) {
        const titlebar = windowEl.querySelector('.window-titlebar');
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;

        titlebar.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-controls')) return;
            if (windowEl.classList.contains('maximized')) return;

            isDragging = true;
            initialX = e.clientX - windowEl.offsetLeft;
            initialY = e.clientY - windowEl.offsetTop;
            titlebar.style.cursor = 'grabbing';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;

            windowEl.style.left = `${currentX}px`;
            windowEl.style.top = `${Math.max(28, currentY)}px`;
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                titlebar.style.cursor = 'move';
            }
        });
    }

    setupWindowResize(windowEl) {
        // Simple resize support
        windowEl.style.resize = 'both';
    }

    closeWindow(appName, windowEl) {
        windowEl.remove();
        this.windows.delete(appName);

        const dockItem = document.querySelector(`.dock-item[data-app="${appName}"]`);
        if (dockItem) dockItem.classList.remove('active');
    }

    minimizeWindow(windowEl) {
        windowEl.classList.add('minimized');
    }

    maximizeWindow(windowEl) {
        windowEl.classList.toggle('maximized');
    }

    focusWindow(windowEl) {
        windowEl.style.zIndex = ++this.zIndexCounter;
        this.activeWindow = windowEl;
    }

    setupDragAndDrop() {
        // Desktop icon drag reordering could be implemented here
    }

    initializeApp(appName, windowEl) {
        switch (appName) {
            case 'calculator':
                this.initCalculator(windowEl);
                break;
            case 'notepad':
                this.initNotepad(windowEl);
                break;
            case 'finder':
                this.initFinder(windowEl);
                break;
            case 'terminal':
                this.initTerminal(windowEl);
                break;
            case 'settings':
                this.initSettings(windowEl);
                break;
        }
    }

    // Calculator App
    initCalculator(windowEl) {
        const display = windowEl.querySelector('.calculator-display');
        const buttons = windowEl.querySelectorAll('.calc-btn');

        let currentValue = '0';
        let previousValue = null;
        let operation = null;
        let shouldResetDisplay = false;

        const updateDisplay = () => {
            display.textContent = currentValue;
        };

        const calculate = () => {
            if (previousValue === null || operation === null) return;

            const prev = parseFloat(previousValue);
            const current = parseFloat(currentValue);
            let result;

            switch (operation) {
                case '+': result = prev + current; break;
                case '−': result = prev - current; break;
                case '×': result = prev * current; break;
                case '÷': result = prev / current; break;
                case '%': result = prev % current; break;
                default: return;
            }

            currentValue = String(result);
            operation = null;
            previousValue = null;
        };

        buttons.forEach(button => {
            button.addEventListener('click', () => {
                const value = button.textContent;

                if (button.classList.contains('number')) {
                    if (currentValue === '0' || shouldResetDisplay) {
                        currentValue = value;
                        shouldResetDisplay = false;
                    } else {
                        currentValue += value;
                    }
                } else if (button.classList.contains('operator')) {
                    if (value === '=') {
                        calculate();
                    } else {
                        if (previousValue !== null && operation !== null && !shouldResetDisplay) {
                            calculate();
                        }
                        previousValue = currentValue;
                        operation = value;
                        shouldResetDisplay = true;
                    }
                } else if (button.classList.contains('function')) {
                    if (value === 'AC') {
                        currentValue = '0';
                        previousValue = null;
                        operation = null;
                    } else if (value === '±') {
                        currentValue = String(-parseFloat(currentValue));
                    } else if (value === '%') {
                        currentValue = String(parseFloat(currentValue) / 100);
                    }
                }

                updateDisplay();
            });
        });
    }

    // Notepad App
    initNotepad(windowEl) {
        const editor = windowEl.querySelector('.notepad-editor');
        const noteItems = windowEl.querySelectorAll('.note-item');
        const toolbarBtns = windowEl.querySelectorAll('.toolbar-btn');

        const notes = new Map([
            ['1', {
                title: 'Welcome',
                content: editor.value
            }]
        ]);

        let currentNoteId = '1';
        let nextNoteId = 2;

        // Auto-save
        editor.addEventListener('input', () => {
            const note = notes.get(currentNoteId);
            if (note) {
                note.content = editor.value;
                const lines = editor.value.split('\n');
                note.title = lines[0].substring(0, 30) || 'Untitled';

                const noteItem = windowEl.querySelector(`.note-item[data-note-id="${currentNoteId}"]`);
                if (noteItem) {
                    noteItem.querySelector('.note-title').textContent = note.title;
                    noteItem.querySelector('.note-preview').textContent =
                        lines.slice(1).join(' ').substring(0, 50);
                }
            }
        });

        // Note selection
        noteItems.forEach(item => {
            item.addEventListener('click', () => {
                const noteId = item.dataset.noteId;
                const note = notes.get(noteId);
                if (note) {
                    windowEl.querySelectorAll('.note-item').forEach(i => i.classList.remove('active'));
                    item.classList.add('active');
                    editor.value = note.content;
                    currentNoteId = noteId;
                }
            });
        });

        // Toolbar actions
        toolbarBtns.forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const title = btn.getAttribute('title');

                if (title === 'New Note') {
                    const newNoteId = String(nextNoteId++);
                    notes.set(newNoteId, {
                        title: 'New Note',
                        content: ''
                    });

                    const sidebar = windowEl.querySelector('.notepad-sidebar');
                    const noteItem = document.createElement('div');
                    noteItem.className = 'note-item';
                    noteItem.dataset.noteId = newNoteId;
                    noteItem.innerHTML = `
                        <div class="note-title">New Note</div>
                        <div class="note-preview">Start typing...</div>
                    `;

                    noteItem.addEventListener('click', () => {
                        const note = notes.get(newNoteId);
                        windowEl.querySelectorAll('.note-item').forEach(i => i.classList.remove('active'));
                        noteItem.classList.add('active');
                        editor.value = note.content;
                        currentNoteId = newNoteId;
                    });

                    sidebar.appendChild(noteItem);
                    noteItem.click();
                } else if (title === 'Delete') {
                    if (notes.size > 1) {
                        notes.delete(currentNoteId);
                        const noteItem = windowEl.querySelector(`.note-item[data-note-id="${currentNoteId}"]`);
                        if (noteItem) noteItem.remove();

                        const firstNote = windowEl.querySelector('.note-item');
                        if (firstNote) firstNote.click();
                    }
                } else if (title === 'Bold' || title === 'Italic' || title === 'Underline') {
                    // Text formatting - simplified version
                    const start = editor.selectionStart;
                    const end = editor.selectionEnd;
                    const selectedText = editor.value.substring(start, end);

                    if (selectedText) {
                        let formattedText = selectedText;
                        if (title === 'Bold') formattedText = `**${selectedText}**`;
                        if (title === 'Italic') formattedText = `*${selectedText}*`;
                        if (title === 'Underline') formattedText = `__${selectedText}__`;

                        editor.value = editor.value.substring(0, start) + formattedText + editor.value.substring(end);
                        editor.focus();
                    }
                }
            });
        });
    }

    // Finder App
    initFinder(windowEl) {
        const sidebarItems = windowEl.querySelectorAll('.sidebar-item');
        const finderPath = windowEl.getElementById('finder-path');
        const finderContent = windowEl.getElementById('finder-content');
        const viewBtns = windowEl.querySelectorAll('.view-btn');

        const fileSystem = {
            '/': {
                name: 'Home',
                items: [
                    { name: 'Documents', type: 'folder', icon: '📁' },
                    { name: 'Downloads', type: 'folder', icon: '📁' },
                    { name: 'Pictures', type: 'folder', icon: '📁' },
                    { name: 'README.txt', type: 'file', icon: '📄' },
                    { name: 'Notes.txt', type: 'file', icon: '📝' },
                    { name: 'Image.png', type: 'file', icon: '🖼️' }
                ]
            },
            '/documents': {
                name: 'Documents',
                items: [
                    { name: 'Report.pdf', type: 'file', icon: '📄' },
                    { name: 'Presentation.pptx', type: 'file', icon: '📊' },
                    { name: 'Work', type: 'folder', icon: '📁' }
                ]
            },
            '/downloads': {
                name: 'Downloads',
                items: [
                    { name: 'installer.dmg', type: 'file', icon: '💿' },
                    { name: 'archive.zip', type: 'file', icon: '🗜️' }
                ]
            },
            '/desktop': {
                name: 'Desktop',
                items: [
                    { name: 'Project', type: 'folder', icon: '📁' }
                ]
            },
            '/macintosh': {
                name: 'Macintosh HD',
                items: [
                    { name: 'Applications', type: 'folder', icon: '📁' },
                    { name: 'System', type: 'folder', icon: '📁' },
                    { name: 'Users', type: 'folder', icon: '📁' }
                ]
            }
        };

        let currentPath = '/';

        const renderFiles = () => {
            const location = fileSystem[currentPath];
            if (!location) return;

            finderPath.textContent = location.name;
            finderContent.innerHTML = '';

            location.items.forEach(item => {
                const fileEl = document.createElement('div');
                fileEl.className = `file-item ${item.type}`;
                fileEl.dataset.name = item.name;
                fileEl.dataset.type = item.type;
                fileEl.innerHTML = `
                    <div class="file-icon">${item.icon}</div>
                    <div class="file-name">${item.name}</div>
                `;

                fileEl.addEventListener('dblclick', () => {
                    if (item.type === 'folder') {
                        const newPath = `${currentPath}${item.name.toLowerCase()}`.replace('//', '/');
                        if (fileSystem[newPath]) {
                            currentPath = newPath;
                            renderFiles();
                        }
                    }
                });

                finderContent.appendChild(fileEl);
            });
        };

        // Sidebar navigation
        sidebarItems.forEach(item => {
            item.addEventListener('click', () => {
                const path = item.dataset.path;
                if (fileSystem[path]) {
                    sidebarItems.forEach(i => i.classList.remove('active'));
                    item.classList.add('active');
                    currentPath = path;
                    renderFiles();
                }
            });
        });

        // View toggle
        viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                viewBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                finderContent.classList.remove('grid-view', 'list-view');
                finderContent.classList.add(`${view}-view`);
            });
        });

        // Navigation buttons
        const backBtn = windowEl.getElementById('finder-back');
        const forwardBtn = windowEl.getElementById('finder-forward');

        backBtn.addEventListener('click', () => {
            if (currentPath !== '/') {
                currentPath = '/';
                renderFiles();
            }
        });

        renderFiles();
    }

    // Terminal App
    initTerminal(windowEl) {
        const output = windowEl.getElementById('terminal-output');
        const input = windowEl.getElementById('terminal-input');

        const commands = {
            help: () => [
                'Available commands:',
                '  help     - Show this help message',
                '  clear    - Clear the terminal',
                '  echo     - Print a message',
                '  date     - Show current date and time',
                '  whoami   - Display current user',
                '  ls       - List directory contents',
                '  pwd      - Print working directory',
                '  uname    - Show system information',
                '  about    - About this terminal'
            ],
            clear: () => {
                output.innerHTML = '';
                return null;
            },
            echo: (args) => [args.join(' ')],
            date: () => [new Date().toString()],
            whoami: () => ['user'],
            ls: () => ['Documents', 'Downloads', 'Pictures', 'Desktop'],
            pwd: () => ['/Users/user'],
            uname: () => ['macOS WebOS Terminal v1.0'],
            about: () => [
                'macOS WebOS Terminal',
                'A browser-based terminal emulator',
                'Built with vanilla JavaScript',
                '',
                'Author: WebOS Team',
                'Version: 1.0.0'
            ]
        };

        const addLine = (text, className = '') => {
            const line = document.createElement('div');
            line.className = `terminal-line ${className}`;
            line.textContent = text;
            output.appendChild(line);
            output.scrollTop = output.scrollHeight;
        };

        const executeCommand = (cmdLine) => {
            addLine(`user@macos-webos:~$ ${cmdLine}`);

            const [cmd, ...args] = cmdLine.trim().split(' ');

            if (!cmd) return;

            if (commands[cmd]) {
                const result = commands[cmd](args);
                if (result) {
                    result.forEach(line => addLine(line, 'success'));
                }
            } else {
                addLine(`command not found: ${cmd}`, 'error');
                addLine('Type "help" for available commands', 'error');
            }
        };

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const command = input.value;
                if (command.trim()) {
                    executeCommand(command);
                }
                input.value = '';
            }
        });

        // Focus input when window is clicked
        windowEl.addEventListener('click', () => input.focus());
        input.focus();
    }

    // Settings App
    initSettings(windowEl) {
        const settingsItems = windowEl.querySelectorAll('.settings-item');

        settingsItems.forEach(item => {
            item.addEventListener('click', () => {
                const label = item.querySelector('.settings-label').textContent;
                alert(`${label} settings would open here`);
            });
        });
    }
}

// Initialize WebOS
document.addEventListener('DOMContentLoaded', () => {
    window.webOS = new WebOS();
});
