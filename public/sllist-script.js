function bindListEvents(subQues = 'single-linked') {
    const svgHtml = `<svg t="1757155652874" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3140">
                        <path d="M185.2 754c-17.1 20.3-47.4 22.9-67.7 5.9-1.2-1-2.3-2-3.3-3.1-20.4-20.7-21.5-53.6-2.6-75.7l358.2-411.4c17.1-20.3 47.5-22.9 67.8-5.8 1.9 1.6 3.6 3.3 5.2 5.1l371 411.4c19.3 21.8 18.7 54.7-1.3 75.8-18.3 19.2-48.7 20-68 1.7-1.1-1-2.1-2.1-3.1-3.2L507.3 384.1 185.2 754z"
                         p-id="3141" fill="currentColor">
                        </path>
                    </svg>`
    const circularSvgHtml = `<svg t="1757155652874" class="circular-icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="3140">
                                <path d="M185.2 754c-17.1 20.3-47.4 22.9-67.7 5.9-1.2-1-2.3-2-3.3-3.1-20.4-20.7-21.5-53.6-2.6-75.7l358.2-411.4c17.1-20.3 47.5-22.9 67.8-5.8 1.9 1.6 3.6 3.3 5.2 5.1l371 411.4c19.3 21.8 18.7 54.7-1.3 75.8-18.3 19.2-48.7 20-68 1.7-1.1-1-2.1-2.1-3.1-3.2L507.3 384.1 185.2 754z"
                                 p-id="3141" fill="currentColor">
                                </path>
                            </svg>`

    const mainArea = document.querySelector('.main-area.question1-main-area');
    const mainContent = mainArea.querySelector('.main-content');
    const $ = (sel, root = mainContent) => root.querySelector(sel);

    const canvas = $('.canvas');
    const bottomPanel = $('.bottom-panel');

    if (subQues === 'circular-linked') {
        console.log('binding CllistEvents');
        canvas.classList.add('circular-linked');
    } else if (subQues === 'double-linked') {
        console.log('binding DllistEvents');
        canvas.classList.add('double-linked');
    } else if (subQues === 'single-linked') {
        console.log('binding SllistEvents');
    } else {
        console.log('invalid parameter');
        return;
    }

    console.log('binding SllistEvents');

    const editPanel = $('#edit-panel', bottomPanel);
    const newListGen = $('#new-list-gen', editPanel);
    const newNodeGen = $('#new-node-gen', editPanel);
    const nodeSwitch = $('.node-switch', editPanel);
    const newListButton = $('.new-list-button', editPanel);
    
    const nodePanel = $('#node-panel');
    const nodeIndex = $('.node-index .value', nodePanel);
    const nextNode = $('.next-node .value', nodePanel);
    const prevNode = $('.prev-node .value', nodePanel);
    const nodeValue = $('.node-value .editor', nodePanel);
    const nodeValueRow = $('.field-row.node-value', nodePanel);

    const listPanel = $('#list-panel');
    const listName = $('.list-name .editor', listPanel);
    const listNameRow = $('.field-row.list-name', listPanel);
    
    let currentNode = null;
    let currentList = null;
    let lastNode = null;
    let lastList = null;

    function updateCurrentList() {
        if (lastList && lastList.headnode) lastList.headnode.classList.remove('em');
        if (!currentList || !currentList.dom) {
            listName.value = 'no list selected';
            listName.dataset.original = 'no list selected';
            listPanel.classList.add('non-interactive');
        } else {
            listName.value = `${currentList.name}`;
            listName.dataset.original = listName.value;
            currentList.headnode.classList.add('em');
            listPanel.classList.remove('non-interactive');
        }
    }
    function updateCurrentNode() {
        if (lastNode && lastNode.dom) lastNode.dom.classList.remove('em');
        if (!currentNode || !currentNode.dom) {
            nodeIndex.innerHTML = 'no node selected';
            nextNode.innerHTML = 'no node selected';
            if (subQues === 'double-linked') { prevNode.innerHTML = 'no node selected'; }
            nodeValue.value = 'no node selected';
            nodeValueRow.dataset.original = 'no node selected';
            nodePanel.classList.add('non-interactive');
        } else {
            const list = currentNode.list;
            const index = list.nodes.indexOf(currentNode);
            const next = list.nodes[index + 1] ?? null;
            nodeIndex.innerHTML = `${list.name}[ <p style="color: #42b883; display: inline">${index}</p> ]`;
            nextNode.innerHTML = next ? `${list.name}[ <p style="color: #42b883; display: inline">${index + 1}</p> ]` : 
                                                                                          subQues === 'circular-linked' ? `${list.name}[ <p style="color: #42b883; display: inline">0</p> ]` : 
                                                                                                                          `Null`;
            if (subQues === 'double-linked') {
                prevNode.innerHTML = index == 0 ? `Null` :  `${list.name}[ <p style="color: #42b883; display: inline">${index - 1}</p> ]`;
            }
            nodeValue.value = currentNode.value;
            nodeValueRow.dataset.original = currentNode.value;
            currentNode.dom.classList.add('em');
            nodePanel.classList.remove('non-interactive');
        }
        if (subQues === 'circular-linked' && currentList) {
            if (currentList.nodes.length === 0) { currentList.dom.classList.add('void') }
            else { currentList.dom.classList.remove('void') }
        }
    }

    /* 链表管理类 */
    class LinkedListManager {
        constructor(canvas) {
            this.canvas = canvas;
            this.lists = {};
            this.canvasLoading = false;
        }

        // 生成合适链表名
        generateName(baseName) {
            if (!baseName || baseName.trim() === "") baseName = "newList";
            let name = baseName;
            if (!this.lists[name]) return name;
    
            let i = 1;
            while (this.lists[`${baseName}(${i})`]) i++;
            return `${baseName}(${i})`;
        }

        // 创建链表
        async createList(baseName, withNode = false, nodeValue = '') {
            if (this.canvasLoading) return;
            this.canvasLoading = true;

            const listName = this.generateName(baseName);
            const list = new SinglyLinkedList(listName);
            this.lists[listName] = list;
            lastList = currentList;
            currentList = list;

            // 生成DOM
            const listDom = list.renderDOM(withNode, nodeValue);
            if (withNode) {
                lastNode = currentNode;
                currentNode = list.nodes[list.nodes.length - 1];
            } else {
                lastNode = currentNode;
                currentNode = null;
            }
            listDom.classList.add("toEnter");
            listDom.style.opacity = 0;
            listDom.style.overflowx = 'hidden';
            this.canvas.appendChild(listDom);

            // 动画
            await this.wait(50);
            listDom.classList.remove("toEnter");
            await this.wait(100);
            listDom.style.opacity = 1;
            await this.wait(200);
            listDom.style.overflowx = '';
            updateCurrentList()
            updateCurrentNode();
            await this.wait(400);

            this.canvasLoading = false;
            return list;
        }

        // 删除链表
        async deleteList(name) {
            if (this.canvasLoading) return;
            this.canvasLoading = true;
            const list = this.lists[name];
            if (!list) return;
            if (currentList === list) {
                currentList = null;
                currentNode = null;
            }
            updateCurrentList()
            updateCurrentNode();
    
            const listDom = list.dom;
            listDom.style.opacity = "0";
            await this.wait(200);
            listDom.classList.add("toEnter");
            await this.wait(500);
            listDom.remove();
    
            delete this.lists[name];
            this.canvasLoading = false;
        }


        wait(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    /* 单向链表类 */
    class SinglyLinkedList {
        constructor(name) {
            this.name = name;
            this.nodes = [];
            this.dom = null;
            this.headnode = null;
        }
        renderDOM(withNode, nodeValue = '') {
            const container = document.createElement("div");
            container.className = "list";

            // head
            const head = document.createElement("div");
            head.className = "node-container";
            head.innerHTML = `
                <div class="node head em">
                    <div class="prev-pointer">
                        <div class="null">Null</div>
                    </div>
                    <div class="data">${svgHtml}</div>
                    <div class="next-pointer">
                        ${svgHtml}
                        <div class="list-name">${this.name}</div>
                    </div>
                </div>`;
            container.appendChild(head);
            this.headnode = head.querySelector('.node');
            head.addEventListener('click', () => {
                if(currentList != this) {
                    lastList = currentList;
                    currentList = this;
                    lastNode = currentNode;
                    currentNode = null;
                    updateCurrentNode();
                    updateCurrentList();
                }
            })

            // 可能的initial node
            if (withNode) {
                let values;
                if (!nodeValue || nodeValue.trim() === "") {
                    values = ["undefined"];
                } else {
                    values = nodeValue.trim().split(/\s+/);
                }
    
                for (let val of values) {
                    const node = new SLLNode(val, this);
                    this.nodes.push(node);
                    container.appendChild(node.renderDOM(true));
                }
            }

            // end
            const tail = document.createElement("div");
            tail.className = "node-container";
            tail.innerHTML = `
                <div class="node end">
                    <div class="prev-pointer"></div>
                    <div class="data"></div>
                    <div class="next-pointer">
                        <div class="null">Null</div>
                    </div>
                </div>`;
            container.appendChild(tail);

            this.dom = container;
            return container;
        }

        // 插入节点
        async insertAt(index, value, animate = false) {
            if (index < 0 || index > this.nodes.length) return null;
            const node = new SLLNode(value ?? "undefined", this);

            const nodeDom = node.renderDOM(true);
            const tail = this.dom.querySelector(".node.end").parentNode;

            if (index === this.nodes.length) {
                this.dom.insertBefore(nodeDom, tail);
            } else {
                this.dom.insertBefore(nodeDom, this.nodes[index].dom.parentNode);
            }
            this.nodes.splice(index, 0, node);

            lastNode = currentNode;
            currentNode = node;
            updateCurrentNode();

            if (animate) {
                nodeDom.style.opacity = "0";
                nodeDom.classList.add("toEnter");
                await new Promise(r => requestAnimationFrame(r));
                await this.wait(50);
                nodeDom.classList.remove("toEnter");
                await this.wait(100);
                nodeDom.style.opacity = "";
            }
            return node;
        }

        // 删除节点
        async deleteAt(index, animate = true) {
            if (index < 0 || index >= this.nodes.length) return;
            const node = this.nodes[index];
            this.nodes.splice(index, 1);
            const nodeDom = node.dom.parentNode;

            if (currentNode = node) {
                lastNode = currentNode;
                currentNode = null;
                updateCurrentNode();
            }
    
            if (animate) {
                nodeDom.style.opacity = "0";
                await this.wait(100);
                nodeDom.classList.add("toEnter");
                await this.wait(500);
            }

            nodeDom.remove();
        }

        // 查找节点
        find(value, startIndex = 0, circular = false) {
            if (startIndex == this.nodes.length && circular) { return this.find(value, 0) }
            if (startIndex < 0 || startIndex >= this.nodes.length) {
                alert('Node not found')
                return null;
            }
            for (let i = startIndex; i < this.nodes.length; i++) {
                if (this.nodes[i].value === value) {
                    let node = this.nodes[i];
                    lastNode = currentNode;
                    currentNode = node;
                    updateCurrentNode();
                    return { node: this.nodes[i], index: i };
                }
            }
            if (circular) {
                for (let i = 0; i < startIndex; i++) {
                    if (this.nodes[i].value === value) {
                        let node = this.nodes[i];
                        lastNode = currentNode;
                        currentNode = node;
                        updateCurrentNode();
                        return { node: this.nodes[i], index: i };
                    }
                }
            }
            alert('Node not found')
            return null;
        }

        wait(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }

    /* 单向链表节点 */
    class SLLNode {
        constructor(value, listRef = null) {
            this.value = value;
            this.dom = null;
            this.wrapper = null;
            this.list = listRef;
        }

        getIndex() {
            const list = this.list;
            if (!list) return -1;
            const index = list.nodes.indexOf(this);
            return index;
        }

        renderDOM(init = false) {
            const wrapper = document.createElement("div");
            wrapper.className = "node-container";
            wrapper.innerHTML = `
                <div class="node">
                    <div class="prev-pointer">${svgHtml}</div>
                    <div class="data">${this.value}</div>
                    <div class="next-pointer">${svgHtml}${circularSvgHtml}</div>
                </div>`;
            const node = wrapper.querySelector(".node");
            this.dom = node;
            this.wrapper = wrapper;

            /* 在这里绑定点击事件 */
            node.addEventListener('click', () => {
                if (currentNode !== this) {
                    lastNode = currentNode;
                    currentNode = this;
                    updateCurrentNode();
                }
                if (currentList !== this.list) {
                    lastList = currentList;
                    currentList = this.list;
                    updateCurrentList();
                }
            })

            return wrapper;
        }
    }

    let listManager = new LinkedListManager(canvas);

    let createWithInitial = false;
    nodeSwitch.addEventListener('click', () => { createWithInitial = !createWithInitial });
    newListButton.addEventListener('click', () => {
        let listName = newListGen.value.trim();
        let nodeValue = createWithInitial ? newNodeGen.value.trim() : '';
        listManager.createList(listName, createWithInitial, nodeValue);
    })

    let nodeValueSubmit = $('.submit', nodeValueRow);
    nodeValueSubmit.addEventListener('click', () => {
        if (currentNode) {
            currentNode.value = nodeValue.value;
            currentNode.dom.querySelector('.data').innerHTML = `${currentNode.value}`;
        }
    })

    let listNameSubmit = $('.submit', listNameRow);
    function resetListName(list, name) {
        if (!listManager.lists[list.name]) return;
        listManager.lists[''] = listManager.lists[list.name];
        delete listManager.lists[list.name];
        let newName = listManager.generateName(name);
        listManager.lists[newName] = listManager.lists[''];
        list.name = newName;
        list.headnode.querySelector('.list-name').innerHTML = `${newName}`;
    }
    function resetListNameRow(name) {
        listNameRow.dataset.original = name;
        listName.value = name;
    }
    listNameSubmit.addEventListener('click', () => {
        if (currentList) {
            let name = listName.value;
            resetListName(currentList, name);
            name = currentList.name;
            resetListNameRow(name);
        }
    })

    let listDelete = $('.delete .list-delete', listPanel);
    listDelete.addEventListener('click', () => {
        listManager.deleteList(currentList.name);
    })

    let nodeDelete = $('.delete .node-delete', nodePanel);
    nodeDelete.addEventListener('click', () => {
        const list = currentNode.list;
        const index = list.nodes.indexOf(currentNode);
        list.deleteAt(index);
    })

    let appendValue = $('.add-node .gen', listPanel);
    let appendAtTail = $('.append-buttons1 .at-tail', listPanel);
    let appendAtHead = $('.append-buttons1 .at-head', listPanel);
    appendAtTail.addEventListener('click', () => {
        const list = currentList;
        const tailIndex = list.nodes.length;
        let value = appendValue.value.trim();
        value = value ? value : 'undefined';
        list.insertAt(tailIndex, value, true);
    })
    appendAtHead.addEventListener('click', () => {
        const list = currentList;
        let value = appendValue.value.trim();
        value = value ? value : 'undefined';
        list.insertAt(0, value, true);
    })
    let appendIndex = $('.append-buttons2 .index-input', listPanel);
    let appendAtIndex = $('.append-buttons2 .at-index', listPanel);
    appendAtIndex.addEventListener('click', () => {
        if (!appendIndex.value) { 
            alert('index value cannot be void');
            return;
        }
        let index = appendIndex.value;
        let list = currentList;
        if (index < 0 || index > list.nodes.length) {
            alert('error: index out of range');
            return;
        }
        let value = appendValue.value.trim();
        value = value ? value : 'undefined';
        list.insertAt(index, value, true);
    })

    let removeAtTail = $('.remove-buttons1 .from-tail', listPanel);
    let removeAtHead = $('.remove-buttons1 .from-head', listPanel);
    removeAtTail.addEventListener('click', () => {
        const list = currentList;
        const tailIndex = list.nodes.length - 1;
        list.deleteAt(tailIndex, true);
    })
    removeAtHead.addEventListener('click', () => {
        const list = currentList;
        list.deleteAt(0, true);
    })
    let removeIndex = $('.remove-buttons2 .index-input', listPanel);
    let removeAtIndex = $('.remove-buttons2 .from-index', listPanel);
    removeAtIndex.addEventListener('click', () => {
        if (!removeIndex.value) { 
            alert('index value cannot be void');
            return;
        }
        let index = removeIndex.value;
        let list = currentList;
        if (index < 0 || index >= list.nodes.length) {
            alert('error: index out of range');
            return;
        }
        list.deleteAt(index, true);
    })

    let searchValue = $('.search-node .gen', listPanel);
    let searchFromHead = $('.search-buttons .from-head', listPanel);
    let searchFromCurrent = $('.search-buttons .from-current', listPanel);
    searchFromHead.addEventListener('click', () => {
        let value = searchValue.value ? searchValue.value : 'undefined';
        let list = currentList;
        list.find(value);
    })
    searchFromCurrent.addEventListener('click', () => {
        let value = searchValue.value ? searchValue.value : 'undefined';
        let list = currentList;
        let node = currentNode;
        let index = node ? list.nodes.indexOf(node) + 1 : 0;
        list.find(value, index, subQues === 'circular-linked');
    })
}