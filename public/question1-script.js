function bindQues1Events() {
    console.log('binding Ques1Events');
    document.title = "数据结构课程设计-算法实现";

    const mainArea = document.querySelector('.main-area.question1-main-area');
    const sidebar = mainArea.querySelector('.sidebar');
    const mainContent = mainArea.querySelector('.main-content');
    let bottomPanel = mainContent.querySelector('.bottom-panel');
    let canvas = mainContent.querySelector('.canvas');
    let sideDock = mainContent.querySelector('.side-dock');

    let allSlideButton = sidebar.querySelectorAll('.slide-button-container');
    allSlideButton.forEach(slideButton => {
        slideButton.addEventListener('click', () => {
            if(!loading) {
                setTimeout(() => {
                    slideButton.classList.toggle('active');
                }, 1);
            }
        });
    });

    let allTips = sidebar.querySelectorAll('.tips');
    allTips.forEach(tips => {
        const content = tips.querySelector('.tips-content');
        tips.addEventListener('mouseenter', () => {
            content.style.display = 'block';
            setTimeout(() => {
                content.style.opacity = 1;
                content.style.transform = "translateY(0)";
            }, 100)
        });
        tips.addEventListener('mouseleave', () => {
            content.style.opacity = 0;
            content.style.transform = "translateY(-3px)";
            setTimeout(() => {
                content.style.display = 'none';
            }, 100)
        });
    });

    /* 显示题目描述 */
    function loadPartialHTML(url, selector) {
        return fetch(url)
        .then(res => {
            if (!res.ok) throw new Error(`请求失败: ${res.status}`);
            return res.text();
        })
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, "text/html");
            const el = doc.querySelector(selector);
            if (!el) throw new Error(`未找到元素: ${selector}`);
            return el.innerHTML;
        })
    }
    function loadPstate1() {
        console.log('loading pstate1');
        loading = true;
        loadPartialHTML('./pstate.html', '.pstate1')
        .then(inner => {
            const newPage = document.createElement("div");
            newPage.classList.add('pstate-page', 'toEnter');
            newPage.innerHTML = inner;
            mainContent.appendChild(newPage);
            setTimeout(() => {
                newPage.classList.remove('toEnter');
            }, 30)
            setTimeout(() => {
                loading = false;
                console.log('done');
            }, 600)
        })
    }
    function removePstate1() {
        console.log('removing pstate1');
        loading = true;
        const pstatePage = mainContent.querySelector('.pstate-page');
        if(!pstatePage) {
            loading = false;
            console.log('page not found');
            return;
        }
        pstatePage.classList.add('toEnter');
        setTimeout(() => {
            pstatePage.remove();
            loading = false;
            console.log('done');
        }, 600)
    }
    let stateButton = sidebar.querySelector('.state-button-container .slide-button-container');
    stateButton.addEventListener('click', () => {
        if(!stateButton.classList.contains('active')) {
            if(!loading) {
                loadPstate1();
            }
        } else {
            if(!loading) {
                removePstate1();
            }
        }
    });

    /* 子问题切换 */
    let currentQues = "";
    let bottomPanelStyleContainer = sidebar.querySelector('.bottom-panel-style-container');
    let bottomPanelStyleButton = bottomPanelStyleContainer.querySelector('.slide-button-container');
    let allSideTabs = mainContent.querySelectorAll('.dock-tab');
    let sideTabs = Array.from(allSideTabs);
    /* 刷新canvas区域 */
    function refreshCanvas() {
        console.log('refreshing Canvas');
        Array.from(canvas.children).forEach(child => {
            canvas.removeChild(child);
        });
        canvas.classList.remove('circular-linked');
        canvas.classList.remove('double-linked');
        console.log('Canvas refreshed');
    }
    /* 刷新底部面板显示样式 */
    function refreshPanelStyle() {
        console.log('refreshing PanelStyle');
        mainContent.classList.remove('side-show');
        bottomPanel.classList.remove('combined');
        bottomPanelStyleContainer.classList.remove('switched');
        bottomPanelStyleButton.classList.remove('active');
        allSideTabs.forEach(sideTab => {
            sideTab.classList.remove('preview');
            sideTab.classList.remove('active');
        })
    }
    /* 重新载入侧边页标签栏 */
    function loadSideDock() {
        console.log('loading SideDock');
        Array.from(sideDock.children).forEach(child => {
            sideDock.removeChild(child);
        });
        loadPartialHTML('./q1-bottom-panel.html', '.side-dock')
        .then(inner => {
            sideDock.innerHTML = inner;
            allSideTabs = mainContent.querySelectorAll('.dock-tab');
            sideTabs = Array.from(allSideTabs);
        })
    }
    /* 载入底部面板内容，并不绑定事件 */
    function loadBottomPanel(subQues) {
        console.log('loading html %s', subQues);
        mainContent.removeChild(bottomPanel);
        bottomPanel.classList.remove('circular-linked');
        bottomPanel.classList.remove('double-linked');
        Array.from(bottomPanel.children).forEach(child => {
            bottomPanel.removeChild(child);
        });
        bottomPanel.classList.add('toEnter');
        if (subQues === 'circular-linked') { bottomPanel.classList.add('circular-linked') }
        else if (subQues === 'double-linked') { bottomPanel.classList.add('double-linked') }
        loadPartialHTML('./q1-bottom-panel.html', '.bottom-panel')
        .then(inner => {
            bottomPanel.innerHTML = inner;
            mainContent.insertBefore(bottomPanel, sideDock);
            setTimeout(() => { bottomPanel.classList.remove('toEnter'); }, 50);
        })
    }
    /* 载入子问题 */
    function loadSubQues(subQues) {
        console.log('-- start loading subQues %s --', subQues);
        currentQues = subQues;
        refreshCanvas();
        refreshPanelStyle();
        loadSideDock();
        loadBottomPanel(subQues);
        setTimeout(() => { 
            bindBottomPanelEvents(); 
            bindListEvents(subQues);
            console.log('-- subQues %s loaded --', subQues);
        }, 500);
    }
    loadSubQues('single-linked');

    let allSubQuesButtons = sidebar.querySelectorAll('.subQues-button');
    allSubQuesButtons.forEach(subQuesButton => {
        subQuesButton.addEventListener('click', () => {
            if (subQuesButton.dataset.target === currentQues) return;
            allSubQuesButtons.forEach(sqb => { sqb.classList.remove('active'); });
            subQuesButton.classList.add('active');
            setTimeout(() => { loadSubQues(subQuesButton.dataset.target); }, 1)
        })
    })
    

    function bindBottomPanelEvents() {
        console.log('binding BottomPanelEvents');

        let mode = 'tabbed';
        let activeId = null;
    
        let panelContainer = bottomPanel.querySelector('.panel-container');
        let allPanelTabs = bottomPanel.querySelectorAll('.panel-tab');
        let tabs = Array.from(allPanelTabs);
        let allPanels = panelContainer.querySelectorAll('.panel');
        let panels = Array.from(allPanels);
    
        const DRAG_THRESHOLD = 18;
        const DOCK_THRESHOLD = 120;
        
        const floatingSet = new Set();
        const panelOrder = Array.from(panelContainer.children).map(p => p.id);
        const zLevels = [1001, 1002, 1003];
        let zStack = [];
    
        /* 垂直方向置顶 */
        function bringToFront(panelEl) {
            const idx = zStack.indexOf(panelEl);
            if (idx !== -1) zStack.splice(idx, 1);
            zStack.push(panelEl);
            zStack.forEach((p, i) => (p.style.zIndex = zLevels[i]));
        }
        /* 页面激活 */
        function setActive(id) {
            allPanels.forEach(p => p.classList.remove('active'));
            allPanelTabs.forEach(t => t.classList.remove('active'));
            activeId = id;
            if (!id) return;
            const panel = panels.find(p => p.id == id + "-panel");
            const tab = tabs.find(t => t.id == id + "-tab");
            if (!panel || !tab || floatingSet.has(id)) return;
            panel.classList.add('active');
            tab.classList.add('active');
        }
        /* 选择下一个未浮动页标签，返回id */
        function pickNextAfterTab(tabEl) {
            const idx = tabs.indexOf(tabEl);
            const next = tabs.slice(idx + 1).find(t => !floatingSet.has(t.id.replace(/-tab$/, "")));
            return next ? next.id.replace(/-tab$/, "") : null;
        }
        /* 判断侧边收起区域 */
        function checkCollapsePreview(panelEl, id) {
            const dockTab = sideTabs.find(st => st.id == id);
            if (!dockTab) {
                console.log('dockTab id ${id} not found')
                return false;
            }
            dockTab.classList.remove('preview');
    
            if (mode !== 'tabbed') return false;
    
            const rect = panelEl.getBoundingClientRect();
            const mainRect = canvas.getBoundingClientRect();
    
            if(rect.top > mainRect.bottom - DOCK_THRESHOLD) {
                dockTab.classList.remove('preview');
                return false;
            }
    
            const Top_THRESHOLD = -10;
            const Left_THRESHOLD = -50;
            const Right_THRESHOLD = -50;
            const topZone = rect.top < (mainRect.top + Top_THRESHOLD);
            const leftZone = rect.left < (mainRect.left + Left_THRESHOLD);
            const rightZone = rect.right > (mainRect.right - Right_THRESHOLD);
    
            if (topZone || leftZone || rightZone) {
                dockTab.classList.add('preview');
                return true;
            } else {
                return false;
            }
        }
        /* 向右收起 */
        function collapseToRight(panelEl, id) {
            const dockTab = sideTabs.find(st => st.id == id);
            if (!dockTab) {
                console.log('dockTab id ${id} not found')
                return;
            }
            dockTab.classList.remove('preview');
            dockTab.classList.add('active');
    
            panelEl.style.transition = 'none';
            panelEl.style.display = 'none';
            const tabRect = dockTab.getBoundingClientRect();
            const panelRect = panelEl.getBoundingClientRect();
            const bottomRect = bottomPanel.getBoundingClientRect();
            let offsetLeft = bottomRect.width + 30;
            panelEl.style.left = offsetLeft + 'px';
            let offsetTop = tabRect.top - bottomRect.top;
            panelEl.style.top = offsetTop + 'px';
    
            const idx = zStack.indexOf(panelEl);
            if (idx !== -1) zStack.splice(idx, 1);
    
            setTimeout(() => {
                panelEl.style.transition = '';
            }, 100);
        }
        /* 从右侧弹出 */
        function popRromRight(panelEl, id) {
            const dockTab = sideTabs.find(st => st.id == id);
            if (!dockTab) {
                console.log('dockTab id ${id} not found')
                return;
            }
            dockTab.classList.remove('active');
            
            panelEl.style.display = '';
            const panelRect = panelEl.getBoundingClientRect();
            const bottomRect = bottomPanel.getBoundingClientRect();
            let offsetLeft = bottomRect.width - panelRect.width - 5;
            setTimeout(() => {
                panelEl.style.transition = 'all .3s ease';
                panelEl.style.left = offsetLeft + 'px';
            }, 100)
    
            bringToFront(panelEl);
            setTimeout(() => {
                panelEl.style.transition = '';
            }, 400)
        }
        /* 拖拽 */
        function startDrag(panelEl, id, e) {
            if (e.button !== 0) return;
            e.preventDefault();
            bringToFront(panelEl);
        
            const startLeft = parseInt(panelEl.style.left || 0, 10);
            const startTop = parseInt(panelEl.style.top || 0, 10);
            const offsetX = e.pageX - startLeft;
            const offsetY = e.pageY - startTop;
            const tab = tabs.find(t => t.id == id + '-tab');
    
            let willCollapsePreview = false;
    
            function onMove(ev) {
                if (!panelEl.classList.contains('floating')) return;
                panelEl.style.left = ev.pageX - offsetX + 'px';
                panelEl.style.top = ev.pageY - offsetY + 'px';
          
                const mainRect = canvas.getBoundingClientRect();
                const rect = panelEl.getBoundingClientRect();
                if (rect.top > mainRect.bottom - DOCK_THRESHOLD) {
                    tab?.classList.add('preview');
                } else {
                    tab?.classList.remove('preview');
                }
                willCollapsePreview = checkCollapsePreview(panelEl, id);
            }
            function onUp() {
                if (!panelEl.classList.contains('floating')) return;
                document.removeEventListener('mousemove', onMove);
    
                const dockTab = sideTabs.find(st => st.id == id);
                dockTab.classList.remove('preview');
                willCollapsePreview = checkCollapsePreview(panelEl, id);
                if (willCollapsePreview) {
                    collapseToRight(panelEl, id);
                    return;
                }
          
                const mainRect = canvas.getBoundingClientRect();
                const rect = panelEl.getBoundingClientRect();
                if (rect.top > mainRect.bottom - DOCK_THRESHOLD) dockPanel(id);
    
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
            }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        }
        /* 鼠标事件 */
        function floatPanelAtMouse(id, pageX, pageY, triggerEvent = null) {
            const panel = panels.find(p => p.id == id + "-panel");
            const tab = tabs.find(t => t.id == id + "-tab");
            if (!panel || !tab) return;
        
            if (!floatingSet.has(id)) {
                floatingSet.add(id);
                tab.classList.add('disabled');
                tab.classList.remove('preview');
                if (activeId === id) {
                    const nextId = pickNextAfterTab(tab);
                    setActive(nextId);
                }
                bottomPanel.appendChild(panel);
                panel.classList.add('floating');
        
                const rect = bottomPanel.getBoundingClientRect();
                const left = pageX + window.scrollX - rect.left - 12;
                const top = pageY + window.scrollY - rect.top - 8;
                panel.style.left = left + 'px';
                panel.style.top = top + 'px';
        
                bringToFront(panel);
        
                const bar = panel.querySelector('.top-bar');
                if (bar) bar.onmousedown = e => startDrag(panel, id, e);
                panel.onmousedown = e => { if(panel.classList.contains('floating')) bringToFront(panel);}
        
                if (triggerEvent) startDrag(panel, id, triggerEvent);
            } else {
                bringToFront(panel);
            }
        }
        /* 固定页面 */
        function dockPanel(id) {
            const panel = panels.find(p => p.id == id + "-panel");
            const tab = tabs.find(t => t.id == id + "-tab");
            if (!panel || !tab) return;
        
            panel.classList.remove('floating');
            panel.style.left = panel.style.top = '';
            panel.style.width = panel.style.height = '';
            panel.style.zIndex = '';
        
            const targetIndex = panelOrder.indexOf(id + '-panel');
            const refNode = panelContainer.children[targetIndex];
            if (refNode) panelContainer.insertBefore(panel, refNode);
            else panelContainer.appendChild(panel);
        
            floatingSet.delete(id);
            tab.classList.remove('disabled');
            tab.classList.remove('preview');
            if (mode === 'tabbed') setActive(id);
        
            const idx = zStack.indexOf(panel);
            if (idx !== -1) zStack.splice(idx, 1);
        }
        function dockAll() {
            allSideTabs.forEach(st => st.classList.remove('active'));
            Array.from(floatingSet).forEach(id => {
                const panel = panels.find(p => p.id == id + "-panel");
                const tab = tabs.find(t => t.id == id + "-tab");
                panel.style.display = '';
                panel.style.top = '';
                panel.style.left = '';
                panel.classList.remove('floating');
                panel.style.zIndex = '';
    
                const targetIndex = panelOrder.indexOf(id + '-panel');
                const refNode = panelContainer.children[targetIndex];
                if (refNode) panelContainer.insertBefore(panel, refNode);
                else panelContainer.appendChild(panel);
    
                floatingSet.delete(id);
                tab.classList.remove('disabled');
                tab.classList.remove('preview');
    
                const idx = zStack.indexOf(panel);
                if (idx !== -1) zStack.splice(idx, 1);
            });
        }
    
        tabs.forEach(tab => {
            let startX = 0,
                startY = 0,
                moved = false,
                floated = false;
            tab.addEventListener('mousedown', e => {
                if (mode !== 'tabbed' || e.button !== 0) return;
                startX = e.clientX;
                startY = e.clientY;
                moved = false;
                floated = false;
                const id = tab.id.replace(/-tab$/, "");
        
                function onMove(ev) {
                    const dy = ev.clientY - startY;
                    const dx = ev.clientX - startX;
                    if (!moved && Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        
                    // 限制水平方向最多 ±7 像素
                    const dxLimit = Math.max(-7, Math.min(7, dx));
                    tab.style.transform = `translateX(${dxLimit}px)`;
        
                    if (!floated && Math.abs(dy) >= DRAG_THRESHOLD) {
                        floated = true;
                        tab.style.transform = ''; // 回到初始位置
                        floatPanelAtMouse(id, ev.pageX, ev.pageY, ev);
                    }
                }
        
                function onUp(ev) {
                    document.removeEventListener('mousemove', onMove);
                    document.removeEventListener('mouseup', onUp);
                    tab.style.transform = ''; // 松手后回到初始位置
        
                    if (!floated && !tab.classList.contains('disabled')) {
                        if (!moved || Math.abs(ev.clientY - startY) < DRAG_THRESHOLD)
                        setActive(id);
                    }
                }
        
                document.addEventListener('mousemove', onMove);
                document.addEventListener('mouseup', onUp);
            });
        });
        allSideTabs.forEach(sideTab => {
            sideTab.addEventListener('click', () => {
                if(!sideTab.classList.contains('active')) return;
                const id = sideTab.id;
                const panel = panels.find(p => p.id == id + "-panel");
                popRromRight(panel, id);
            })
        })
    
        /* 效果控件按钮 */
        let dockButton = bottomPanel.querySelector('.dock-button');
        dockButton.addEventListener('click', () => {
            dockAll();
        })
    
        let dragButton = bottomPanel.querySelector('.drag-button');
        dragButton.addEventListener('click', () => {
            bottomPanel.classList.toggle('dragged');
        })
    
        let sideShowButton = bottomPanel.querySelector('.side-show-button');
        sideShowButton.addEventListener('click', () => {
            mainContent.classList.toggle('side-show');
        })

        /* 底部面板显示模式 */
        function panelStyleButtonOnclick() {
            bottomPanelStyleContainer.classList.toggle('switched');
            if (!bottomPanel.classList.contains('combined')) {
                bottomPanel.classList.add('combined');
                allPanels.forEach(p => p.classList.remove('active'));
                allPanelTabs.forEach(t => t.classList.remove('active'));
                dockAll();
                activeId = null;
                mode = 'combined';
            } else {
                mainContent.classList.remove('side-show');
                bottomPanel.classList.remove('combined');
                mode = 'tabbed';
            }
        }
        bottomPanelStyleButton.addEventListener('click', panelStyleButtonOnclick);
        function subQuesButtonOnclick(e) {
            if (e.target.dataset.target === currentQues) return;
            bottomPanelStyleButton.removeEventListener('click', panelStyleButtonOnclick);
            allSubQuesButtons.forEach(subQuesButton => { subQuesButton.removeEventListener('click', subQuesButtonOnclick) })
        }
        allSubQuesButtons.forEach(subQuesButton => {
            subQuesButton.addEventListener('click', subQuesButtonOnclick)
        })

        /* 内容部分通用组件 */
        let nodeSwitchContainer = bottomPanel.querySelector('.panel .content .node-switch-container');
        let nodeSwitch = nodeSwitchContainer.querySelector('.node-switch');
        nodeSwitch.addEventListener('click', () => {
            setTimeout(() => {
                nodeSwitchContainer.classList.toggle('switched');
            }, 1);
        })

        let allFieldRows = bottomPanel.querySelectorAll('.panel .content .field-row');
        allFieldRows.forEach(fieldRow => {
            let editor = fieldRow.querySelector('.editor');
            let unsaved = fieldRow.querySelector('.unsaved');
            let reset = fieldRow.querySelector('.reset');
            let submit = fieldRow.querySelector('.submit');

            function updateInput() {
                const value = editor.value.trim();
                if(value !== fieldRow.dataset.original) {
                    if(value === '') {
                        submit.classList.remove('show');
                    }
                    else {
                        unsaved.classList.add('show');
                        reset.classList.add('show');
                        submit.classList.add('show');
                    }
                } else {
                    unsaved.classList.remove('show');
                    reset.classList.remove('show');
                    submit.classList.remove('show');
                }
            }
            editor.addEventListener('input', updateInput);

            reset.addEventListener('click', () => {editor.value = fieldRow.dataset.original; updateInput()} );
            submit.addEventListener('click', () => {fieldRow.dataset.original = editor.value.trim(); editor.value = editor.value.trim() ; updateInput()} );
        })

        let allBottomPanelTips = bottomPanel.querySelectorAll('.tips');
        allBottomPanelTips.forEach(tips => {
            const content = tips.querySelector('.tips-content');
            tips.addEventListener('mouseenter', () => {
                content.style.display = 'block';
                setTimeout(() => {
                    content.style.opacity = 1;
                    content.style.transform = "translateY(0)";
                }, 100)
            });
            tips.addEventListener('mouseleave', () => {
                content.style.opacity = 0;
                content.style.transform = "translateY(-3px)";
                setTimeout(() => {
                    content.style.display = 'none';
                }, 100)
            });
        });
    }
}