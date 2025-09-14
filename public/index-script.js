let currentPage = 'title'
let inited = false
let dark
let loading = false

function loadMainArea(pageName) {
    const main = document.querySelector('#Mainarea-content');
    currentPage = pageName;

    fetch(`./${pageName}.html`)
        .then(res => res.text())
        .then(html => {
            if (inited) {
                main.classList.add('fade-out');
            } else {
                inited = true;
                main.style.display = 'none';
            }
            main.innerHTML = html;
            main.classList.add('behind-scene');
            setTimeout(() => {
                main.style.display = '';
            }, 10);
            setTimeout(() => {
                main.classList.remove('behind-scene');
            }, 50);
            if (currentPage === 'title') { bindTitleEvents(); }
        });
}
/* behind-scene：以浮动渐入方式加载Title界面 */
function loadTitlewithBehindScene() {
    console.log("loading title");
    const main = document.querySelector('#Mainarea-content');
    currentPage = 'title';
    fetch(`./title.html`)
        .then(res => res.text())
        .then(html => {
            main.style.display = 'none';
            main.innerHTML = html;
            main.classList.add('behind-scene');
            setTimeout(() => {
                main.style.display = '';
            }, 10);
            setTimeout(() => {
                main.classList.remove('behind-scene');
            }, 50);
            bindTitleEvents();
        });
}
/* page: 直接从右侧移入待加载页面，同时释放当前页面 */
function loadMainAreawithPage(pageName) {
    loading = true;
    console.log("jumping from %s to %s withPage", currentPage, pageName);
    const main = document.querySelector('#Mainarea-content');
    const oldPage = main.querySelector('.main-area');
    oldPage.classList.add('page');

    fetch(`./${pageName}.html`)
        .then(res => res.text())
        .then(html => {
            const newPage = document.createElement("div");
            newPage.classList.add("page", "toEnter");
            newPage.innerHTML = html;
            main.appendChild(newPage);
            newPage.offsetHeight;

            if (oldPage) {
                oldPage.classList.add("leaving");
            }
            newPage.classList.add("entering");

            function onTransitionEnd(e) {
                if (e.target !== newPage) return;
                if (e.propertyName !== "transform") return;
                if (oldPage) {
                    oldPage.classList.remove("page", "leaving")
                    oldPage.remove();
                }
                Array.from(main.children).forEach(child => {
                    if (child !== newPage) {
                        main.removeChild(child);
                    }
                });
                newPage.classList.remove("toEnter", "entering");
                newPage.removeEventListener("transitionend", onTransitionEnd);
                loading = false;
            }

            newPage.addEventListener("transitionend", onTransitionEnd);
        })

    currentPage = pageName;
    /* 重新绑定 */
    setTimeout(() => {
        if (currentPage === 'title') { bindTitleEvents(); }
        else if (currentPage === 'pstate') { bindPstateEvents(); }
        else if (currentPage === 'documentation') { bindDocumentationEvents(); }
        else if (currentPage === 'question1') { bindQues1Events(); }
        else if (currentPage === 'question2') { bindQues2Events(); }
    }, 500);
}
/* page：当前界面侧边栏正文分别左右移开，随后待加载页面从上方移入，释放已移出页面 */
function loadMainAreawithPage2(pageName) {
    loading = true;
    console.log("jumping from %s to %s withPage2", currentPage, pageName);
    const main = document.querySelector('#Mainarea-content');
    var oldPage = main.querySelector('.page');
    if (!oldPage) {
        oldPage = main.querySelector('.main-area');
        oldPage.classList.add("page");
    }

    fetch(`./${pageName}.html`)
        .then(res => res.text())
        .then(html => {
            const newPage = document.createElement("div");
            newPage.classList.add("page", "toEnter2");
            newPage.innerHTML = html;
            main.appendChild(newPage);
            newPage.offsetHeight;

            oldPage.classList.add("leaving2");
            setTimeout(() => {
                newPage.classList.add("entering2");
            }, 50)

            setTimeout(() => {
                if (oldPage) oldPage.remove;
                Array.from(main.children).forEach(child => {
                    if (child !== newPage) {
                        main.removeChild(child);
                    }
                });
                newPage.classList.remove("toEnter2", "entering2");
                loading = false;
            }, 800)
        })

    currentPage = pageName;
    /* 重新绑定 */
    setTimeout(() => {
        if (currentPage === 'title') { bindTitleEvents(); }
        else if (currentPage === 'pstate') { bindPstateEvents(); }
        else if (currentPage === 'documentation') { bindDocumentationEvents(); }
        else if (currentPage === 'question1') { bindQues1Events(); }
        else if (currentPage === 'question2') { bindQues2Events(); }
    }, 100);
}
/* page：当前界面向上方移出，随后待加载页面从下方移入，释放已移出页面 */
function loadMainAreawithPage3(pageName) {
    loading = true;
    console.log("jumping from %s to %s withPage3", currentPage, pageName);
    const main = document.querySelector('#Mainarea-content');
    var oldPage = main.querySelector('.page');
    if (!oldPage) {
        oldPage = main.querySelector('.main-area');
        oldPage.classList.add("page");
    }

    fetch(`./${pageName}.html`)
        .then(res => res.text())
        .then(html => {
            const newPage = document.createElement("div");
            newPage.classList.add("page", "toEnter3");
            newPage.innerHTML = html;
            main.appendChild(newPage);
            newPage.offsetHeight;

            currentPage = pageName;
            /* 重新绑定 */
            if (currentPage === 'title') { bindTitleEvents(); }
            else if (currentPage === 'pstate') { bindPstateEvents(); }
            else if (currentPage === 'documentation') { bindDocumentationEvents(); }
            else if (currentPage === 'question1') { bindQues1Events(); }
            else if (currentPage === 'question2') { bindQues2Events(); }

            oldPage.classList.add("leaving3");
            newPage.classList.add("entering3");
            setTimeout(() => {
                oldPage.remove;
                Array.from(main.children).forEach(child => {
                    if (child !== newPage) {
                        main.removeChild(child);
                    }
                });
                newPage.classList.remove("toEnter3", "entering3");
                loading = false;
            }, 800);
        })
}
/* page: 直接将当前页面从右侧移出并释放 */
function removeMainAreawithPage() {
    console.log("removing %s", currentPage);
    const main = document.querySelector('#Mainarea-content');
    const page = main.querySelector('.main-area');
    page.classList.add('page');
    page.classList.add('fully-leaving');

    function onTransitionEnd(e) {
        if (e.target !== page) return;
        if (e.propertyName !== "transform") return;
        page.remove();
        Array.from(main.children).forEach(child => {
            main.removeChild(child);
        });
        page.removeEventListener("transitionend", onTransitionEnd);
    }

    currentPage = null;
    page.addEventListener("transitionend", onTransitionEnd);
}

function loadNavbar() {
    const navbar = document.querySelector('#Navbar-content');
    return fetch('./navbar.html')
        .then(res => res.text())
        .then(html => {
            navbar.innerHTML = html;
            navbar.style.display = 'none';
            setTimeout(() => {
                navbar.style.display = '';
            }, 10);
            bindNavEvents();
        });
}

function pageInit() {
    loadNavbar().then(() => {
        loadTitlewithBehindScene();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const mq1 = window.matchMedia(`(max-width: 970px)`);
    const mq2 = window.matchMedia(`(min-width: 971px) and (max-width: 1297px)`);
    const mq3 = window.matchMedia(`(min-width: 1298px)`);

    function applyResponsiveClass() {
        document.body.classList.remove("narrow", "pretty-narrow");
        if (mq1.matches) {
            document.body.classList.add("pretty-narrow");
        } else if (mq2.matches) {
            document.body.classList.add("narrow");
        } else if (mq3.matches) {
            return
        }
    }
    applyResponsiveClass();
    [mq1, mq2, mq3].forEach(mq =>
        mq.addEventListener("change", applyResponsiveClass)
    );

    pageInit();
    dark = document.body.classList.contains('dark');
});