function bindQues2Events() {
    console.log('binding Ques2Events');
    document.title = "数据结构课程设计-综合应用";

    const mainArea = document.querySelector('.main-area.question2-main-area');
    const sidebar = mainArea.querySelector('.sidebar');
    const mainContent = mainArea.querySelector('.main-content');

    const $ = (sel, root = mainContent) => root.querySelector(sel);
    const $$ = (sel, root = mainContent) => root.querySelectorAll(sel);
    const config = {
        genIntervalMs: 5000,   // 每隔多少ms产生一次病人批次（初始 5s）
        genBatchSize: 5,       // 每批产生多少人（初始 5人）
        doctorTimeRangeSec: [4, 8], // 医生诊断时间范围（秒）
        needUltrasoundProb: 0.30,   // 需B超的概率（0-1）
        usTimeRangeSec: [4, 6],     // B超检查时间范围（秒）
    };
    const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const randFloat = (min, max) => Math.random() * (max - min) + min;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    let panel = $('.panel', mainContent);
    let canvas = $('.canvas', mainContent);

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
    function loadPstate2() {
        console.log('loading pstate2');
        loading = true;
        loadPartialHTML('./pstate.html', '.pstate2')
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
    function removePstate2() {
        console.log('removing pstate2');
        loading = true;
        const pstatePage = mainContent.querySelector('.pstate-page');
        if (!pstatePage) {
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
    let stateButton = $('.state-button-container .slide-button-container', sidebar);
    stateButton.addEventListener('click', () => {
        if (!stateButton.classList.contains('active')) {
            if (!loading) {
                stateButton.classList.add('active');
                loadPstate2();
            }
        } else {
            if (!loading) {
                stateButton.classList.remove('active');
                removePstate2();
            }
        }
    });


    /* 病人类 */
    class Patient {
        constructor(hangNo) {
            this.hangNo = hangNo; // 唯一挂号号码
            // 在生成时确定以下属性（秒）
            this.doctorTime = randFloat(...config.doctorTimeRangeSec);
            this.needUltrasound = Math.random() < config.needUltrasoundProb;
            this.usTime = this.needUltrasound ? randFloat(...config.usTimeRangeSec) : 0;

            // 状态记录
            this.completed = false;
            this.completedInfo = null; // {deptId, doctorId, timeTakenSec, finishedAt: Date}
        }
        reconstruct() {
            this.doctorTime = randFloat(...config.doctorTimeRangeSec);
            this.usTime = this.needUltrasound ? randFloat(...config.usTimeRangeSec) : 0;
        }
    }

    /* Doctor / Machine类 */
    class Worker {
        constructor(id, kind, parentDeptId) {
            this.id = id;
            this.kind = kind; // 'doctor' 或 'usMachine'
            this.parentDeptId = parentDeptId; // 所属科室号 (B超室为16)
            this.queue = []; // 等待队列：Patient[]
            this.completed = []; // 已看完：{patient, timeTakenSec}
            this.busy = false;
            this._currentTimeout = null;
        }

        enqueue(patient) {
            this.queue.push(patient);
            Hospital.ui.enqueueIntoDOM(this.parentDeptId, this.id, patient.hangNo);
        }

        dequeueVisualRemove(hangNo) {
            Hospital.ui.removeFromDOM(this.parentDeptId, this.id, hangNo);
        }

        // 开始处理下一个（如果有）——由Hospital统一触发循环以便支持暂停
        tryProcess() {
            if (this.busy) return;
            if (this.queue.length === 0) return;
            if (Hospital.paused) return;
            if ((this.kind == 'doctor' && Hospital.doctPaused) || (this.kind == 'usMachine' && Hospital.ultraPaused)) return;

            const patient = this.queue[0]; // index 0 是正在等候并将被处理的第一个
            // mark busy
            this.busy = true;

            // 从队列DOM中先添加动画（先不移除 DOM，等结束时再移除）
            Hospital.ui.markProcessing(this.parentDeptId, this.id, patient.hangNo);

            const timeSec = this.kind === 'doctor' ? patient.doctorTime : patient.usTime;
            // setTimeout 模拟处理
            this._currentTimeout = setTimeout(() => {
                // 完成
                this.queue.shift(); // 真正从数组中移除
                // 视觉移除（先加 .toEnter 然后300ms后删除）
                this.dequeueVisualRemove(patient.hangNo);

                // 记录已完成（医生记录完成诊断，B超记录完成检查）
                this.completed.push({ patient, timeTakenSec: timeSec });

                // 医生完成后决定接下来的流转
                if (this.kind === 'doctor') {
                    // 记录完成信息
                    patient.completedInfo = {
                        deptId: this.parentDeptId,
                        doctorId: this.id,
                        timeTakenSec: timeSec,
                        finishedAt: new Date()
                    };

                    if (patient.needUltrasound) {
                        // 将其推入 B 超室（dept 16）队列：选最短的机器队列
                        Hospital.enqueueToUltrasound(patient);
                    } else {
                        // 完成整个流程
                        patient.completed = true;
                    }
                } else {
                    // B超完成：标记病人已完成（保留所看科室/医生信息已在doctor阶段记录）
                    patient.completed = true;
                }

                this.busy = false;
                this._currentTimeout = null;

                // 更新界面统计
                let updateList = currentDeptID == this.id;
                Hospital.ui.updateAllDisplays(updateList);

                // 尝试立即处理下一个（不等待下一轮）
                this.tryProcess();
            }, Math.round(timeSec * 1000));
        }

        pause() {
            if (this._currentTimeout) {
                clearTimeout(this._currentTimeout);
                this._currentTimeout = null;
                this.busy = false;
            }
        }

        reconstruct() {
            this.queue.forEach( patient => {
                patient.reconstruct();
            } )
        }

        reset() {
            if (this._currentTimeout) {
                clearTimeout(this._currentTimeout);
                this._currentTimeout = null;
            }
            this.queue = [];
            this.completed = [];
            this.busy = false;
        }

        getPendingHangNos() { return this.queue.map(p => p.hangNo); }
        getCompletedList() { return this.completed.map(c => ({ hangNo: c.patient.hangNo, timeTakenSec: c.timeTakenSec })); }
    }

    /* Department类 */
    class Department {
        constructor(id, isUltrasound = false) {
            this.id = id;
            this.isUltrasound = !!isUltrasound;
            // 3 workers labeled 'A','B','C'
            this.workers = ['A', 'B', 'C'].map(label => new Worker(label, isUltrasound ? 'usMachine' : 'doctor', id));
        }

        // 返回最短队列的 worker
        getShortestWorker() {
            let best = this.workers[0];
            for (const w of this.workers) {
                if (w.queue.length < best.queue.length) best = w;
            }
            return best;
        }

        reset() {
            this.workers.forEach(w => w.reset());
        }

        // counts
        getPendingCount() {
            return this.workers.reduce((s, w) => s + w.queue.length, 0);
        }
        getCompletedCount() {
            return this.workers.reduce((s, w) => s + w.completed.length, 0);
        }
    }

    /* Hospital单例 */
    const Hospital = {
        departments: new Map(), // deptId -> Department
        nextHangNo: 1,
        patientIndex: new Map(), // hangNo -> Patient
        generatorTimer: null,
        paused: false,
        generating: false,
        patientPaused: false,
        doctPaused: false,
        ultraPaused: false,

        // UI glue (populated later)
        ui: {
            // 以下方法由 Hospital 调用，ui 实现 DOM 修改
            enqueueIntoDOM(deptId, workerId, hangNo) { },
            removeFromDOM(deptId, workerId, hangNo) { },
            markProcessing(deptId, workerId, hangNo) { },
            updateAllDisplays() { },
        },

        init() {
            // create departments 1..15 (普通科) and 16 as ultrasound
            for (let i = 1; i <= 15; i++) {
                this.departments.set(i, new Department(i, false));
            }
            this.departments.set(16, new Department(16, true));
        },

        // Start/stop generator
        startGenerating() {
            if (this.generatorTimer) return;
            this.generating = true;
            this.generatorTimer = setInterval(() => this._generateBatch(), config.genIntervalMs);
            // generate immediately one batch on start
            this._generateBatch();
        },

        stopGenerating() {
            if (!this.generatorTimer) return;
            clearInterval(this.generatorTimer);
            this.generatorTimer = null;
            this.generating = false;
        },

        _generateBatch() {
            if (this.paused || this.patientPaused) return; // 如果处于暂停，不创建新的病人
            const n = config.genBatchSize;
            for (let i = 0; i < n; i++) {
                const p = new Patient(this.nextHangNo++);
                this.patientIndex.set(p.hangNo, p);
                // 随机分配 1..15 各科室，均匀概率
                const deptId = randInt(1, 15);
                const dept = this.departments.get(deptId);

                // 找到该科室最短的医生队列并加入
                const worker = dept.getShortestWorker();
                worker.enqueue(p);
            }
            this.ui.updateAllDisplays();
        },

        // Enqueue to ultrasound (dept 16)
        enqueueToUltrasound(patient) {
            const usDept = this.departments.get(16);
            const worker = usDept.getShortestWorker();
            worker.enqueue(patient);
        },

        // Pause/resume processes
        pauseAll() {
            this.paused = true;
            // pause workers' timers (will cancel current timeout)
            for (const dept of this.departments.values()) {
                for (const w of dept.workers) {
                    w.pause();
                }
            }
        },
        resumeAll() {
            this.paused = false;
            // after unpausing, immediately try to process for all workers
            for (const dept of this.departments.values()) {
                for (const w of dept.workers) {
                    w.tryProcess();
                }
            }
        },
        pauseDoct() {
            this.doctPaused = true;
            for (const [id, dept] of this.departments.entries()) {
                if (id == 16) continue;
                for (const w of dept.workers) {
                    w.pause();
                }
            }
        },
        resumeDoct() {
            this.doctPaused = false;
            for (const [id, dept] of this.departments.entries()) {
                if (id == 16) continue;
                for (const w of dept.workers) {
                    w.reconstruct();
                    w.tryProcess();
                }
            }
        },
        pauseUltra() {
            this.ultraPaused = true;
            const ultrasound = this.departments.get(16);
            if (ultrasound) {
                for (const w of ultrasound.workers) {
                    w.pause();
                }
            }
        },
        resumeUltra() {
            this.ultraPaused = false;
            const ultrasound = this.departments.get(16);
            if (ultrasound) {
                for (const w of ultrasound.workers) {
                    w.reconstruct();
                    w.tryProcess();
                }
            }
        },

        // Reset hospital to initial state and re-render departments
        resetAll() {
            // stop generator
            this.stopGenerating();
            // clear patient store
            this.patientIndex.clear();
            this.nextHangNo = 1;
            // clear departments' queues and completed
            for (const dept of this.departments.values()) dept.reset();
            // DOM reset: re-render departments (user provided renderDepartments)
            renderCanvas();
            // re-bind UI (UI methods rely on DOM presence)
            bindUIHelpers();
            currentDeptID = null;
            currentDeptDom = null;
            searchResult.innerHTML = `no search result`
            numValue.value = ''
            this.ui.updateAllDisplays();
        },

        // Monitoring / API methods
        // 所有普通科室(不含16)以及B超室当前 总已诊人数 与 待诊人数
        getTotals() {
            let totalCompletedNormal = 0;
            let totalPendingNormal = 0;
            for (let i = 1; i <= 15; i++) {
                const d = this.departments.get(i);
                totalCompletedNormal += d.getCompletedCount();
                totalPendingNormal += d.getPendingCount();
            }
            const usDept = this.departments.get(16);
            const usCompleted = usDept.getCompletedCount();
            const usPending = usDept.getPendingCount();
            return {
                normal: { completed: totalCompletedNormal, pending: totalPendingNormal },
                ultrasound: { completed: usCompleted, pending: usPending },
            };
        },

        // 单个科室（deptId）当前已诊/待诊
        getDeptCounts(deptId) {
            const dept = this.departments.get(deptId);
            if (!dept) return { completed: 0, pending: 0 };
            return { completed: dept.getCompletedCount(), pending: dept.getPendingCount() };
        },

        // 指定科室中某个医生或B超机的已诊与待诊列表
        // doctorId is 'A'/'B'/'C'
        getWorkerLists(deptId, workerId) {
            const dept = this.departments.get(deptId);
            if (!dept) return { pending: [], completed: [] };
            const worker = dept.workers.find(w => w.id === workerId);
            if (!worker) return { pending: [], completed: [] };
            return {
                pending: worker.getPendingHangNos(),
                completed: worker.getCompletedList()
            };
        },

        // 根据挂号查询状态字符串
        getPatientStatusString(hangNo) {
            const patient = this.patientIndex.get(hangNo);
            if (!patient) return 'no search result';
            if (patient.completed) {
                const info = patient.completedInfo || {};
                const deptStr = info.deptId ? info.deptId : 'unknown';
                const doctorStr = info.doctorId ? info.doctorId : 'unknown';
                const timeStr = info.timeTakenSec ? info.timeTakenSec.toFixed(1) + 's' : 'unknown';
                return `已完成  ${deptStr}号科室  ${doctorStr}医生  诊断用时${timeStr}`;
            }
            // 未完成，检查是否在部门的某个 worker 的队列中
            for (const [deptId, dept] of this.departments.entries()) {
                for (const w of dept.workers) {
                    const idx = w.queue.findIndex(p => p.hangNo === hangNo);
                    if (idx >= 0) {
                        if (deptId === 16) {
                            return `B超室  ${w.id}号机  当前第${idx}位`;
                        } else {
                            return `${deptId}号科室  ${w.id}医生  当前第${idx}位`;
                        }
                    }
                }
            }
            // 如果找不到，返回 no search result
            return 'no search result';
        },

        // 触发所有 workers 尝试处理（用于 resume 和定时轮询）
        tryAllWorkers() {
            for (const dept of this.departments.values()) {
                for (const w of dept.workers) {
                    w.tryProcess();
                }
            }
        }
    };

    // UI 绑定与更新
    let currentDeptID = null;
    let currentDeptDom = null;
    let currentDoct = 'A';
    let currentContent = 'pending';
    let numSearch = $('.num-search-container', panel);
    let numValue = $('.num-input', numSearch);
    let searchResult = $('.result', numSearch);
    console.log(searchResult)
    function bindUIHelpers() {
        canvas = $('.canvas', mainContent);
        panel = $('.panel', mainContent);
        let totalNormalCompleted = $('.labelValuePair.normal .value.completed', panel);
        let totalNormalPending = $('.labelValuePair.normal .value.pending', panel);
        let totalUltrasoundCompleted = $('.labelValuePair.ultrasound .value.completed', panel);
        let totalUltrasoundPending = $('.labelValuePair.ultrasound .value.pending', panel);
        let currentDeptName = $('.labelValuePair.currentDeptName .value', panel);
        let currentCompleted = $('.labelValuePair.currentValue .value.completed', panel);
        let currentPending = $('.labelValuePair.currentValue .value.pending', panel);
        let patientListElem = $('.patient-list', panel);

        // 按照 deptId 和 workerId 获取对应列表dom
        function findQueueContainer(deptId, workerId) {
            if (!canvas) return null;
            const container = canvas.querySelector(`.dept-container[data-source="${deptId}"]`);
            if (!container) return null;
            return container.querySelector(`.dept-queue .queue[data-source="${workerId.toLowerCase()}"]`);
        }

        // 可视化将病人节点插入对应列表
        Hospital.ui.enqueueIntoDOM = (deptId, workerId, hangNo) => {
            const qc = findQueueContainer(deptId, workerId);
            if (!qc) return;
            const div = document.createElement('div');
            div.className = 'patient toEnter';
            div.textContent = hangNo;
            qc.appendChild(div);
            requestAnimationFrame(() => div.classList.remove('toEnter'));
        };

        // 可视化将病人节点移出对应列表
        Hospital.ui.removeFromDOM = (deptId, workerId, hangNo) => {
            const qc = findQueueContainer(deptId, workerId);
            if (!qc) return;
            const node = Array.from(qc.children).find(ch => ch.classList.contains('patient') && ch.textContent == hangNo);
            if (!node) return;
            node.classList.add('toEnter');
            setTimeout(() => {
                if (node.parentNode) node.parentNode.removeChild(node);
            }, 300);
        };

        // markProcessing: (可用于给正在处理的病人一些样式 .processing)
        Hospital.ui.markProcessing = (deptId, workerId, hangNo) => {
            const qc = findQueueContainer(deptId, workerId);
            if (!qc) return;
            const node = Array.from(qc.children).find(ch => ch.classList.contains('patient') && ch.textContent == hangNo);
            if (!node) return;
            node.classList.add('processing');
        };

        // 更新所有显示：totalValue、currentValue、patientList 等
        Hospital.ui.updateAllDisplays = (updateList = true) => {
            // totalValue
            const totals = Hospital.getTotals();
            totalNormalCompleted.innerHTML = `${totals.normal.completed}`;
            totalNormalPending.innerHTML = `${totals.normal.pending}`;
            totalUltrasoundCompleted.innerHTML = `${totals.ultrasound.completed}`;
            totalUltrasoundPending.innerHTML = `${totals.ultrasound.pending}`;

            // currentName
            if (currentDeptID === null) {
                currentDeptName.innerHTML = `undefined`;
            } else if (currentDeptID == 16) {
                currentDeptName.innerHTML = `B超室`;
            } else {
                currentDeptName.innerHTML = `${currentDeptID}号科室`;
            }

            // currentValue
            if (currentDeptID === null) {
                currentCompleted.textContent = '0';
                currentPending.textContent = '0';
            } else {
                const counts = Hospital.getDeptCounts(Number(currentDeptID));
                currentCompleted.textContent = `${counts.completed}`;
                currentPending.textContent = `${counts.pending}`;
            }

            // patientList
            if (updateList) {
                if (currentDeptID === null || currentDoct === null) {
                    patientListElem.innerHTML = '';
                } else {
                    const lists = Hospital.getWorkerLists(Number(currentDeptID), currentDoct);
                    const pendingHtml = lists.pending.map(h => `<div>${h}</div>`).join('') || '';
                    // completed list entries: "<div>${挂号码}  ${诊断用时}</div>"
                    const completedHtml = lists.completed.map(c => `<div>${c.hangNo}  ${c.timeTakenSec.toFixed(1)}s</div>`).join('') || '';
                    // expose these two strings as variables for external modification if needed (attached to ui)
                    Hospital.ui._lastPendingHtml = pendingHtml;
                    Hospital.ui._lastCompletedHtml = completedHtml;
                    if (currentContent == 'pending') { patientListElem.innerHTML = pendingHtml }
                    else if (currentContent == 'completed') { patientListElem.innerHTML = completedHtml }
                }
            }
        };
    }
    
    /* 载入canvas */
    function renderCanvas() {
        if (!canvas) return;
        canvas.style.transition = 'opacity 0s';
        canvas.style.opacity = '0';
        requestAnimationFrame(() => { canvas.style.transition = '' })
        let html = "";

        for (let i = 1; i <= 16; i++) {
            const isUltrasound = i === 16;
            const deptName = isUltrasound ? '<div>B</div>超室' : `<div>${i}</div>号科室`;

            html += `
                <div class="dept-container" data-source="${i}">
                    <div class="dept-name">${deptName}</div>
                    <div class="dept-queue">
                        <div class="queue" data-source="a"><div class="label">A</div></div>
                        <div class="queue" data-source="b"><div class="label">B</div></div>
                        <div class="queue" data-source="c"><div class="label">C</div></div>
                    </div>
                </div>
            `;
        }

        canvas.innerHTML = html;
        let allDepts = $$('.dept-container', canvas);
        allDepts.forEach(dept => {
            dept.addEventListener('click', () => {
                if (currentDeptDom !== dept) {
                    if(currentDeptDom) currentDeptDom.classList.remove('em');
                    currentDeptID = Number(dept.dataset.source);
                    requestAnimationFrame(() => {
                        currentDeptDom = dept;
                        dept.classList.add('em');
                        Hospital.ui.updateAllDisplays(true);
                    })
                }
            })
        })
        setTimeout(() => {
            canvas.style.opacity = '1';
        }, 100);
    }

    /* 绑定控制按钮 */
    function bindControls() {
        let selectContainer = $('.select-container', panel);
        let allSelectItems = $$('.select-item', selectContainer);
        let contentSwitchContainer = $('.content-switch-container', panel);
        let contentSwitchButton = $('.content-switch-button', contentSwitchContainer);
        contentSwitchButton.addEventListener('click', () => {
            contentSwitchContainer.classList.toggle('switched');
            if (contentSwitchContainer.classList.contains('switched')) { currentContent = 'completed'; }
            else { currentContent = 'pending'; }
            Hospital.ui.updateAllDisplays(true);
        })
        allSelectItems.forEach(selectItem => {
            selectItem.addEventListener('click', () => {
                if (!selectItem.classList.contains('active')) {
                    allSelectItems.forEach(si => { si.classList.remove('active') })
                    selectItem.classList.add('active');
                    currentDoct = selectItem.dataset.source == 'a' ? 'A' : selectItem.dataset.source == 'b' ? 'B' : 'C';
                    Hospital.ui.updateAllDisplays(true);
                }
            })
        })

        let effectCtrl = $('.effectCtrl-content', sidebar);
        let switchButton = $('.patient-switch-button', effectCtrl);
        let pauseButton = $('.patient-pause-button', effectCtrl);
        let resetButton = $('.patient-reset-button', effectCtrl);
        switchButton.addEventListener('click', () => {
            if (Hospital.paused) { pauseButton.click() }
            if (!Hospital.generating) {
                Hospital.startGenerating();
                console.log('开始产生病人');
            } else {
                Hospital.stopGenerating();
                console.log('停止产生病人');
            }
            switchButton.classList.toggle('lit');
        })
        pauseButton.addEventListener('click', () => {
            if (!Hospital.paused) {
                Hospital.pauseAll();
                console.log('暂停');
            } else {
                Hospital.resumeAll();
                console.log('恢复');
            }
            pauseButton.classList.toggle('pause');
        })
        resetButton.addEventListener('click', () => {
            switchButton.classList.remove('lit');
            pauseButton.classList.toggle('remove');
            Hospital.resetAll();
        })

        let patientRate = $('.patient-rate .rate-regulator', sidebar);
        let patientPeople = $('.people', patientRate);
        let patientSeconds = $('.seconds', patientRate);
        let allPatientRateNodes = $$('.rate-node', patientRate);
        allPatientRateNodes.forEach(node => {
            node.addEventListener('click', () => {
                if (!node.classList.contains('active')) {
                    allPatientRateNodes.forEach(n => { n.classList.remove('active') });
                    node.classList.add('active');
                    const index = Array.from(allPatientRateNodes).indexOf(node);
                    if (index === 0) {
                        patientPeople.innerHTML = `0`
                        patientSeconds.innerHTML = `n`
                        Hospital.patientPaused = true
                    } else if (index === 1) {
                        patientPeople.innerHTML = `2`
                        patientSeconds.innerHTML = `5`
                        config.genBatchSize = 2
                        Hospital.patientPaused = false
                    } else if (index === 2) {
                        patientPeople.innerHTML = `5`
                        patientSeconds.innerHTML = `5`
                        config.genBatchSize = 5
                        Hospital.patientPaused = false
                    } else if (index === 3) {
                        patientPeople.innerHTML = `10`
                        patientSeconds.innerHTML = `5`
                        config.genBatchSize = 10
                        Hospital.patientPaused = false
                    } else if (index === 4) {
                        patientPeople.innerHTML = `20`
                        patientSeconds.innerHTML = `5`
                        config.genBatchSize = 20
                        Hospital.patientPaused = false
                    }
                }
            })
        })

        let consultationRate = $('.consultation-rate .rate-regulator', sidebar);
        let consultationPeople = $('.people', consultationRate);
        let consultationSeconds = $('.seconds', consultationRate);
        let allConsultationRateNodes = $$('.rate-node', consultationRate);
        allConsultationRateNodes.forEach(node => {
            node.addEventListener('click', () => {
                if (!node.classList.contains('active')) {
                    allConsultationRateNodes.forEach(n => { n.classList.remove('active') });
                    node.classList.add('active');
                    const index = Array.from(allConsultationRateNodes).indexOf(node);
                    if (index === 0) {
                        consultationPeople.innerHTML = `0`
                        consultationSeconds.innerHTML = `n`
                        Hospital.pauseDoct()
                    } else if (index === 1) {
                        consultationPeople.innerHTML = `1`
                        consultationSeconds.innerHTML = `8-16`
                        config.doctorTimeRangeSec = [8, 16]
                        if (Hospital.doctPaused) { Hospital.resumeDoct() }
                    } else if (index === 2) {
                        consultationPeople.innerHTML = `1`
                        consultationSeconds.innerHTML = `4-8`
                        config.doctorTimeRangeSec = [4, 8]
                        if (Hospital.doctPaused) { Hospital.resumeDoct() }
                    } else if (index === 3) {
                        consultationPeople.innerHTML = `1`
                        consultationSeconds.innerHTML = `2-4`
                        config.doctorTimeRangeSec = [2, 4]
                        if (Hospital.doctPaused) { Hospital.resumeDoct() }
                    }
                }
            })
        })

        let ultrasonographyRate = $('.ultrasonography-rate .rate-regulator', sidebar);
        let ultrasonographyPeople = $('.people', ultrasonographyRate);
        let ultrasonographySeconds = $('.seconds', ultrasonographyRate);
        let allUltrasonographyRateNodes = $$('.rate-node', ultrasonographyRate);
        allUltrasonographyRateNodes.forEach(node => {
            node.addEventListener('click', () => {
                if (!node.classList.contains('active')) {
                    allUltrasonographyRateNodes.forEach(n => { n.classList.remove('active') });
                    node.classList.add('active');
                    const index = Array.from(allUltrasonographyRateNodes).indexOf(node);
                    if (index === 0) {
                        ultrasonographyPeople.innerHTML = `0`
                        ultrasonographySeconds.innerHTML = `n`
                        Hospital.pauseUltra()
                    } else if (index === 1) {
                        ultrasonographyPeople.innerHTML = `1`
                        ultrasonographySeconds.innerHTML = `8-12`
                        config.usTimeRangeSec = [8, 12]
                        if (Hospital.ultraPaused) { Hospital.resumeUltra() }
                    } else if (index === 2) {
                        ultrasonographyPeople.innerHTML = `1`
                        ultrasonographySeconds.innerHTML = `4-6`
                        config.usTimeRangeSec = [4, 6]
                        if (Hospital.ultraPaused) { Hospital.resumeUltra() }
                    } else if (index === 3) {
                        ultrasonographyPeople.innerHTML = `1`
                        ultrasonographySeconds.innerHTML = `2-3`
                        config.usTimeRangeSec = [2, 3]
                        if (Hospital.ultraPaused) { Hospital.resumeUltra() }
                    }
                }
            })
        })

        let ultrasonographyProb = $('.ultrasonography-prob .rate-regulator', sidebar);
        let ultrasonographyProbility = $('.probility', ultrasonographyProb);
        let allUltrasonographyProbNodes = $$('.rate-node', ultrasonographyProb);
        allUltrasonographyProbNodes.forEach(node => {
            node.addEventListener('click', () => {
                if (!node.classList.contains('active')) {
                    allUltrasonographyProbNodes.forEach(n => { n.classList.remove('active') });
                    node.classList.add('active');
                    const index = Array.from(allUltrasonographyProbNodes).indexOf(node);
                    if (index === 0) {
                        ultrasonographyProbility.innerHTML = `0`
                        config.needUltrasoundProb = 0
                    } else if (index === 1) {
                        ultrasonographyProbility.innerHTML = `15`
                        config.needUltrasoundProb = 0.15
                    } else if (index === 2) {
                        ultrasonographyProbility.innerHTML = `30`
                        config.needUltrasoundProb = 0.30
                    } else if (index === 3) {
                        ultrasonographyProbility.innerHTML = `60`
                        config.needUltrasoundProb = 0.60
                    }
                }
            })
        })
        
        let searchButton = $('.search-button', numSearch);
        searchButton.addEventListener('click', () => {
            let result;
            if (!numValue.value) { result = `no search result` }
            else { result = Hospital.getPatientStatusString(Number(numValue.value)) }
            searchResult.innerHTML = `${result}`
        })
    }


    /* 控制面板收缩 */
    let dragButton = $('.drag-button', panel);
    dragButton.addEventListener('click', () => {
        panel.classList.toggle('dragged');
    })


    /* 启动时周期调度器 */
    let driverInterval = null;
    function startDriverLoop() {
        if (driverInterval) return;
        driverInterval = setInterval(() => {
            if (!Hospital.paused) {
                Hospital.tryAllWorkers();
                Hospital.ui.updateAllDisplays();
            }
        }, 200);
    }
    function stopDriverLoop() {
        if (driverInterval) clearInterval(driverInterval);
        driverInterval = null;
    }

    /* 初始化函数 */
    function startHospitalApp() {
        Hospital.init();
        renderCanvas();
        // 绑定 UI helpers（依赖 DOM）
        bindUIHelpers();
        // 绑定控制按钮
        bindControls();
        // 启动驱动轮询
        startDriverLoop();
        // 初始化显示
        Hospital.ui.updateAllDisplays();
    }
    startHospitalApp();
}