function bindDocumentationEvents() {
    console.log('binding DocumentationEvents');
    document.title = "数据结构课程设计-说明文档";

    const rainStage = document.querySelector('.rain-stage');
    const rainMask = document.querySelector('.rain-mask');
    const rainButton = document.querySelector('.rain-switch-button');
    const clearButton = document.querySelector('.rain-clear-button');
    const pauseButton = document.querySelector('.rain-pause-button');
    const pourButton = document.querySelector('.rain-pour-button')

    let running = false;
    let paused = false;
    let clearing = false;
    let pouring = false;
    let drops = [];
    let ripples = [];
    let loop = { lastTime: performance.now() };

    let ctrlMenuFold = false;
    let dropDistance = 146;
    let createFrequency = 400;

    function createGradientSampler(width = 300, stops = []) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        stops.forEach(([pos, color]) => gradient.addColorStop(pos, color));
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, 1);

        return function getRandomColor() {
            const x = Math.floor(Math.random() * width);
            const pixel = ctx.getImageData(x, 0, 1, 1).data;
            return `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
        };
    }

    const getColorFromGradient = createGradientSampler(300, [
        [0, '#ffea00'],
        [0.5, '#04f972'],
        [0.85, '#0161fc'],
        [1, '#014cfc']
    ]);
    const getColorFromGradient_dark = createGradientSampler(300, [
        [0, '#ffff00ff'],
        [0.2, '#56d3e5'],
        [0.4, '#5ed1ff'],
        [0.75, '#579cec'],
        [1, '#0044fd']
    ]);

    /* 生成液滴 */
    function createDrop() {
        const size = 20 + Math.random() * 15;
        const color = document.body.classList.contains('dark')
                    ? getColorFromGradient_dark()
                    : getColorFromGradient();
        const x = 15 + Math.random() * (rainStage.clientWidth - size - 30);
        const seepY = - size * (30 + 20 * Math.random()) / 100;
        const ra = 50 + 14 * Math.random();
        const rb = 50 + 14 * Math.random();
        const rc = 27 + 8 * Math.random();
        const rd = 27 + 8 * Math.random();
        const dHeight = size + size * (0.05 + 0.05 * Math.random());
      
        const group = document.createElement("div");
        group.className = "drop-group";
      
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.width = size * 1.8 + "px";
        bar.style.left = x - (size * 0.4) + "px";
        bar.style.background = color;
      
        const drop = document.createElement("div");
        drop.className = "drop";
        drop.style.width = drop.style.height = size + "px";
        drop.style.left = x + "px";
        drop.style.top = "-5px";
        drop.style.background = color;

        const lowerBar = document.createElement("div");
        lowerBar.className = "lower-bar";
        lowerBar.style.width = size * 1.8 + "px";
        lowerBar.style.left = x - (size * 0.4) + "px";
        lowerBar.style.background = color;
      
        group.appendChild(bar);
        group.appendChild(drop);
        group.appendChild(lowerBar);
        rainStage.appendChild(group);
      
        drops.push({
          el: group,
          dropEl: drop,
          y: -size,
          size,
          state: "seep", // seep -> pause -> fall
          timer: 0,
          seepY,
          ra,
          rb,
          rc,
          rd,
          dHeight
        });
    }

    /* 生成涟漪 */
    function createRipple(x, color) {
        const rEl = document.createElement("div");
        rEl.className = "ripple";
        rEl.style.left = x + "px";
        const y = rainMask.clientHeight * (0.2 + 0.6 * Math.random());
        rEl.style.bottom = y + "px";
        rEl.style.color = color;
        rEl.style.width = rEl.style.height = "10px";
        const r1 = pouring ? 15 + 10 * Math.random().toFixed(2)
                           : 30 + 13 * Math.random().toFixed(2);
        const r2 = pouring ? 85 + 20 * Math.random().toFixed(2)
                           : 100 + 45 * Math.random().toFixed(2);
        const expandv = pouring ? 0.09 + 0.02 * Math.random().toFixed(2)
                                : 0.07 + 0.02 * Math.random().toFixed(2);
    
        rainMask.appendChild(rEl);
    
        ripples.push({
            el: rEl,
            radius: 5,
            state: "expand",
            r1,
            r2,
            expandv
        });
    }

    /* 液滴动画 */
    function animate(timestamp) {
        const dt = timestamp - loop.lastTime;
        loop.lastTime = timestamp;
    
        if (!paused) {
            drops.forEach((d, i) => {
                if (d.state === "seep") {
                    d.y += 0.07 * dt; // 慢速渗出
                    if (d.y > d.seepY) { d.state = "pause"; d.timer = 100; }
                } else if (d.state === "pause") {
                    d.timer -= dt;
                    if (d.timer <= 0) {
                        d.state = "fall";
                        d.timer = 100;
                    }
                } else if (d.state === "fall") {
                    d.y += 0.7 * dt; // 快速落下
                    d.dropEl.style.borderRadius = `48% 45% 47% 51% / ${d.ra}% ${d.rb}% ${d.rc}% ${d.rd}%`
                    d.dropEl.style.height = d.dHeight + 'px';
                    if(d.timer <= 0) {
                        d.dropEl.style.boxShadow = `inset 0 0 5px rgba(0,0,0,0.5)`;
                        d.el.querySelector('.bar').style.opacity = 0;
                    }
                }
                d.dropEl.style.top = d.y + "px";
        
                if (d.y > dropDistance + d.size) {
                    d.el.remove();
                    drops.splice(i, 1);
                    if(!clearing) createRipple(parseFloat(d.dropEl.style.left), d.dropEl.style.background);
                }
            });

            ripples.forEach((r, i) => {
                r.radius += r.expandv * dt;
                r.el.style.transform = `translate(-50%, 50%)`;
                r.el.style.width = r.el.style.height = r.radius * 2 + "px";
            
                if (r.radius <= r.r1) {
                    r.el.style.opacity = 1;
                } else if (r.radius <= r.r2) {
                    const t = (r.radius - r.r1) / (r.r2 - r.r1);
                    r.el.style.opacity = (1 - t).toFixed(2);
                } else {
                    r.el.style.opacity = 0;
                    r.el.remove();
                    ripples.splice(i, 1);
                }
            
                if (r.radius > window.innerHeight) {
                    r.el.remove();
                    ripples.splice(i, 1);
                }
            });
        }  
    
        requestAnimationFrame(animate);
    }

    

    function schedule() {
        if (!running) return;
        if (!paused) createDrop();
        setTimeout(schedule, createFrequency); // 生成频率
    }
    rainButton.addEventListener('click', () => {
        if (!running) {
            rainButton.classList.add('lit');
            loop.lastTime = performance.now();
            running = !running;
            requestAnimationFrame(animate);
            schedule();
        } else {
            rainButton.classList.remove('lit');
            if(paused) pauseButton.click();
            running = !running;
        }
    });
    rainButton.addEventListener('mouseenter', () => {
        if(!running) {
            const icon = rainButton.querySelector(".effectCtrl-button-icon");
            icon.style.transform = `rotate(-15deg)`;
            setTimeout(() => {icon.style.transform = `rotate(15deg)`;}, 300);
            setTimeout(() => {icon.style.transform = `rotate(0deg)`;}, 600);
        }
    })


    function cleardrops() {
        drops.forEach(d => {
            d.dropEl.style.opacity = "0";
            setTimeout(() => {
                d.el.remove();
            }, 400);
        });
    }
    function clearripples() {
        ripples.forEach(r => {
            r.el.style.opacity = "0";
            r.el.remove();
        })
    }
    clearButton.addEventListener('click', () => {
        cleardrops();
        clearripples();
        running = !running;
        clearing = true;
        setTimeout(() => {
            drops = [];
            ripples = [];
            clearing = false;
            rainButton.click();
        }, 500);
    });


    pourButton.addEventListener('click', () => {
        if (!running) return;

        pouring = !pouring;
        const normalIcon = pourButton.querySelector(".drop-normal-icon");
        const pourIcon = pourButton.querySelector(".drop-pour-icon");
        if (pouring) {
            pourButton.classList.add('pour');
            createFrequency = 100;
        } else {
            pourButton.classList.remove('pour');
            createFrequency = 400;
        }
    });


    pauseButton.addEventListener("click", () => {
        if (!running) return;
    
        paused = !paused;
        if (paused) {
            pauseButton.classList.add('pause');
        } else {
            pauseButton.classList.remove('pause');
        }
    });


    function observeSidebarState(onClose) {
        const body = document.body;
        const observer = new MutationObserver(mutations => {
            mutations.forEach(m => {
                if (m.attributeName === "class") {
                    if (!body.classList.contains("sidebar-left-showing")) {
                        onClose();
                    }
                }
            });
        });
        observer.observe(body, { attributes: true });
    }
    observeSidebarState(() => {
        if (paused) {
            pauseButton.click();
        }
        running = false;
        clearing = true;
        rainButton.classList.remove('lit');
        cleardrops(); 
        clearripples();
        setTimeout(() => {
            drops = [];
            ripples = [];
            clearing = false;
        }, 500);
    });

    const effectCtrlWrapper = document.querySelector('.documentation-main-area .effectCtrl-wrapper');
    const effectCtrlMenu = document.querySelector('.documentation-main-area .effectCtrl-menu');
    effectCtrlWrapper.addEventListener('click', () => {
        ctrlMenuFold = !ctrlMenuFold;
        effectCtrlMenu.classList.toggle('hide');
        if(ctrlMenuFold) {
            rainMask.style.height = "calc(100vh - 113px)";
            dropDistance = 114;
        } else {
            rainMask.style.height = "";
            dropDistance = 146;
        }
        setTimeout(() => {
            updateOutlineMarker();
        }, 100);
    });

    /* 定位跳转索引结构 */
    const indexMenu = document.querySelector(".documentation-main-area .index-menu");
    const mainContent = document.querySelector(".documentation-main-area .main-content .doc-content");
    const headings = mainContent.querySelectorAll("h1, h2");
    const outlineMarker = document.querySelector(".documentation-main-area .outline-marker");
    let isScrollingByClick = false;

    // 索引内容生成
    headings.forEach((heading, index) => {
        const link = document.createElement("a");
        link.textContent = heading.textContent;
        link.href = "javascript:void(0)";
        link.dataset.targetIndex = index;
        link.classList.add(heading.tagName.toLowerCase() + "-link");

        if (heading.tagName === "H1") {
          const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          icon.setAttribute("viewBox", "0 0 1024 1024");
          icon.setAttribute("class", "index-arrow-icon");
          icon.innerHTML = `<path d="M474.3 480.7L113.9 836.6c-20.2 19-21.2 50.7-2.3 71 0.7 0.8 1.5 1.5 2.3 2.3 9.5 10.4 23 16.1 37.1 15.7 14.1 0.4 27.6-5.3 37.1-15.7l323.3-319.1 323.3 319.1c9.5 10.4 23.1 16.1 37.1 15.7 14.1 0.4 27.6-5.3 37.1-15.7 20.2-19 21.2-50.7 2.3-71-0.7-0.8-1.5-1.5-2.3-2.3L548.5 480.7c-19.9-20.5-52.6-21-73.1-1.1-0.4 0.3-0.8 0.7-1.1 1.1z m0-366.3L113.9 470.2c-20.2 19-21.2 50.7-2.3 71 0.7 0.8 1.5 1.5 2.3 2.3 9.5 10.4 23 16.1 37.1 15.7 14.1 0.4 27.6-5.3 37.1-15.6l323.3-319.2 323.3 319.2c9.5 10.4 23.1 16.1 37.1 15.6 14 0.4 27.6-5.3 37.1-15.6 20.2-19 21.2-50.7 2.3-71-0.7-0.8-1.5-1.5-2.3-2.3L548.5 114.4c-19.9-20.5-52.6-21-73.1-1.1l-1.1 1.1z" fill="currentColor"></path>`;
          link.prepend(icon);
        }

        indexMenu.appendChild(link);
    });

    const indexLinks = indexMenu.querySelectorAll("a");

    // 点击跳转
    indexLinks.forEach(link => {
        link.addEventListener("click", () => {
            const targetIndex = link.dataset.targetIndex;
            const targetHeading = headings[targetIndex];
  
            const containerTop = mainContent.getBoundingClientRect().top;
            const headingTop = targetHeading.getBoundingClientRect().top;
            const targetScroll = mainContent.scrollTop + (headingTop - containerTop);
            const maxScroll = mainContent.scrollHeight - mainContent.clientHeight;
            const scrollTo = Math.min(targetScroll, maxScroll);
  
            isScrollingByClick = true;
            mainContent.scrollTo({ top: scrollTo, behavior: "smooth" });
  
            targetHeading.classList.add("browsing");
            setTimeout(() => targetHeading.classList.remove("browsing"), 1000);
  
            updateBrowsing(targetHeading);
            setTimeout(() => { isScrollingByClick = false; }, 1000);
        });
    });

    // 滚动监听
    mainContent.addEventListener("scroll", () => {
        if (isScrollingByClick) return;
        let current = null;
        const containerTop = mainContent.getBoundingClientRect().top;

        for (let i = 0; i < headings.length; i++) {
            const headingTop = headings[i].getBoundingClientRect().top;
            if (headingTop - containerTop <= 1) {
              current = headings[i];
            } else {
              break;
            }
        }
        if (current) updateBrowsing(current)
    });

    // 工具函数
    function updateBrowsing(targetHeading) {
        indexLinks.forEach(link => {
            link.classList.remove("h1-browsing", "h2-browsing");
        });

        if (targetHeading.tagName === "H1") {
            highlight(targetHeading, "h1");
        } else if (targetHeading.tagName === "H2") {
            highlight(targetHeading, "h2");
        }
    }

    function highlight(heading, type) {
        const index = Array.from(headings).indexOf(heading);
        const link = indexMenu.querySelector(`a[data-target-index="${index}"]`);
        if (!link) return;

        if (type === "h1") {
            link.classList.add("h1-browsing");
            moveMarker(link, false); // opacity=0
        } else if (type === "h2") {
            link.classList.add("h2-browsing");
            moveMarker(link, true); // opacity=1

            let parentH1 = heading.previousElementSibling;
            while (parentH1 && parentH1.tagName !== "H1") {
                parentH1 = parentH1.previousElementSibling;
            }
            if (parentH1) {
                const parentIndex = Array.from(headings).indexOf(parentH1);
                const parentLink = indexMenu.querySelector(`a[data-target-index="${parentIndex}"]`);
                if (parentLink) parentLink.classList.add("h1-browsing");
            }
        }
    }

    function moveMarker(link, visible) {
        const linkRect = link.getBoundingClientRect();
        const menuRect = indexMenu.getBoundingClientRect();
        const markerHeight = outlineMarker.offsetHeight;

        const top = link.offsetTop + link.offsetHeight / 2 - markerHeight / 2;
        outlineMarker.style.top = top + "px";
        if (visible) {
            outlineMarker.style.opacity = "1";
        } else {
            outlineMarker.style.opacity = "0";
        }
    }

    function updateOutlineMarker() {
        const marker = document.querySelector('.outline-marker');
        var top = parseInt(marker.style.top, 10);
        console.log(top)
        if(effectCtrlMenu.classList.contains('hide')) { marker.style.top = (top - 33.5) + 'px' }
        else { marker.style.top = (top + 34) + 'px' }
    }
    
    // 初始状态
    const firstH1 = headings[0];
    if (firstH1) updateBrowsing(firstH1);
}