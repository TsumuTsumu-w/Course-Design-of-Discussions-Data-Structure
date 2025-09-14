function bindPstateEvents() {
    console.log('binding PstateEvents');
    document.title = "数据结构课程设计-问题描述";/*
    fetch("./pstate-content.html")
    .then(response => response.text())
    .then(html => {
        const docContent = document.querySelector(".main-content.doc-content");
        docContent.innerHTML = html;
        docContent.style.opacity = 1;
    });*/

    const bubblesContainer = document.querySelector('.bubbles-bg');
    const bubbleButton = document.querySelector('.bubble-switch-button');
    const clearButton = document.querySelector('.bubble-clear-button');
    const pauseButton = document.querySelector('.bubble-pause-button');
    const colorButton = document.querySelector('.bubble-color-button');

    let isRunning = false;
    let isPaused = false;
    let spawnInterval = null;
    let speedFactor = 1;       // 全局速度系数
    let targetSpeedFactor = 1; // 动画目标速度

    // 随机取色器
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
        [0, '#00fcc1ff'],
        [0.4, '#16b7f7ff'],
        [0.75, '#2685f3ff'],
        [1, '#0044fd']
    ]);

    // 光球生成
    function createBubble() {
        const bubble = document.createElement("div");
        const size = Math.random() * 20 + 25; // 初始半径
        const left = 5 + Math.random() * 78; // 生成定位

        bubble.className = "bubble";
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${left}%`;
        bubble.style.bottom = `-50px`;
        const color = document.body.classList.contains('dark')
                    ? getColorFromGradient_dark()
                    : getColorFromGradient();
        if(!dark)
                bubble.style.background = `radial-gradient(circle, ${color} 0%, transparent 70%)`;
            else {
                bubble.style.background = `${color}`;
                bubble.style.opacity = 0.5;
            }
        bubblesContainer.appendChild(bubble);

        const riseSpeed = Math.random() * 0.5 + 0.2;       // 上升速度
        const growSpeed = Math.random() * 0.0002 + 0.0001; // 半径增长速度
        let scale = 1;
        let y = -50;

        function animate() {
            y += riseSpeed * speedFactor;
            scale += growSpeed * targetSpeedFactor;
            bubble.style.transform = `translateY(-${y}px) scale(${scale})`;

            if (y < bubblesContainer.clientHeight + 100) {
                requestAnimationFrame(animate);
            } else {
                bubble.remove();
            }
        }

        requestAnimationFrame(animate);
    }
    // 动画开始、结束
    function startBubbles() {
        if (spawnInterval) return;
        spawnInterval = setInterval(() => {
            if (isRunning & !isPaused) createBubble();
        }, 450);
    }
    function stopBubbles() {
        clearInterval(spawnInterval);
        spawnInterval = null;
    }
    bubbleButton.addEventListener("click", () => {
        bubbleButton.classList.toggle('lit');
        if (!isRunning) {
            startBubbles();
        } else {
            stopBubbles();
            if (isPaused) {
                pauseButton.click();
            }
        }
        isRunning = !isRunning;
    });

    // 光球清除
    function clearBubbles() {
        const bubbles = bubblesContainer.querySelectorAll(".bubble");
        bubbles.forEach(bubble => {
            bubble.style.opacity = "0";
            setTimeout(() => {
                bubble.remove();
            }, 400);
        });
    }
    
    clearButton.addEventListener("click", () => {
        clearBubbles();

        const Runningstate = isRunning;
        isRunning = false;
        setTimeout(() => {
            isRunning = Runningstate;
        }, 100);
    });

    // 光球暂停
    function updateSpeedFactor() {
        if (speedFactor !== targetSpeedFactor) {
            const diff = targetSpeedFactor - speedFactor;
            speedFactor += diff * 0.02;
            if (Math.abs(diff) < 0.01) {
                speedFactor = targetSpeedFactor;
            }
        }
        requestAnimationFrame(updateSpeedFactor);
    }
    updateSpeedFactor();
    pauseButton.addEventListener("click", () => {
        if (!isRunning) return;
    
        isPaused = !isPaused;
        if (isPaused) {
            targetSpeedFactor = 0;
            pauseButton.classList.add('pause');
        } else {
            targetSpeedFactor = 1;
            pauseButton.classList.remove('pause');
        }
    });

    // 光球变色
    function getCurrentColor() {
        return document.body.classList.contains('dark')
            ? getColorFromGradient_dark()
            : getColorFromGradient();
    }
    colorButton.addEventListener("click", () => {
        const bubbles = bubblesContainer.querySelectorAll(".bubble");
        bubbles.forEach(bubble => {
            const newColor = getCurrentColor();
            if(!dark)
                bubble.style.background = `radial-gradient(circle, ${newColor} 0%, transparent 70%)`;
            else {
                bubble.style.background = `${newColor}`;
                bubble.style.opacity = 0.5;
            }
        });
    });

    // 侧边栏隐藏监听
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
        if (isPaused) {
            pauseButton.click();
        }
        isRunning = false;
        bubbleButton.classList.remove('lit');
        stopBubbles();
        clearBubbles(); 
    });

    const effectCtrlWrapper = document.querySelector('.pstate-main-area .effectCtrl-wrapper');
    const effectCtrlMenu = document.querySelector('.pstate-main-area .effectCtrl-menu');
    effectCtrlWrapper.addEventListener('click', () => {
        effectCtrlMenu.classList.toggle('hide');
        setTimeout(() => {
            updateOutlineMarker();
        }, 100);
    });


    /* 定位跳转索引结构 */
    const indexMenu = document.querySelector(".pstate-main-area .index-menu");
    const mainContent = document.querySelector(".pstate-main-area .main-content .doc-content");
    const headings = mainContent.querySelectorAll("h1, h2");
    const outlineMarker = document.querySelector(".pstate-main-area .outline-marker");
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


    // 点击开始跳转事件(只做类修改，真正跳转功能在navbar-script.js中实现)
    const startButton1 = document.querySelector('.pstate-main-area .start-button.button1');
    const startButton2 = document.querySelector('.pstate-main-area .start-button.button2');
    startButton1.addEventListener("click", () => {
        if(currentPage != "question1") document.body.classList.add("jumpingQ1")
    })
    startButton2.addEventListener("click", () => {
        if(currentPage != "question2") document.body.classList.add("jumpingQ2")
    })
}