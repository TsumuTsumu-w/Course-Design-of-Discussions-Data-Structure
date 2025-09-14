function bindNavEvents() {
    console.log("binding NavEvents");

    var switchButton = document.querySelector('.switch-button');

    switchButton.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        dark = !dark;
    });

    var allNavItems = document.querySelectorAll('.nav-item');

    allNavItems.forEach(navItem => {
        navItem.addEventListener('mouseenter', () => {
            navItem.querySelectorAll('.button-icon-border circle').forEach(c => {
                c.style.strokeDashoffset = 0;
            });
        });

        navItem.addEventListener('mouseleave', () => {
            navItem.querySelectorAll('.button-icon-border circle').forEach(c => {
                c.style.strokeDashoffset = 314;
            });
        });

        navItem.addEventListener('click', () => {
            navItem.querySelectorAll('.button-icon-border circle').forEach(c => {
                c.style.animation = 'none';
                c.offsetWidth;
                c.style.animation = 'button-icon-stroke .3s ease forwards';
            });
        });

        navItem.addEventListener('animationend', () => {
            navItem.querySelectorAll('.button-icon-border circle').forEach(c => {
                c.style.animation = '';
            });
        });

        navItem.addEventListener('click', () => {
            navItem.querySelectorAll('.wrap-button').forEach(wb => {
                wb.style.animation = 'none';
                wb.offsetWidth;
                wb.style.animation = 'wrap-button-bdc .3s ease forwards';
            });
        });

        navItem.addEventListener('animationend', () => {
            navItem.querySelectorAll('.wrap-button').forEach(wb => {
                wb.style.animation = '';
            });
        });
    });

    var allSpaButtons = document.querySelectorAll('.spa-button');
    allSpaButtons.forEach(spaButton => {
        spaButton.addEventListener('click', () => {
            if (loading) return;
            if (!spaButton.classList.contains('page-active')) {
                setTimeout(() => {
                    allSpaButtons.forEach(el => el.classList.remove('page-active'));
                    spaButton.classList.add('page-active');
                }, 1)
            }
        });
    });
    document.querySelectorAll('.btitle-button').forEach(btitleButton => {
        btitleButton.addEventListener('click', () => {
            if (loading) return;
            allSpaButtons.forEach(el => el.classList.remove('page-active'));
        });
    });

    var nameTag = document.querySelector('#name-tag');
    var allFwButtons = document.querySelectorAll('.fw-button');
    var isOpenNameTag = false;
    allFwButtons.forEach(fwButton => {
        const menu = fwButton.querySelector('.flyout-menu');
        let isOpen = false;
        fwButton.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!fwButton.classList.contains('window-show')) {
                if (fwButton === nameTag) { isOpenNameTag = true };
                isOpen = true;

                menu.style.display = 'flex';
                setTimeout(() => {
                    fwButton.classList.add('window-show');
                    menu.classList.add('menu-show');
                    menu.style.display = '';
                }, 10)
            }
        });
        fwButton.addEventListener('mouseleave', () => {
            if (isOpen) { menu.style.display = 'flex'; }
            fwButton.classList.remove('window-show');
            menu.classList.remove('menu-show');
            setTimeout(() => {
                menu.style.display = 'none';
            }, 300)
            isOpen = false;
        });
    });

    var sidebarButtonLeft = document.querySelector('.sidebar-left-button');
    sidebarButtonLeft.addEventListener('click', () => {
        document.body.classList.toggle('sidebar-left-showing');
    });

    /* 跳转按钮事件 */
    var navBar = document.querySelector('#navbar');
    var githubButton = document.querySelector('#github-button');
    githubButton.addEventListener('click', () => {
        window.open("https://github.com/TsumuTsumu-w/Course-Design-of-Discussions-Data-Structure.git", "_blank");
    })

    var btitleButton = document.querySelector('.btitle-button');
    btitleButton.addEventListener('click', () => {
        if (loading) return;
        document.body.classList.remove('sidebar-left-showing');
        setTimeout(() => {
            navBar.classList.remove('doc-showing');
            navBar.classList.remove('solution-showing');

            removeMainAreawithPage();
            setTimeout(() => {
                loadTitlewithBehindScene();
            }, 500)
        }, 100)
    });

    var questionButton = document.querySelector('#question-button');
    questionButton.addEventListener('click', () => {
        if (loading) return;
        if(!questionButton.classList.contains('page-active')) {
            if(currentPage == "documentation") {
                loadMainAreawithPage2('pstate');
            } else if(currentPage == "question1" || currentPage == "question2") {
                loadMainAreawithPage3('pstate');
                navBar.classList.add('doc-showing');
                navBar.classList.remove('solution-showing');
            } else {
                loadMainAreawithPage('pstate');
            }
            setTimeout(() => {
                navBar.classList.add('doc-showing');
                document.body.classList.add('sidebar-left-showing')
            }, 750)
        }
    });

    var documentationButton = document.querySelector('#readme-button');
    documentationButton.addEventListener('click', () => {
        if (loading) return;
        if(!documentationButton.classList.contains('page-active')) {
            if(currentPage == "pstate") {
                loadMainAreawithPage2('documentation');
            } else if(currentPage == "question1" || currentPage == "question2") {
                loadMainAreawithPage3('documentation');
                navBar.classList.add('doc-showing');
                navBar.classList.remove('solution-showing');
            } else {
                loadMainAreawithPage('documentation');
            }
            setTimeout(() => {
                navBar.classList.add('doc-showing');
                document.body.classList.add('sidebar-left-showing')
            }, 750)
        }
    });

    var listButton1 = document.querySelector('#quest-list-button .list-button.button1');
    var listButton2 = document.querySelector('#quest-list-button .list-button.button2');
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            if (mutation.type === "attributes" && mutation.attributeName === "class") {
                const classList = document.body.classList;
                if (classList.contains("jumpingQ1")) {
                    console.log("jumpingQ1 request received");
                    if (loading) {
                        console.log("rejected");
                        return;
                    }
                    observer.disconnect();
                    document.body.classList.remove("jumpingQ1");
                    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
                    loadMainAreawithPage('question1');
                    allSpaButtons.forEach(el => el.classList.remove('page-active'));
                    setTimeout(() => {
                        navBar.classList.remove('doc-showing');
                        navBar.classList.add('solution-showing');
                        document.body.classList.add('sidebar-left-showing');
                        listButton1.classList.add('page-showing');
                        listButton2.classList.remove('page-showing');
                    }, 750)
                }
              
                if (classList.contains("jumpingQ2")) {
                    console.log("jumpingQ2 request received");
                    if (loading) {
                        console.log("rejected");
                        return;
                    }
                    observer.disconnect();
                    document.body.classList.remove("jumpingQ2");
                    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
                    loadMainAreawithPage('question2');
                    allSpaButtons.forEach(el => el.classList.remove('page-active'));
                    setTimeout(() => {
                        navBar.classList.remove('doc-showing');
                        navBar.classList.add('solution-showing');
                        document.body.classList.add('sidebar-left-showing');
                        listButton2.classList.add('page-showing');
                        listButton1.classList.remove('page-showing');
                    }, 750)
                }
            }
        });
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    
    listButton1.addEventListener('click', () => {
        if (loading) return;
        if (currentPage != "question1") {
            loadMainAreawithPage('question1');
            listButton1.classList.add('page-showing');
            listButton2.classList.remove('page-showing');
            setTimeout(() => {
                navBar.classList.remove('doc-showing');
                navBar.classList.add('solution-showing');
                document.body.classList.add('sidebar-left-showing');
            }, 750)
        }
    })
    listButton2.addEventListener('click', () => {
        if (loading) return;
        if (currentPage != "question2") {
            loadMainAreawithPage('question2');
            listButton2.classList.add('page-showing');
            listButton1.classList.remove('page-showing');
            setTimeout(() => {
                navBar.classList.remove('doc-showing');
                navBar.classList.add('solution-showing');
                document.body.classList.add('sidebar-left-showing');
            }, 750)
        }
    })
};